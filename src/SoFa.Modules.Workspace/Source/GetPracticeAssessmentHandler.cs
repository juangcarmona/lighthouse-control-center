using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using JuanGCarmona.Lighthouse.Cqrs;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record GetPracticeAssessment(OwnerSession Session, string Repository);
internal sealed record PracticeAssessment(string Repository, string Availability, DateTimeOffset ObservedAt,
    string? DataScope = null, long? ActingUserId = null, JsonElement? Facts = null, string? Reason = null);

internal sealed class GetPracticeAssessmentHandler(SourceControlAccess source, RepositoryAccess access,
    SourceControlBridge bridge, GitHubTransport transport, TimeProvider clock)
    : IQueryHandler<GetPracticeAssessment, PracticeAssessment>
{
  public async Task<PracticeAssessment> Handle(GetPracticeAssessment query, CancellationToken cancellationToken)
  {
    PracticeAssessment Failure(string availability, string? reason)
    {
      lock (query.Session.Sync) return new(query.Repository, availability, clock.GetUtcNow(),
          query.Session.GitHub.Current?.DataScope, query.Session.GitHub.Current?.UserId, Reason: reason);
    }
    using var budget = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
    budget.CancelAfter(TimeSpan.FromSeconds(30));
    var opened = await source.OpenRepository(query.Session, query.Repository, budget.Token).ConfigureAwait(false);
    if (opened.Lease is not { } lease) return Failure(opened.Availability, opened.Reason);
    if (lease.Controls.ActionsRead != true || lease.Controls.ContentsRead != true && !lease.Controls.PublicRepository)
      return Failure("denied", "Current Actions and Contents read authority is required for practice evidence.");
    var connection = lease.Connection;
    async Task<ControlCallbackResult> Read(JsonElement value, CancellationToken token)
    {
      if (!lease.Live()) return new(false, Status: 409);
      if (value.EnumerateObject().Count() != 4 || value.EnumerateObject().Any(property => property.Name is not ("type" or "id" or "kind" or "path"))
          || SourceJson.Text(value, "kind") is not ("transport" or "log") || SourceJson.Text(value, "path") is not { } path
          || !PracticeReadPaths.Allowed(query.Repository, path, SourceJson.Text(value, "kind") == "log"))
        throw new InvalidDataException("Invalid practice source read.");
      if (SourceJson.Text(value, "kind") == "log")
      {
        var log = await transport.ReadPracticeLogAsync(path, connection.Tokens.Access, lease.Guard, token).ConfigureAwait(false);
        if (log.Availability == "disconnected") GitHubAuthorization.Invalidate(query.Session, connection);
        return log.Availability == "available" && lease.Live() ? new(true, log.Text) : new(false, Status: 503);
      }
      if (path.Contains("/protection", StringComparison.Ordinal) || path.Contains("/rules", StringComparison.Ordinal))
      {
        var authority = await access.CheckControlsAsync(query.Session, query.Repository, token).ConfigureAwait(false);
        if (!lease.Live() || !authority.AdministrationRead || authority.RepositoryId != lease.Controls.RepositoryId
            || authority.Generation != lease.Controls.Generation) return new(false, Status: 403);
      }
      using var response = await transport.GetAsync("/" + path, connection.Tokens.Access, lease.Guard, token).ConfigureAwait(false);
      if (response.Status == HttpStatusCode.Unauthorized) GitHubAuthorization.Invalidate(query.Session, connection);
      if (!lease.Live()) return new(false, Status: 409);
      return response.Successful ? new(true, response.Value.Clone()) : new(false, Status: (int)response.Status);
    }
    var result = await bridge.Practices(new
    {
      repository = query.Repository,
      repositoryId = lease.Controls.RepositoryId,
      now = clock.GetUtcNow().ToString("O", System.Globalization.CultureInfo.InvariantCulture)
    }, Read, budget.Token).ConfigureAwait(false);
    var final = await lease.Validate(budget.Token).ConfigureAwait(false);
    if (final.Availability != "available") return Failure(final.Availability, final.Reason);
    if (result.Facts is { } facts && facts.TryGetProperty("assessment", out var assessment)
        && (!assessment.TryGetProperty("context", out var context) || !context.TryGetProperty("repository", out var repository)
            || SourceJson.Number(repository, "id") != lease.Controls.RepositoryId || SourceJson.Text(repository, "fullName") != query.Repository))
      return Failure("unavailable", "Practice assessment did not preserve the source repository identity.");
    return new(query.Repository, result.Availability, clock.GetUtcNow(), connection.DataScope, connection.UserId, result.Facts, result.Reason);
  }
}

internal static class PracticeReadPaths
{
  internal static bool Allowed(string repository, string path, bool log)
  {
    var prefix = "repos/" + repository;
    if (path == prefix) return !log;
    if (path.Length > 2048 || !path.StartsWith(prefix + "/", StringComparison.Ordinal)) return false;
    path = path[(prefix.Length + 1)..];
    try
    {
      var decoded = Uri.UnescapeDataString(Uri.UnescapeDataString(path));
      if (decoded.Contains("..", StringComparison.Ordinal) || decoded.Contains('\\') || decoded.Any(char.IsControl)) return false;
      var pattern = log ? @"^actions/jobs/[1-9][0-9]*/logs$"
          : @"^(?:commits/[A-Za-z0-9_.%~-]+|contents/(?:lighthouse\.json|package\.json|\.github/workflows/verify\.yml)\?ref=[a-f0-9]{40}|actions/runs\?branch=[A-Za-z0-9_.%~-]+&head_sha=[a-f0-9]{40}&event=push&per_page=10|actions/runs/[1-9][0-9]*/attempts/[1-9][0-9]*(?:/jobs\?per_page=100)?|actions/jobs/[1-9][0-9]*|check-runs/[1-9][0-9]*|branches/[A-Za-z0-9_.%~-]+/protection|rules/branches/[A-Za-z0-9_.%~-]+\?per_page=100|rulesets/[1-9][0-9]*)$";
      return Regex.IsMatch(path, pattern, RegexOptions.CultureInvariant | RegexOptions.NonBacktracking, TimeSpan.FromMilliseconds(100));
    }
    catch (UriFormatException) { return false; }
  }
}
