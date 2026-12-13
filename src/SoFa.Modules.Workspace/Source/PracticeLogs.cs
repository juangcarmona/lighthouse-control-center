using System.Net;
using System.Net.Http.Headers;
using System.Text;

namespace JuanGCarmona.SoFa.Modules.Workspace.Source;

internal sealed record PracticeLog(string Availability, string? Text = null);

internal sealed partial class GitHubTransport
{
  internal async Task<PracticeLog> ReadPracticeLogAsync(string path, string token, SourceRequestGuard guard, CancellationToken cancellationToken)
  {
    if (!System.Text.RegularExpressions.Regex.IsMatch(path, @"^repos/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/actions/jobs/[1-9][0-9]*/logs$"))
      return new("unavailable");
    using var linked = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, guard.Stopped);
    using var request = new HttpRequestMessage(HttpMethod.Get, "https://api.github.com/" + path);
    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
    request.Headers.UserAgent.ParseAdd("Lighthouse-Control-Center/1.0");
    request.Headers.Add("X-GitHub-Api-Version", "2026-03-10");
    try
    {
      var pending = BeginRequest(guard, () => client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, linked.Token));
      if (pending is null) return new("disconnected");
      using var source = await pending.ConfigureAwait(false);
      if (source.StatusCode == HttpStatusCode.Unauthorized) return guard.RejectCredential?.Invoke(token) == false ? new("unavailable") : new("disconnected");
      if (source.StatusCode != HttpStatusCode.Found || source.Headers.Location is not { IsAbsoluteUri: true } location
          || location.Scheme != "https" || location.UserInfo.Length != 0
          || !(location.Host.EndsWith(".blob.core.windows.net", StringComparison.OrdinalIgnoreCase)
              || location.Host.EndsWith(".githubusercontent.com", StringComparison.OrdinalIgnoreCase))) return new("unavailable");
      using var download = new HttpRequestMessage(HttpMethod.Get, location);
      var pendingDownload = BeginRequest(guard, () => client.SendAsync(download, HttpCompletionOption.ResponseHeadersRead, linked.Token));
      if (pendingDownload is null) return new("disconnected");
      using var response = await pendingDownload.ConfigureAwait(false);
      // The protocol frame is 4 MiB including JSON escaping; keep downloaded text below 1 MiB.
      if (response.StatusCode != HttpStatusCode.OK || response.Content.Headers.ContentLength > 1024 * 1024) return new("unavailable");
      await using var stream = await response.Content.ReadAsStreamAsync(linked.Token).ConfigureAwait(false);
      using var bytes = new MemoryStream();
      var buffer = new byte[16384]; int read;
      while ((read = await stream.ReadAsync(buffer, linked.Token).ConfigureAwait(false)) > 0)
      {
        if (bytes.Length + read > 1024 * 1024) return new("unavailable");
        bytes.Write(buffer, 0, read);
      }
      var text = new UTF8Encoding(false, true).GetString(bytes.ToArray());
      return guard.IsLive() ? new("available", text) : new("disconnected");
    }
    catch (Exception error) when (error is HttpRequestException or IOException or DecoderFallbackException or OperationCanceledException)
    { return new("unavailable"); }
  }
}
