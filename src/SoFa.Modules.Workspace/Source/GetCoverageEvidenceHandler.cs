using System.Globalization;
using System.Net;
using System.Text.Json;
using JuanGCarmona.Lighthouse.Cqrs;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record GetCoverageEvidence(OwnerSession Session, string Repository);
internal sealed record CoverageEvidence(string Availability, DateTimeOffset ObservedAt, string? Reason = null,
    long? LinesCovered = null, long? LinesValid = null, double? Percentage = null, long? RunId = null,
    long? Attempt = null, string? SourceCommit = null, string? TestedCommit = null, string? RunUrl = null,
    string? Scope = null, string? DataScope = null);

internal sealed class GetCoverageEvidenceHandler(WorkspaceOptions settings, OwnerSessions sessions, GitHubAuthorization authorization,
    RepositoryAccess access, GitHubTransport transport, TimeProvider clock) : IQueryHandler<GetCoverageEvidence, CoverageEvidence>
{
  private const string Workflow = ".github/workflows/verify.yml";
  private const string ArtifactPrefix = "lighthouse-coverage-";
  private const string Scope = "SoFa.Web.Tests exercising SoFa.Modules.Workspace and SoFa.Web";
  private const long MaximumArtifactBytes = 512 * 1024;

  public async Task<CoverageEvidence> Handle(GetCoverageEvidence query, CancellationToken cancellationToken)
  {
    var record = query.Session;
    CoverageEvidence Unknown(string reason, string availability = "unknown") => new(availability, clock.GetUtcNow(), reason);
    if (!settings.Repositories.Contains(query.Repository, StringComparer.OrdinalIgnoreCase)
        || !System.Text.RegularExpressions.Regex.IsMatch(query.Repository, "^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$"))
      return Unknown("Choose a configured repository.", "denied");

    var authority = await access.CheckAsync(record, query.Repository, cancellationToken).ConfigureAwait(false);
    if (authority.Availability == SourceAvailability.Denied || authority.Availability == SourceAvailability.Available && !authority.ActionsRead)
      return Unknown("Current GitHub Actions read permission is not available.", "denied");
    if (authority.Availability != SourceAvailability.Available) return Unknown("Current GitHub source authority could not be verified.");
    var connection = await authorization.CurrentAsync(record, cancellationToken).ConfigureAwait(false);
    if (connection is null) return Unknown("Connect and verify the GitHub account.", "disconnected");
    var dataScope = authority.DataScope;
    var generation = authority.Generation;
    var accessToken = connection.Tokens.Access;
    if (string.IsNullOrEmpty(dataScope) || connection.DataScope != dataScope || generation is null)
      return Unknown("The verified account scope changed before coverage collection.", "disconnected");
    bool Live()
    {
      lock (record.Sync) return ReferenceEquals(sessions.Get(record.Id), record)
          && ReferenceEquals(record.GitHub.Current, connection) && record.GitHub.Generation == generation;
    }
    CoverageEvidence CurrentUnknown(string reason, string availability = "unknown") => new(availability, clock.GetUtcNow(), reason, DataScope: dataScope);
    var guard = new SourceRequestGuard(record.Sync, Live, connection.Stopped.Token)
    { RejectCredential = credential => sessions.RevokeGitHubGrant(connection, credential) };
    GitHubResponse? runs = null;
    try
    {
      using var currentRepository = await transport.GetAsync("/repos/" + query.Repository, accessToken, guard, cancellationToken).ConfigureAwait(false);
      if (!Live()) return CurrentUnknown("The GitHub account changed during coverage collection.", "disconnected");
      if (currentRepository.Status == HttpStatusCode.Unauthorized)
      { GitHubAuthorization.Invalidate(record, connection); return CurrentUnknown("GitHub rejected the connected-user credential.", "disconnected"); }
      var repositoryId = SourceJson.Number(currentRepository.Value, "id");
      if (!currentRepository.Successful || currentRepository.Value.ValueKind != JsonValueKind.Object
          || repositoryId is not (> 0 and <= 9_007_199_254_740_991)
          || !string.Equals(SourceJson.Text(currentRepository.Value, "full_name"), query.Repository, StringComparison.OrdinalIgnoreCase))
        return CurrentUnknown("The current numeric repository identity could not be verified.");
      runs = await transport.GetAsync("/repos/" + query.Repository + "/actions/workflows/verify.yml/runs?per_page=1",
          accessToken, guard, cancellationToken).ConfigureAwait(false);
      if (!Live()) return CurrentUnknown("The GitHub account changed during coverage collection.", "disconnected");
      if (runs.Status == HttpStatusCode.Unauthorized)
      { GitHubAuthorization.Invalidate(record, connection); return CurrentUnknown("GitHub rejected the connected-user credential.", "disconnected"); }
      if (!runs.Successful || runs.Value.ValueKind != JsonValueKind.Object
          || !runs.Value.TryGetProperty("workflow_runs", out var rows) || rows.ValueKind != JsonValueKind.Array
          || rows.GetArrayLength() != 1 || SourceJson.Number(runs.Value, "total_count") < 1)
        return CurrentUnknown("The latest repository verification run is unavailable; coverage is unknown.");
      var run = rows[0];
      if (run.ValueKind != JsonValueKind.Object) return CurrentUnknown("The latest verification run identity is malformed.");
      var runId = SourceJson.Number(run, "id");
      var attempt = SourceJson.Number(run, "run_attempt");
      var testedCommit = SourceJson.Text(run, "head_sha");
      var eventName = SourceJson.Text(run, "event");
      var headBranch = SourceJson.Text(run, "head_branch");
      if (runId is not (> 0 and <= 9_007_199_254_740_991) || attempt is not (> 0 and <= 9_007_199_254_740_991)
          || SourceJson.Text(run, "path") != Workflow || SourceJson.Text(run, "status") != "completed"
          || !Sha(testedCommit) || !run.TryGetProperty("repository", out var repo) || repo.ValueKind != JsonValueKind.Object
          || SourceJson.Number(repo, "id") != repositoryId
          || !string.Equals(SourceJson.Text(repo, "full_name"), query.Repository, StringComparison.OrdinalIgnoreCase)
          || !run.TryGetProperty("head_repository", out var headRepository) || headRepository.ValueKind != JsonValueKind.Object
          || SourceJson.Number(headRepository, "id") != repositoryId
          || !string.Equals(SourceJson.Text(headRepository, "full_name"), query.Repository, StringComparison.OrdinalIgnoreCase)
          || string.IsNullOrWhiteSpace(headBranch) || headBranch.StartsWith('/') || headBranch.EndsWith('/')
          || headBranch.Contains("..", StringComparison.Ordinal) || headBranch.Contains("@{", StringComparison.Ordinal)
          || headBranch.Any(character => char.IsControl(character) || char.IsWhiteSpace(character)))
        return CurrentUnknown("The latest verification run does not provide a complete repository, commit, run and attempt identity.");
      string? sourceCommit;
      if (eventName == "pull_request")
      {
        if (!run.TryGetProperty("pull_requests", out var pullRequests) || pullRequests.ValueKind != JsonValueKind.Array
            || pullRequests.GetArrayLength() != 1 || pullRequests[0].ValueKind != JsonValueKind.Object
            || !pullRequests[0].TryGetProperty("head", out var pullRequestHead) || pullRequestHead.ValueKind != JsonValueKind.Object)
          return CurrentUnknown("The workflow run does not identify one exact pull request source revision.");
        sourceCommit = SourceJson.Text(pullRequestHead, "sha");
      }
      else if (eventName is "push" or "workflow_dispatch") sourceCommit = testedCommit;
      else return CurrentUnknown("This workflow event does not provide a supported source-to-tested revision binding.");
      if (!Sha(sourceCommit)) return CurrentUnknown("The workflow run source revision is malformed.");

      using var inventory = await transport.GetAsync("/repos/" + query.Repository + "/actions/runs/" + runId.Value.ToString(CultureInfo.InvariantCulture)
          + "/artifacts?per_page=100", accessToken, guard, cancellationToken).ConfigureAwait(false);
      if (!Live()) return CurrentUnknown("The GitHub account changed during coverage collection.", "disconnected");
      if (inventory.Status == HttpStatusCode.Unauthorized)
      { GitHubAuthorization.Invalidate(record, connection); return CurrentUnknown("GitHub rejected the connected-user credential.", "disconnected"); }
      if (!inventory.Successful || inventory.Value.ValueKind != JsonValueKind.Object
          || !inventory.Value.TryGetProperty("artifacts", out var artifacts) || artifacts.ValueKind != JsonValueKind.Array
          || artifacts.GetArrayLength() > 100 || SourceJson.Number(inventory.Value, "total_count") != artifacts.GetArrayLength())
        return CurrentUnknown("The complete artifact inventory for the exact run could not be verified.");
      var name = ArtifactPrefix + runId.Value.ToString(CultureInfo.InvariantCulture) + "-" + attempt.Value.ToString(CultureInfo.InvariantCulture);
      var matches = artifacts.EnumerateArray().Where(item => SourceJson.Text(item, "name") == name).ToArray();
      if (matches.Length != 1 || matches[0].ValueKind != JsonValueKind.Object
          || SourceJson.Number(matches[0], "id") is not (> 0 and <= 9_007_199_254_740_991)
          || !matches[0].TryGetProperty("expired", out var expired) || expired.ValueKind != JsonValueKind.False
          || SourceJson.Number(matches[0], "size_in_bytes") is not (> 0 and <= MaximumArtifactBytes))
        return CurrentUnknown("The report for the exact CI attempt is missing, expired, ambiguous or too large.");
      if (!matches[0].TryGetProperty("workflow_run", out var artifactRun) || artifactRun.ValueKind != JsonValueKind.Object
          || SourceJson.Number(artifactRun, "id") != runId || SourceJson.Number(artifactRun, "repository_id") != repositoryId
          || SourceJson.Number(artifactRun, "head_repository_id") != repositoryId
          || SourceJson.Text(artifactRun, "head_sha") != testedCommit
          || SourceJson.Text(artifactRun, "head_branch") != headBranch)
        return CurrentUnknown("The artifact Actions run metadata does not match the repository run source identity.");
      var artifactId = SourceJson.Number(matches[0], "id")!.Value;
      var artifact = await transport.ReadArtifactAsync(query.Repository, artifactId, accessToken, "coverage.json", guard, cancellationToken).ConfigureAwait(false);
      if (!Live()) return CurrentUnknown("The GitHub account changed during coverage collection.", "disconnected");
      if (artifact.Availability == "disconnected") GitHubAuthorization.Invalidate(record, connection);
      if (artifact.Availability != "available" || artifact.Content is not { } report)
        return CurrentUnknown("The exact-attempt coverage report could not be read.", artifact.Availability == "disconnected" ? "disconnected" : "unknown");
      var expectedRef = eventName is "push" or "workflow_dispatch" ? "refs/heads/" + headBranch : null;
      var validated = ValidateReport(report, query.Repository, repositoryId.Value, runId.Value, attempt.Value,
          sourceCommit!, eventName == "pull_request" ? null : testedCommit!, expectedRef,
          SourceJson.Text(run, "html_url"), dataScope, clock.GetUtcNow());
      if (validated.Availability != "available" || eventName != "pull_request") return validated;
      return CurrentUnknown("The pull request source revision is verified, but the tested merge revision is not independently correlated with this run; coverage remains unknown.");
    }
    catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
    { return Unknown("Coverage source read timed out; current evidence is unknown."); }
    finally { runs?.Dispose(); }
  }

  internal static CoverageEvidence ValidateReport(JsonElement report, string repository, long repositoryId,
      long runId, long attempt, string sourceCommit, string? expectedTestedCommit, string? expectedRef, string? runUrl, string dataScope, DateTimeOffset observedAt)
  {
    CoverageEvidence Unknown(string reason) => new("unknown", observedAt, reason, DataScope: dataScope);
    var testedCommit = SourceJson.Text(report, "testedCommit");
    if (report.ValueKind != JsonValueKind.Object || SourceJson.Number(report, "schemaVersion") != 1
        || SourceJson.Text(report, "definitionVersion") != "coverage-lines-v1"
        || SourceJson.Text(report, "repository") != repository || SourceJson.Number(report, "repositoryId") != repositoryId
        || SourceJson.Number(report, "runId") != runId || SourceJson.Number(report, "attempt") != attempt
        || SourceJson.Text(report, "sourceHeadCommit") != sourceCommit || !Sha(testedCommit)
        || expectedTestedCommit is not null && testedCommit != expectedTestedCommit
        || expectedRef is not null && SourceJson.Text(report, "ref") != expectedRef
        || SourceJson.Text(report, "workflowPath") != Workflow || SourceJson.Text(report, "scope") != Scope
        || SourceJson.Text(report, "tool") != "coverlet.collector 6.0.4 / Cobertura"
        || !Uri.TryCreate(runUrl, UriKind.Absolute, out var url) || url.Scheme != "https" || url.Host != "github.com"
        || url.UserInfo.Length != 0 || url.Query.Length != 0 || url.Fragment.Length != 0
        || url.AbsolutePath != "/" + repository + "/actions/runs/" + runId.ToString(CultureInfo.InvariantCulture))
      return Unknown("Report identity, source scope or workflow URL does not match this exact run.");
    var covered = SourceJson.Number(report, "linesCovered");
    var valid = SourceJson.Number(report, "linesValid");
    if (covered is not (>= 0 and <= 9_007_199_254_740_991) || valid is not (> 0 and <= 9_007_199_254_740_991) || covered > valid)
      return Unknown("Coverage line totals are missing or invalid.");
    var generatedAt = DateTimeOffset.TryParse(SourceJson.Text(report, "generatedAt"), CultureInfo.InvariantCulture,
        DateTimeStyles.AssumeUniversal, out var generated) ? generated : (DateTimeOffset?)null;
    if (generatedAt is null || generatedAt > observedAt.AddMinutes(5)) return Unknown("Coverage report time is invalid or from the future.");
    var percentage = Math.Round((double)covered.Value / valid.Value * 100, 2, MidpointRounding.AwayFromZero);
    return new("available", observedAt, LinesCovered: covered, LinesValid: valid, Percentage: percentage,
        RunId: runId, Attempt: attempt, SourceCommit: sourceCommit, TestedCommit: testedCommit, RunUrl: runUrl,
        Scope: Scope, DataScope: dataScope);
  }

  private static bool Sha(string? value) => value is not null && System.Text.RegularExpressions.Regex.IsMatch(value, "^[a-f0-9]{40}$");
}
