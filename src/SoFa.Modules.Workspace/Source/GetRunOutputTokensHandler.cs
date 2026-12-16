using System.Globalization;
using System.Net;
using System.Text.Json;
using JuanGCarmona.Lighthouse.Cqrs;
using JuanGCarmona.SoFa.Modules.Workspace;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record GetRunOutputTokens(OwnerSession Session, string Repository, long RunId, long Attempt);
internal sealed record RunOutputTokens(string Repository, long RunId, long Attempt, string Availability,
    long? OutputTokens, string? SourceUrl, string? Revision, DateTimeOffset ObservedAt,
    DateTimeOffset? SourceUpdatedAt = null, string? Reason = null);

internal sealed class GetRunOutputTokensHandler(WorkspaceOptions settings, OwnerSessions sessions, GitHubAuthorization authorization,
    RepositoryAccess access, GitHubTransport transport, TimeProvider clock)
    : IQueryHandler<GetRunOutputTokens, RunOutputTokens>
{
  private const long MaxSafeInteger = 9_007_199_254_740_991;
  private static readonly TimeSpan Retention = TimeSpan.FromDays(14);

  public async Task<RunOutputTokens> Handle(GetRunOutputTokens query, CancellationToken cancellationToken)
  {
    RunOutputTokens Failure(string availability, string reason) => new(query.Repository, query.RunId, query.Attempt,
        availability, null, null, null, clock.GetUtcNow(), Reason: reason);
    if (query.RunId is <= 0 or > MaxSafeInteger || query.Attempt is <= 0 or > MaxSafeInteger
        || !IsRepository(query.Repository)) return Failure("unavailable", "Choose a configured repository and exact positive run and attempt.");

    using var budget = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, query.Session.Stopped.Token);
    budget.CancelAfter(TimeSpan.FromSeconds(25));
    try
    {
      var authority = await access.CheckAsync(query.Session, query.Repository, budget.Token).ConfigureAwait(false);
      if (authority.Availability != SourceAvailability.Available || !authority.ActionsRead)
      {
        var state = authority.Availability == SourceAvailability.Denied
            || authority.Availability == SourceAvailability.Available && !authority.ActionsRead ? "denied"
            : query.Session.GitHub.Current is null ? "disconnected" : "unavailable";
        return Failure(state, "Current connected-user Actions read authority could not be confirmed.");
      }
      var connection = await authorization.CurrentAsync(query.Session, budget.Token).ConfigureAwait(false);
      if (connection is null || connection.DataScope != authority.DataScope)
        return Failure("disconnected", "The connected GitHub identity changed during the read.");
      var accessToken = connection.Tokens.Access;
      bool Live()
      {
        lock (query.Session.Sync) return ReferenceEquals(sessions.Get(query.Session.Id), query.Session)
            && ReferenceEquals(query.Session.GitHub.Current, connection)
            && query.Session.GitHub.Generation == authority.Generation && connection.DataScope == authority.DataScope;
      }
      var guard = new SourceRequestGuard(query.Session.Sync, Live, connection.Stopped.Token)
      { RejectCredential = rejectedCredential => sessions.RevokeGitHubGrant(connection, rejectedCredential) };
      var runPath = "/repos/" + query.Repository + "/actions/runs/" + query.RunId.ToString(CultureInfo.InvariantCulture)
          + "/attempts/" + query.Attempt.ToString(CultureInfo.InvariantCulture);
      using var run = await transport.GetAsync(runPath, accessToken, guard, budget.Token).ConfigureAwait(false);
      if (run.Status == HttpStatusCode.Unauthorized)
        return Failure("disconnected", "GitHub rejected the connected-user credential.");
      if (!run.Successful) return Failure("unavailable", "GitHub did not return this exact workflow run attempt.");
      if (run.Value.ValueKind != JsonValueKind.Object)
        return Failure("unavailable", "GitHub did not return a workflow run object.");
      var revision = SourceJson.Text(run.Value, "head_sha");
      var runRepository = run.Value.TryGetProperty("repository", out var repositoryValue) ? SourceJson.Text(repositoryValue, "full_name") : null;
      if (!Live()) return Failure("disconnected", "The connected account or source scope changed.");
      if (SourceJson.Number(run.Value, "id") != query.RunId || SourceJson.Number(run.Value, "run_attempt") != query.Attempt
          || !string.Equals(runRepository, query.Repository, StringComparison.OrdinalIgnoreCase)
          || !ValidRevision(revision)) return Failure("unavailable", "Workflow run identity, attempt or revision did not match the request.");

      using var inventory = await transport.GetAsync("/repos/" + query.Repository + "/actions/runs/"
          + query.RunId.ToString(CultureInfo.InvariantCulture) + "/artifacts?per_page=100", accessToken, guard, budget.Token).ConfigureAwait(false);
      if (inventory.Status == HttpStatusCode.Unauthorized)
        return Failure("disconnected", "GitHub rejected the connected-user credential.");
      if (!inventory.Successful || inventory.Value.ValueKind != JsonValueKind.Object
          || !inventory.Value.TryGetProperty("artifacts", out var artifacts) || artifacts.ValueKind != JsonValueKind.Array
          || artifacts.GetArrayLength() > 100 || SourceJson.Number(inventory.Value, "total_count") is not { } total
          || total < artifacts.GetArrayLength() || total > 100)
        return Failure("unavailable", "The bounded Actions artifact inventory is incomplete or malformed.");

      var expectedName = "lighthouse-telemetry-agent-" + query.Attempt.ToString(CultureInfo.InvariantCulture);
      var matches = artifacts.EnumerateArray().Where(row => SourceJson.Text(row, "name") == expectedName).ToArray();
      if (matches.Length != 1) return Failure("unavailable", "The exact telemetry artifact is missing or ambiguous.");
      var artifact = matches[0];
      var now = clock.GetUtcNow();
      var createdAt = Timestamp(artifact, "created_at");
      var expiresAt = Timestamp(artifact, "expires_at");
      var artifactRunId = artifact.TryGetProperty("workflow_run", out var workflowRun) ? SourceJson.Number(workflowRun, "id") : null;
      if (SourceJson.Number(artifact, "id") is not (> 0 and <= MaxSafeInteger)
          || !artifact.TryGetProperty("expired", out var expired) || expired.ValueKind != JsonValueKind.False
          || artifactRunId != query.RunId || createdAt is null || expiresAt is null || createdAt > now
          || now - createdAt > Retention || expiresAt <= now || expiresAt - createdAt > Retention
          || SourceJson.Number(artifact, "size_in_bytes") is not (>= 0 and <= 2 * 1024 * 1024))
        return Failure("unavailable", "The exact telemetry artifact is expired, outside its 14-day retention or not bound to this workflow run.");

      var evidence = await transport.ReadTelemetryArtifactAsync(query.Repository, query.RunId, query.Attempt, SourceJson.Number(artifact, "id")!.Value,
          accessToken, guard, budget.Token).ConfigureAwait(false);
      if (evidence.Usage.Availability == "disconnected" || evidence.Records.Availability == "disconnected")
        return Failure("disconnected", "GitHub rejected the connected-user credential.");
      if (!Live()) return Failure("disconnected", "The connected account or source scope changed.");
      if (evidence.Usage.Content is not { } usage || evidence.Records.Content is not { } records
          || !ValidUsage(usage, out var outputTokens, out var expectedSteps)
          || !ValidCorrelations(records, query.Repository, query.RunId, query.Attempt, revision!, expectedSteps, outputTokens))
        return Failure("unavailable", "The exact artifact does not contain complete, matching OpenCode token and run-correlation evidence.");
      return new(query.Repository, query.RunId, query.Attempt, "available", outputTokens,
          "https://github.com/" + query.Repository + "/actions/runs/" + query.RunId.ToString(CultureInfo.InvariantCulture)
            + "/attempts/" + query.Attempt.ToString(CultureInfo.InvariantCulture), revision, now, Timestamp(run.Value, "updated_at"));
    }
    catch (OperationCanceledException)
    { return Failure(query.Session.Stopped.IsCancellationRequested ? "disconnected" : "unavailable", "The exact source read was cancelled or exceeded its deadline."); }
  }

  internal static bool ValidUsage(JsonElement usage, out long outputTokens, out long expectedSteps)
  {
    outputTokens = 0;
    expectedSteps = 0;
    var reportedOutputTokens = usage.ValueKind == JsonValueKind.Object && usage.TryGetProperty("tokens", out var tokenFields)
        ? SourceJson.Number(tokenFields, "outputTokens") : null;
    var started = SourceJson.Number(usage, "stepStarts");
    var finished = SourceJson.Number(usage, "stepFinishes");
    if (usage.ValueKind != JsonValueKind.Object || SourceJson.Number(usage, "schemaVersion") != 1
        || SourceJson.Text(usage, "source") != "opencode-native" || SourceJson.Text(usage, "coverage") != "observed"
        || !usage.TryGetProperty("tokens", out var tokens) || tokens.ValueKind != JsonValueKind.Object
        || started is not (> 0 and <= 10_000) || finished != started
        || reportedOutputTokens is not (>= 0 and <= MaxSafeInteger)) return false;
    outputTokens = reportedOutputTokens.Value;
    expectedSteps = started.Value;
    return true;
  }

  internal static bool ValidCorrelations(JsonElement records, string repository, long runId, long attempt,
      string revision, long expectedSteps, long expectedOutputTokens)
  {
    if (records.ValueKind != JsonValueKind.Array || records.GetArrayLength() is 0 or > 10_000) return false;
    string? boundIssue = null;
    var steps = new Dictionary<string, (bool Started, bool Finished, long OutputTokens)>(StringComparer.Ordinal);
    long outputTokenSum = 0;
    foreach (var row in UniqueRecords(records))
    {
      if (row.ValueKind != JsonValueKind.Object || SourceJson.Number(row, "schemaVersion") != 1 || !row.TryGetProperty("correlation", out var correlation)
          || correlation.ValueKind != JsonValueKind.Object
          || !string.Equals(SourceJson.Text(correlation, "repository"), repository, StringComparison.OrdinalIgnoreCase)
          || SourceJson.Text(correlation, "issue") is not { Length: > 0 and <= 10 } issue
          || !int.TryParse(issue, NumberStyles.None, CultureInfo.InvariantCulture, out var parsedIssueNumber) || parsedIssueNumber <= 0
          || !string.Equals(SourceJson.Text(correlation, "revision"), revision, StringComparison.OrdinalIgnoreCase)
          || SourceJson.Text(correlation, "workflowRunId") != runId.ToString(CultureInfo.InvariantCulture)
          || SourceJson.Text(correlation, "workflowAttempt") != attempt.ToString(CultureInfo.InvariantCulture)) return false;
      var parsedIssue = SourceJson.Text(correlation, "issue")!;
      if (boundIssue is not null && boundIssue != parsedIssue) return false;
      boundIssue = parsedIssue;
      var type = SourceJson.Text(row, "type");
      if (type?.StartsWith("session.step.", StringComparison.Ordinal) == true)
      {
        if (SourceJson.Text(correlation, "sessionId") is not { Length: > 0 and <= 256 } currentSession
            || !row.TryGetProperty("attributes", out var stepAttributes)
            || SourceJson.Text(stepAttributes, "messageId") is not { Length: > 0 and <= 256 } messageId) return false;
        var stepKey = currentSession + "\0" + messageId;
        if (!steps.TryGetValue(stepKey, out var step)) step = (false, false, 0);
        if (type == "session.step.started")
        {
          if (step.Started || step.Finished) return false;
          steps[stepKey] = (true, false, 0);
        }
        if (type is "session.step.ended" or "session.step.failed")
        {
          var tokenCount = SourceJson.Number(stepAttributes, "outputTokens");
          if (!step.Started || step.Finished || tokenCount is not (>= 0 and <= MaxSafeInteger)
              || tokenCount.Value > MaxSafeInteger - outputTokenSum) return false;
          outputTokenSum += tokenCount.Value;
          steps[stepKey] = (true, true, tokenCount.Value);
        }
      }
    }
    var completed = steps.Values.Where(step => step.Finished).ToArray();
    return completed.Length == expectedSteps && steps.Values.All(step => step.Started && step.Finished)
        && outputTokenSum == expectedOutputTokens;

    static IEnumerable<JsonElement> UniqueRecords(JsonElement array)
    {
      var selected = new Dictionary<string, JsonElement>(StringComparer.Ordinal);
      var order = new List<string>();
      var index = 0;
      foreach (var row in array.EnumerateArray())
      {
        index++;
        var source = row.ValueKind == JsonValueKind.Object && row.TryGetProperty("source", out var sourceValue)
            && sourceValue.ValueKind == JsonValueKind.Object ? sourceValue : default;
        var sourceId = SourceJson.Text(source, "id");
        var eventId = SourceJson.Text(row, "id");
        var key = sourceId is not null ? (SourceJson.Text(source, "kind") ?? "host") + ":" + sourceId
            : eventId is not null ? "event:" + eventId : "row:" + index.ToString(CultureInfo.InvariantCulture);
        if (!selected.ContainsKey(key)) order.Add(key);
        selected[key] = row;
      }
      foreach (var key in order) yield return selected[key];
    }
  }

  private bool IsRepository(string repository) => repository.Contains('/')
      && settings.Repositories.Contains(repository, StringComparer.OrdinalIgnoreCase);

  private static bool ValidRevision(string? value) => value is { Length: 40 or 64 } && value.All(Uri.IsHexDigit);

  private static DateTimeOffset? Timestamp(JsonElement value, string name) => DateTimeOffset.TryParse(SourceJson.Text(value, name),
      CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var parsed) ? parsed.ToUniversalTime() : null;
}
