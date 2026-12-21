using System.Diagnostics;
using JuanGCarmona.Lhcc.Web.Telemetry;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using OpenTelemetry.Metrics;
using OpenTelemetry.Trace;

namespace Lhcc.Web.Tests;

public sealed class ApplicationTelemetryTests
{
  [Theory]
  [InlineData("Production")]
  [InlineData("Development")]
  public async Task ConfiguredEndpointEnablesTelemetryInEitherEnvironment(string environment)
  {
    var builder = WebApplication.CreateBuilder(new WebApplicationOptions { EnvironmentName = environment });
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
    {
      ["OTEL_EXPORTER_OTLP_ENDPOINT"] = "http://127.0.0.1:14318",
    });
    builder.AddApplicationTelemetry();
    await using var application = builder.Build();
    Assert.Equal(environment, application.Environment.EnvironmentName);
    Assert.NotNull(application.Services.GetService<TracerProvider>());
    Assert.NotNull(application.Services.GetService<MeterProvider>());
  }

  [Fact]
  public void PrivacyKeepsCorrelationAndRouteButRemovesCredentialsAndContent()
  {
    using var listener = new ActivityListener
    {
      ShouldListenTo = source => source.Name == "Lhcc.Privacy.Tests",
      Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllDataAndRecorded,
    };
    ActivitySource.AddActivityListener(listener);
    using var source = new ActivitySource("Lhcc.Privacy.Tests");
    using var activity = source.StartActivity("GET /private?code=credential", ActivityKind.Server)!;
    activity.SetTag("http.request.method", "GET");
    activity.SetTag("http.route", "/workspace/issues/{id}");
    activity.SetTag("url.full", "https://example.test/private?code=credential");
    activity.SetTag("http.request.header.authorization", "Bearer credential");
    activity.SetTag("source.body", "private content");
    activity.SetTag("herd.execution.id", "exec-001");
    activity.SetStatus(ActivityStatusCode.Error, "private exception");
    var traceId = activity.TraceId;
    new TelemetryPrivacyProcessor().OnEnd(activity);
    Assert.Equal(traceId, activity.TraceId);
    Assert.Equal(ActivityStatusCode.Error, activity.Status);
    Assert.True(string.IsNullOrEmpty(activity.StatusDescription));
    Assert.Equal("HTTP GET /workspace/issues/{id}", activity.DisplayName);
    Assert.Equal("exec-001", activity.GetTagItem("herd.execution.id"));
    Assert.DoesNotContain(activity.TagObjects, tag => tag.Key is "url.full" or "http.request.header.authorization" or "source.body");
  }
}
