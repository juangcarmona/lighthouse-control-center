using System.Text.Json;
using System.Text.RegularExpressions;
using JuanGCarmona.Lighthouse.Cqrs;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record GetDeliveryHistory(OwnerSession Session, string Repository, string? Month);
internal sealed record DeliveryHistory(string Repository, string Availability, DateTimeOffset ObservedAt,
    string? DataScope = null, long? ActingUserId = null, JsonElement? Facts = null, string? Reason = null);

internal sealed class GetDeliveryHistoryHandler(WorkspaceOptions options, SourceControlAccess source, TimeProvider clock)
    : IQueryHandler<GetDeliveryHistory, DeliveryHistory>
{
  public async Task<DeliveryHistory> Handle(GetDeliveryHistory query, CancellationToken cancellationToken)
  {
    DeliveryHistory Failure(string availability, string? reason)
    {
      lock (query.Session.Sync) return new(query.Repository, availability, clock.GetUtcNow(),
          query.Session.GitHub.Current?.DataScope, query.Session.GitHub.Current?.UserId, Reason: reason);
    }
    var month = query.Month ?? clock.GetUtcNow().ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture);
    if (!Regex.IsMatch(month, @"\A20[0-9]{2}-(0[1-9]|1[0-2])\z", RegexOptions.CultureInvariant))
      return Failure("invalid", "Choose a calendar month in YYYY-MM format.");
    var opened = await source.OpenRepository(query.Session, query.Repository, cancellationToken).ConfigureAwait(false);
    if (opened.Lease is not { } lease) return Failure(opened.Availability, opened.Reason);
    if (lease.Controls.PullRequestsRead != true || lease.Controls.ActionsRead != true)
      return Failure("denied", "Current Issues, Pull requests and Actions read authority is required for delivery history.");
    if (options.DeliveryHistoryDirectory is not { } directory)
      return Failure("unavailable", "Daily delivery collection is not configured. Configure the private reporting directory and collector.");
    JsonElement snapshot;
    try { snapshot = await DeliverySnapshot.Read(directory, lease.Controls.RepositoryId, query.Repository, month, cancellationToken).ConfigureAwait(false); }
    catch (Exception error) when (error is IOException or UnauthorizedAccessException or JsonException or InvalidOperationException)
    { return Failure("unavailable", "No valid private delivery snapshot is available for this month. Run the reporting collector and retry."); }
    var final = await lease.Validate(cancellationToken).ConfigureAwait(false);
    if (final.Availability != "available") return Failure(final.Availability, final.Reason);
    return new(query.Repository, "available", clock.GetUtcNow(), lease.Connection.DataScope, lease.Connection.UserId, snapshot);
  }
}

internal static class DeliverySnapshot
{
  internal static async Task<JsonElement> Read(string path, long repositoryId, string repository, string month, CancellationToken cancellationToken)
  {
    using var directory = new PrivateJournalDirectory(path);
    var name = repositoryId.ToString(System.Globalization.CultureInfo.InvariantCulture) + "-" + month + ".json";
    using var handle = directory.File(name);
    await using var stream = new FileStream(handle, FileAccess.Read, 8192, false);
    if (stream.Length is <= 0 or > 4 * 1024 * 1024) throw new IOException("Snapshot size is outside bounds.");
    using var document = await JsonDocument.ParseAsync(stream, cancellationToken: cancellationToken).ConfigureAwait(false);
    directory.SameFile(name, handle);
    directory.Verify();
    return Validate(document.RootElement, repositoryId, repository, month);
  }

  internal static JsonElement Validate(JsonElement snapshot, long repositoryId, string repository, string month)
  {
    if (SourceJson.Number(snapshot, "schemaVersion") != 1 || SourceJson.Text(snapshot, "definitionVersion") != "lcc-label-history.v1"
        || !snapshot.TryGetProperty("repository", out var identity) || SourceJson.Number(identity, "id") != repositoryId
        || SourceJson.Text(identity, "fullName") != repository || !snapshot.TryGetProperty("window", out var window)
        || SourceJson.Text(window, "start") != month + "-01T00:00:00.000Z"
        || !DateTimeOffset.TryParse(SourceJson.Text(window, "end"), out var end)
        || !DateTimeOffset.TryParse(SourceJson.Text(window, "start"), out var start) || end <= start || end > start.AddMonths(1)
        || !DateTimeOffset.TryParse(SourceJson.Text(snapshot, "observedAt"), out var observed) || observed < end
        || SourceJson.Text(snapshot, "coverage") is not ("complete" or "incomplete")
        || !snapshot.TryGetProperty("issues", out var issues) || issues.ValueKind != JsonValueKind.Array || issues.GetArrayLength() > 200
        || !snapshot.TryGetProperty("days", out var days) || days.ValueKind != JsonValueKind.Array || days.GetArrayLength() > 31
        || !snapshot.TryGetProperty("measurements", out _)) throw new JsonException("Snapshot binding is invalid.");
    // Frozen inputs stay in the private store for offline reproduction; the UI receives the projection.
    var projection = snapshot.EnumerateObject().Where(property => property.Name != "frozen")
        .ToDictionary(property => property.Name, property => property.Value.Clone());
    return JsonSerializer.SerializeToElement(projection);
  }
}
