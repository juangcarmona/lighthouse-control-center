using JuanGCarmona.Lhcc.Modules.Workspace;

namespace JuanGCarmona.Lhcc.AppHost;

internal static class WorkspaceComposition
{
  internal static void Add(IDistributedApplicationBuilder builder, string configurationFile)
  {
    WorkspaceModule.ValidateConfiguration(builder.Configuration);
    var origin = new Uri(builder.Configuration["Lhcc:Origin"]!);
    var workspace = builder.AddProject<Projects.Lhcc_Web>("workspace", launchProfileName: null)
        .WithEnvironment("LHCC_CONFIG_FILE", configurationFile)
        .WithUrl(origin.AbsoluteUri, "Lhcc");
    var endpoint = Environment.GetEnvironmentVariable("HOMELAB_OTEL_ENDPOINT");
    if (!string.IsNullOrWhiteSpace(endpoint))
      workspace.WithEnvironment("OTEL_EXPORTER_OTLP_ENDPOINT", endpoint)
        .WithEnvironment("OTEL_EXPORTER_OTLP_PROTOCOL", "http/protobuf")
        .WithEnvironment("OTEL_EXPORTER_OTLP_HEADERS", "")
        .WithEnvironment("OTEL_RESOURCE_ATTRIBUTES", $"host.name={Environment.GetEnvironmentVariable("HOMELAB_NODE") ?? "bastion"},node={Environment.GetEnvironmentVariable("HOMELAB_NODE") ?? "bastion"}");
  }
}
