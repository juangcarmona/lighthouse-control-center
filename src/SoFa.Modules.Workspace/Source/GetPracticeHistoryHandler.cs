using System.Text.Json;
using System.Text.RegularExpressions;
using JuanGCarmona.Lighthouse.Cqrs;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record GetPracticeHistory(OwnerSession Session, string Repository, string? Month);
internal sealed class GetPracticeHistoryHandler(WorkspaceOptions options, SourceControlAccess source,
    SourceControlBridge bridge, TimeProvider clock) : IQueryHandler<GetPracticeHistory, PracticeAssessment>
{
  public async Task<PracticeAssessment> Handle(GetPracticeHistory query, CancellationToken cancellationToken)
  {
    PracticeAssessment Failure(string availability, string? reason)
    {
      lock (query.Session.Sync) return new(query.Repository, availability, clock.GetUtcNow(),
          query.Session.GitHub.Current?.DataScope, query.Session.GitHub.Current?.UserId, Reason: reason);
    }
    var month = query.Month ?? clock.GetUtcNow().ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture);
    if (!Regex.IsMatch(month, @"\A20[0-9]{2}-(0[1-9]|1[0-2])\z", RegexOptions.CultureInvariant))
      return Failure("invalid", "Choose a calendar month in YYYY-MM format.");
    using var budget = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
    budget.CancelAfter(TimeSpan.FromSeconds(30));
    var opened = await source.OpenRepository(query.Session, query.Repository, budget.Token).ConfigureAwait(false);
    if (opened.Lease is not { } lease) return Failure(opened.Availability, opened.Reason);
    if (lease.Controls.ActionsRead != true || lease.Controls.ContentsRead != true && !lease.Controls.PublicRepository)
      return Failure("denied", "Current Actions and Contents read authority is required for retained practice evidence.");
    if (options.DeliveryHistoryDirectory is not { } directory)
      return Failure("unavailable", "Practice history collection is not configured. Configure the private reporting directory and collector.");
    JsonElement snapshot;
    try { snapshot = await PracticeHistorySnapshot.Read(directory, lease.Controls.RepositoryId, month, budget.Token).ConfigureAwait(false); }
    catch (Exception error) when (error is IOException or UnauthorizedAccessException or JsonException or InvalidOperationException)
    { return Failure("unavailable", "No valid private practice history is available for this month. Run the practice collector and retry."); }
    var result = await bridge.PracticeHistory(new { repository = new { id = lease.Controls.RepositoryId, fullName = query.Repository }, month, snapshot }, budget.Token).ConfigureAwait(false);
    var final = await lease.Validate(budget.Token).ConfigureAwait(false);
    if (final.Availability != "available") return Failure(final.Availability, final.Reason);
    if (result.Availability != "available" || result.Facts is not { } facts || !facts.TryGetProperty("history", out var history))
      return Failure("unavailable", result.Reason ?? "Retained practice history could not be verified.");
    return new(query.Repository, "available", clock.GetUtcNow(), lease.Connection.DataScope, lease.Connection.UserId, history.Clone());
  }
}
internal static class PracticeHistorySnapshot
{
  internal static async Task<JsonElement> Read(string path, long repositoryId, string month, CancellationToken cancellationToken)
  {
    if (!Regex.IsMatch(month, @"\A20[0-9]{2}-(0[1-9]|1[0-2])\z", RegexOptions.CultureInvariant) || repositoryId <= 0) throw new IOException("Invalid history identity.");
    using var directory = new PrivateJournalDirectory(path);
    var name = repositoryId.ToString(System.Globalization.CultureInfo.InvariantCulture) + "-practices-" + month + ".json";
    using var handle = directory.File(name);
    await using var stream = new FileStream(handle, FileAccess.Read, 8192, false);
    if (stream.Length is <= 0 or > 2 * 1024 * 1024) throw new IOException("History size is outside bounds.");
    var bytes = new byte[checked((int)stream.Length)];
    await stream.ReadExactlyAsync(bytes, cancellationToken).ConfigureAwait(false);
    if (stream.ReadByte() != -1) throw new IOException("History changed during read.");
    using var document = JsonDocument.Parse(bytes);
    directory.SameFile(name, handle); directory.Verify();
    return document.RootElement.Clone();
  }
}
