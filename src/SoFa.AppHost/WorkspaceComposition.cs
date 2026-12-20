using JuanGCarmona.SoFa.Modules.Workspace;

namespace JuanGCarmona.SoFa.AppHost;

internal static class WorkspaceComposition
{
  internal static void Add(IDistributedApplicationBuilder builder, string configurationFile)
  {
    WorkspaceModule.ValidateConfiguration(builder.Configuration);
    var origin = new Uri(builder.Configuration["SoFa:Origin"]!);
    builder.AddProject<Projects.SoFa_Web>("workspace", launchProfileName: null)
        .WithEnvironment("SOFA_CONFIG_FILE", configurationFile)
        .WithUrl(origin.AbsoluteUri, "SoFa");
  }
}
