using JuanGCarmona.Lhcc.Modules.Workspace;

namespace JuanGCarmona.Lhcc.AppHost;

internal static class WorkspaceComposition
{
  internal static void Add(IDistributedApplicationBuilder builder, string configurationFile)
  {
    WorkspaceModule.ValidateConfiguration(builder.Configuration);
    var origin = new Uri(builder.Configuration["Lhcc:Origin"]!);
    builder.AddProject<Projects.Lhcc_Web>("workspace", launchProfileName: null)
        .WithEnvironment("LHCC_CONFIG_FILE", configurationFile)
        .WithUrl(origin.AbsoluteUri, "Lhcc");
  }
}
