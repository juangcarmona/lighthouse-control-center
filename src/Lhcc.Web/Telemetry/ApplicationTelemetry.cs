using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

namespace JuanGCarmona.Lhcc.Web.Telemetry;

internal static class ApplicationTelemetry
{
  internal static void AddApplicationTelemetry(this WebApplicationBuilder builder)
  {
    if (string.IsNullOrWhiteSpace(builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"])) return;
    builder.Services.AddOpenTelemetry()
      .ConfigureResource(resource => resource.AddAttributes(new Dictionary<string, object>
      {
        ["service.name"] = "lighthouse-control-center",
        ["service.namespace"] = "homelab",
        ["deployment.environment.name"] = builder.Environment.EnvironmentName.ToLowerInvariant(),
      }))
      .WithTracing(tracing => tracing
        .AddProcessor(new TelemetryPrivacyProcessor())
        .AddAspNetCoreInstrumentation(options => options.RecordException = false)
        .AddHttpClientInstrumentation(options => options.RecordException = false)
        .AddOtlpExporter())
      .WithMetrics(metrics => metrics
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddRuntimeInstrumentation()
        .AddOtlpExporter());
  }
}
