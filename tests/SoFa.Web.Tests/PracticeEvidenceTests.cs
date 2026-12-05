using System.Net;
using System.Text;
using JuanGCarmona.SoFa.Modules.Workspace.Source;

namespace SoFa.Web.Tests;

public sealed class PracticeEvidenceTests
{
  [Theory]
  [InlineData("repos/example/repository", false)]
  [InlineData("repos/example/repository/commits/main", false)]
  [InlineData("repos/example/repository/contents/package.json?ref=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", false)]
  [InlineData("repos/example/repository/actions/runs/7/attempts/2/jobs?per_page=100", false)]
  [InlineData("repos/example/repository/actions/jobs/9/logs", true)]
  [InlineData("repos/example/repository/rules/branches/main?per_page=100", false)]
  public void ExactRepositoryPracticeReadsAreAdmitted(string path, bool log) => Assert.True(PracticeReadPaths.Allowed("example/repository", path, log));

  [Theory]
  [InlineData("repos/other/repository/actions/jobs/9/logs", true)]
  [InlineData("repos/example/repository/actions/jobs/9/logs", false)]
  [InlineData("repos/example/repository/contents/.env?ref=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", false)]
  [InlineData("repos/example/repository/contents/package.json?ref=main", false)]
  [InlineData("repos/example/repository/commits/%252e%252e%252fuser", false)]
  [InlineData("repos/example/repository/commits/%0aheader", false)]
  [InlineData("repos/example/repository/actions/workflows/verify.yml/dispatches", false)]
  [InlineData("https://api.github.com/repos/example/repository", false)]
  public void CrossRepositoryMutableAndNonContractReadsAreRejected(string path, bool log) => Assert.False(PracticeReadPaths.Allowed("example/repository", path, log));

  [Fact]
  public async Task LogRedirectNeverReceivesCredentialsAndRetainsOnlyBoundedText()
  {
    using var handler = new Logs(); using var transport = new GitHubTransport(handler);
    var guard = new SourceRequestGuard(new object(), () => true);
    var result = await transport.ReadPracticeLogAsync("repos/example/repository/actions/jobs/9/logs", "fixture-only", guard, CancellationToken.None);
    Assert.Equal("available", result.Availability); Assert.Equal("test summary", result.Text);
    Assert.Equal(2, handler.Requests);
    handler.Host = "untrusted.invalid"; handler.Requests = 0;
    Assert.Equal("unavailable", (await transport.ReadPracticeLogAsync("repos/example/repository/actions/jobs/9/logs", "fixture-only", guard, CancellationToken.None)).Availability);
    Assert.Equal(1, handler.Requests);
    handler.Host = "example.blob.core.windows.net"; handler.Bytes = new byte[1024 * 1024 + 1];
    Assert.Equal("unavailable", (await transport.ReadPracticeLogAsync("repos/example/repository/actions/jobs/9/logs", "fixture-only", guard, CancellationToken.None)).Availability);
    handler.Requests = 0;
    Assert.Equal("disconnected", (await transport.ReadPracticeLogAsync("repos/example/repository/actions/jobs/9/logs", "fixture-only", new(new object(), () => false), CancellationToken.None)).Availability);
    Assert.Equal(0, handler.Requests);
  }

  private sealed class Logs : HttpMessageHandler
  {
    internal string Host { get; set; } = "example.blob.core.windows.net";
    internal byte[] Bytes { get; set; } = Encoding.UTF8.GetBytes("test summary");
    internal int Requests { get; set; }
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
      Requests++; Assert.Equal(HttpMethod.Get, request.Method);
      if (request.RequestUri!.Host == "api.github.com")
      {
        Assert.Equal("fixture-only", request.Headers.Authorization?.Parameter);
        var response = new HttpResponseMessage(HttpStatusCode.Found);
        response.Headers.Location = new Uri("https://" + Host + "/bounded-log"); return Task.FromResult(response);
      }
      Assert.Null(request.Headers.Authorization);
      return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(Bytes) });
    }
  }
}
