using System.Text.Json;
using JuanGCarmona.SoFa.Modules.Workspace.Source;

namespace SoFa.Web.Tests;

public sealed class DeliveryHistoryTests
{
  private static JsonElement Snapshot(long id = 99, string name = "example/repo", string version = "lcc-label-history.v1") =>
      JsonSerializer.SerializeToElement(new
      {
        schemaVersion = 1,
        definitionVersion = version,
        repository = new { id, fullName = name },
        window = new { start = "2026-11-01T00:00:00.000Z", end = "2026-11-02T00:00:00Z" },
        observedAt = "2026-11-03T00:00:00Z",
        coverage = "complete",
        issues = Array.Empty<object>(),
        days = Array.Empty<object>(),
        measurements = new { metrics = Array.Empty<object>() },
        frozen = new { retained = "private input" }
      });

  [Fact]
  public void SnapshotBindingIsExactAndFrozenInputsStayPrivate()
  {
    var result = DeliverySnapshot.Validate(Snapshot(), 99, "example/repo", "2026-11");
    Assert.False(result.TryGetProperty("frozen", out _));
    Assert.Throws<JsonException>(() => DeliverySnapshot.Validate(Snapshot(id: 100), 99, "example/repo", "2026-11"));
    Assert.Throws<JsonException>(() => DeliverySnapshot.Validate(Snapshot(name: "other/repo"), 99, "example/repo", "2026-11"));
    Assert.Throws<JsonException>(() => DeliverySnapshot.Validate(Snapshot(version: "future-version"), 99, "example/repo", "2026-11"));
    Assert.Throws<JsonException>(() => DeliverySnapshot.Validate(Snapshot(), 99, "example/repo", "2026-10"));
  }

  [Fact]
  public async Task PrivateStoreRejectsSymlinksAndPublicPermissions()
  {
    if (!OperatingSystem.IsLinux()) return;
    var path = Path.Combine(Path.GetTempPath(), "lcc-report-" + Guid.NewGuid().ToString("N"));
    Directory.CreateDirectory(path); File.SetUnixFileMode(path, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
    var file = Path.Combine(path, "99-2026-11.json");
    await File.WriteAllTextAsync(file, Snapshot().GetRawText()); File.SetUnixFileMode(file, UnixFileMode.UserRead | UnixFileMode.UserWrite);
    try
    {
      Assert.Equal("complete", (await DeliverySnapshot.Read(path, 99, "example/repo", "2026-11", CancellationToken.None)).GetProperty("coverage").GetString());
      File.SetUnixFileMode(file, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.OtherRead);
      await Assert.ThrowsAsync<IOException>(() => DeliverySnapshot.Read(path, 99, "example/repo", "2026-11", CancellationToken.None));
      File.Delete(file); File.CreateSymbolicLink(file, Path.Combine(path, "missing.json"));
      await Assert.ThrowsAsync<IOException>(() => DeliverySnapshot.Read(path, 99, "example/repo", "2026-11", CancellationToken.None));
    }
    finally { Directory.Delete(path, true); }
  }
}
