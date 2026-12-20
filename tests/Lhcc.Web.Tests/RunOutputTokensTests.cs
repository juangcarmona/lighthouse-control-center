using System.Globalization;
using System.IO.Compression;
using System.Net;
using System.Text;
using System.Text.Json;

namespace Lhcc.Web.Tests;

public sealed class RunOutputTokensTests
{
  private const string Revision = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

  [Fact]
  public async Task ShowsTokensOnlyFromTheExactRunAttemptAndMatchingCorrelationRecords()
  {
    using var fixture = Ready();
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("available", result.Availability);
    Assert.Equal(11760, result.OutputTokens);
    Assert.Equal("https://github.com/example/repository/actions/runs/500/attempts/2", result.SourceUrl);
    Assert.Contains("/repos/example/repository/actions/runs/500/attempts/2", fixture.Handler.Paths);
    Assert.Contains("/repos/example/repository/actions/runs/500/artifacts", fixture.Handler.Paths);
    Assert.Equal(["/13.zip"], fixture.Handler.AssetReads);
  }

  [Fact]
  public async Task ObservedZeroIsAvailableAndRemainsDistinctFromMissingEvidence()
  {
    using var fixture = Ready("zero");
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("available", result.Availability);
    Assert.Equal(0, result.OutputTokens);
  }

  [Theory]
  [InlineData("revision")]
  [InlineData("attempt")]
  [InlineData("issue")]
  [InlineData("session")]
  [InlineData("coverage")]
  [InlineData("duplicate")]
  [InlineData("unpaired")]
  [InlineData("summary")]
  public async Task MismatchedOrIncompleteTelemetryRemainsUnknown(string changed)
  {
    using var fixture = Ready(changed);
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
  }

  [Fact]
  public async Task CurrentActionsDenialPreventsRunAndArtifactReads()
  {
    using var fixture = Ready();
    fixture.Handler.ActionsGrant = "none";
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("denied", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.DoesNotContain(fixture.Handler.Paths, path => path.Contains("/actions/runs/", StringComparison.Ordinal));
    Assert.Empty(fixture.Handler.AssetReads);
  }

  [Theory]
  [InlineData("/repos/example/repository/actions/runs/500/attempts/2")]
  [InlineData("/repos/example/repository/actions/runs/500/artifacts")]
  [InlineData("/repos/example/repository/actions/artifacts/13/zip")]
  public async Task DelayedUnauthorizedReadCannotRevokeANewerCredential(string path)
  {
    using var fixture = Ready();
    var session = await fixture.Session();
    var connection = session.GitHub.Current!;
    var started = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
    var release = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
    fixture.Handler.DelayedUnauthorizedPath = path;
    fixture.Handler.UnauthorizedStarted = started;
    fixture.Handler.UnauthorizedRelease = release.Task;

    var pending = fixture.OutputTokens.Handle(new(session, "example/repository", 500, 2), CancellationToken.None);
    await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
    await connection.RefreshLock.WaitAsync();
    try
    {
      connection.Tokens = new("replacement-access", "replacement-refresh", fixture.Clock.GetUtcNow().AddHours(1), fixture.Clock.GetUtcNow().AddHours(4));
      release.TrySetResult();
      var result = await pending;
      Assert.Equal("unavailable", result.Availability);
      Assert.Same(connection, session.GitHub.Current);
      Assert.Equal("replacement-access", connection.Tokens.Access);
    }
    finally
    {
      release.TrySetResult();
      connection.RefreshLock.Release();
    }
  }

  [Theory]
  [InlineData("null")]
  [InlineData("[]")]
  [InlineData("17")]
  [InlineData("\"run\"")]
  [InlineData("true")]
  public async Task NonObjectSuccessfulRunResponseIsUnavailableWithoutArtifactReads(string body)
  {
    using var fixture = Ready();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/attempts/2"] = _ => new(HttpStatusCode.OK)
    { Content = new StringContent(body, Encoding.UTF8, "application/json") };
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.DoesNotContain(fixture.Handler.Paths, path => path.EndsWith("/artifacts", StringComparison.Ordinal));
    Assert.Empty(fixture.Handler.AssetReads);
  }

  [Fact]
  public async Task ExpiredArtifactIsUnknownAndNeverDownloaded()
  {
    using var fixture = Ready();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/artifacts"] = _ => Json(new
    {
      total_count = 1,
      artifacts = new[] { Artifact(fixture, expired: true) }
    });
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.Empty(fixture.Handler.AssetReads);
  }

  [Fact]
  public async Task MissingArtifactIsUnknown()
  {
    using var fixture = Ready();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/artifacts"] = _ => Json(new { total_count = 0, artifacts = Array.Empty<object>() });
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.Empty(fixture.Handler.AssetReads);
  }

  [Fact]
  public async Task RunSpecificArtifactNameIsNotAcceptedAsTelemetry()
  {
    using var fixture = Ready();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/artifacts"] = _ => Json(new
    {
      total_count = 1,
      artifacts = new[] { Artifact(fixture, name: "lighthouse-500-2") }
    });
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.Empty(fixture.Handler.AssetReads);
  }

  [Fact]
  public async Task TelemetryFromAnotherRunFolderIsNotAcceptedEvenWhenArtifactNameMatches()
  {
    using var fixture = Ready("path");
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
  }

  [Fact]
  public async Task ParentAndChildSessionsCanContributeWhenTheirStepsPairAndSummaryMatches()
  {
    using var fixture = Ready("parent-child");
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("available", result.Availability);
    Assert.Equal(11760, result.OutputTokens);
  }

  [Fact]
  public async Task ProducerDuplicateOfOneNativeEventIsCountedOnceLikeTheUsageSummary()
  {
    using var fixture = Ready("duplicate-source");
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("available", result.Availability);
    Assert.Equal(11760, result.OutputTokens);
  }

  [Theory]
  [InlineData("malformed")]
  [InlineData("oversized")]
  public async Task MalformedOrOversizedArchiveIsUnknown(string kind)
  {
    using var fixture = Ready();
    fixture.Handler.Assets["/13.zip"] = kind == "malformed" ? [0x01, 0x02, 0x03] : OversizedArchive();
    var result = await fixture.OutputTokens.Handle(new(await fixture.Session(), "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("unavailable", result.Availability);
    Assert.Null(result.OutputTokens);
  }

  [Fact]
  public async Task AccountChangeDuringTheExactRunReadDiscardsTheResult()
  {
    using var fixture = Ready();
    var session = await fixture.Session();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/attempts/2"] = _ =>
    {
      JuanGCarmona.Lhcc.Modules.Workspace.Source.GitHubAuthorization.Disconnect(session);
      return Json(new { id = 500, run_attempt = 2, head_sha = Revision, repository = new { full_name = "example/repository" } });
    };
    var result = await fixture.OutputTokens.Handle(new(session, "example/repository", 500, 2), CancellationToken.None);
    Assert.Equal("disconnected", result.Availability);
    Assert.Null(result.OutputTokens);
    Assert.DoesNotContain(fixture.Handler.Paths, path => path.EndsWith("/artifacts", StringComparison.Ordinal));
  }

  private static IssueContextTests.Fixture Ready(string? changed = null)
  {
    var fixture = new IssueContextTests.Fixture();
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/attempts/2"] = _ => Json(new
    {
      id = 500,
      run_attempt = 2,
      head_sha = Revision,
      repository = new { full_name = "example/repository" },
      updated_at = fixture.Clock.GetUtcNow().ToString("O", CultureInfo.InvariantCulture)
    });
    fixture.Handler.Responses["/repos/example/repository/actions/runs/500/artifacts"] = _ => Json(new
    {
      total_count = 1,
      artifacts = new[] { Artifact(fixture) }
    });
    fixture.Handler.Responses["/repos/example/repository/actions/artifacts/13/zip"] = request =>
    {
      var response = new HttpResponseMessage(HttpStatusCode.Found);
      response.Headers.Location = new Uri("https://fixture.blob.core.windows.net/13.zip");
      return response;
    };
    fixture.Handler.Assets["/13.zip"] = Archive(
      changed == "coverage" ? "partial" : "observed",
      changed == "revision" ? new string('b', 40) : Revision,
      changed == "attempt" ? "1" : "2",
      changed == "session" ? "ses_other" : "ses_test",
      changed == "session" ? "ses_test" : "ses_test",
      changed == "issue" ? "8" : "7", changed == "path" ? "lighthouse-501-2" : "lighthouse-500-2",
      changed == "zero" ? 0 : 11760, changed);
    return fixture;

  }

  private static object Artifact(IssueContextTests.Fixture fixture, bool expired = false, string name = "lighthouse-telemetry-agent-2") => new
  {
    id = 13,
    name,
    expired,
    size_in_bytes = 500,
    created_at = fixture.Clock.GetUtcNow().AddDays(-1).ToString("O", CultureInfo.InvariantCulture),
    expires_at = (expired ? fixture.Clock.GetUtcNow().AddDays(-1) : fixture.Clock.GetUtcNow().AddDays(13)).ToString("O", CultureInfo.InvariantCulture),
    workflow_run = new { id = 500 }
  };

  private static byte[] Archive(string coverage, string revision, string attempt, string sessionId, string secondSessionId, string secondIssue, string runFolder, long outputTokens, string? variant = null)
  {
    using var bytes = new MemoryStream();
    using (var archive = new ZipArchive(bytes, ZipArchiveMode.Create, leaveOpen: true))
    {
      using (var writer = new StreamWriter(archive.CreateEntry(runFolder + "/evidence/host/telemetry-usage.json").Open(), new UTF8Encoding(false)))
        writer.Write(JsonSerializer.Serialize(new
        {
          schemaVersion = 1,
          source = "opencode-native",
          coverage,
          stepStarts = variant == "parent-child" ? 2 : 1,
          stepFinishes = variant == "parent-child" ? 2 : 1,
          tokens = new { inputTokens = 20, outputTokens = variant == "summary" ? outputTokens + 1 : outputTokens }
        }));
      using (var writer = new StreamWriter(archive.CreateEntry(runFolder + "/evidence/host/telemetry.jsonl").Open(), new UTF8Encoding(false)))
      {
        var records = variant == "parent-child"
            ? new[] { Step(1, "session.step.started", sessionId, "message-1", null, "7", null),
              Step(2, "session.step.ended", sessionId, "message-1", 6000, "7", null),
              Step(3, "session.step.started", secondSessionId, "message-2", null, "7", sessionId),
              Step(4, "session.step.ended", secondSessionId, "message-2", 5760, "7", sessionId) }
            : variant == "duplicate-source"
                ? new[] { Step(1, "session.step.started", sessionId, "message-1", null, "7", null),
                  Step(2, "session.step.ended", sessionId, "message-1", outputTokens, "7", null),
                  Step(2, "session.step.ended", sessionId, "message-1", outputTokens, "7", null) }
            : variant == "duplicate"
                ? new[] { Step(1, "session.step.started", sessionId, "message-1", null, "7", null),
                  Step(2, "session.step.ended", sessionId, "message-1", outputTokens, "7", null),
                  Step(3, "session.step.ended", sessionId, "message-1", outputTokens, "7", null) }
                : new[] { Step(1, "session.step.started", sessionId, "message-1", null, "7", null),
                  Step(2, "session.step.ended", secondSessionId, variant == "unpaired" ? "message-other" : "message-1", outputTokens, secondIssue, null) };
        foreach (var record in records) writer.WriteLine(JsonSerializer.Serialize(record));
      }

      object Step(int id, string type, string currentSession, string messageId, long? tokens, string issue, string? parent) => new
      {
        schemaVersion = 1,
        id = "event-" + id,
        type,
        source = new { kind = "opencode", id = "native-" + id },
        attributes = new Dictionary<string, object?> { ["messageId"] = messageId, ["outputTokens"] = tokens },
        correlation = new
        {
          repository = "example/repository",
          issue,
          revision,
          workflowRunId = "500",
          workflowAttempt = attempt,
          sessionId = currentSession,
          parentSessionId = parent
        }
      };
    }
    return bytes.ToArray();
  }

  private static byte[] OversizedArchive()
  {
    using var bytes = new MemoryStream();
    using (var archive = new ZipArchive(bytes, ZipArchiveMode.Create, leaveOpen: true))
    {
      using (var writer = new StreamWriter(archive.CreateEntry("lighthouse-500-2/evidence/host/telemetry-usage.json").Open(), new UTF8Encoding(false)))
        writer.Write("{}");
      using (var writer = new StreamWriter(archive.CreateEntry("lighthouse-500-2/evidence/host/telemetry.jsonl").Open(), new UTF8Encoding(false)))
        writer.Write(new string('x', 1024 * 1024 + 1));
    }
    return bytes.ToArray();
  }

  private static HttpResponseMessage Json(object value) => new(HttpStatusCode.OK)
  { Content = new StringContent(JsonSerializer.Serialize(value), Encoding.UTF8, "application/json") };
}
