using Aspire.Hosting;
using Aspire.Hosting.ApplicationModel;
using JuanGCarmona.SoFa.AppHost;
using Microsoft.Extensions.Configuration;

namespace SoFa.Web.Tests;

public sealed class WorkspaceCompositionTests
{
  [Fact]
  public void ExternalProfileComposesOnlyTheWorkspace()
  {
    var builder = Builder("External");
    WorkspaceComposition.Add(builder, Path.Combine(Path.GetTempPath(), "unprovisioned-identity", "external.json"));
    var resource = Assert.Single(builder.Resources.OfType<ProjectResource>());
    Assert.Equal("workspace", resource.Name);
    Assert.Equal(2, builder.Resources.Count);
    Assert.Equal(resource, Assert.Single(builder.Resources.OfType<IResourceWithParent>()).Parent);
    Assert.Empty(builder.Resources.OfType<ContainerResource>());
  }

  [Fact]
  public void MixedProfilesFailBeforeAnyResourceIsComposed()
  {
    var builder = Builder("Development");
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["SoFa:Identity:External:Issuer"] = "https://other.invalid" });
    Assert.Throws<InvalidOperationException>(() => WorkspaceComposition.Add(builder, "/unused/private/development.json"));
    Assert.Empty(builder.Resources);
  }

  private static IDistributedApplicationBuilder Builder(string mode)
  {
    var builder = DistributedApplication.CreateBuilder(new DistributedApplicationOptions
    { Args = [], DisableDashboard = true, AssemblyName = typeof(JuanGCarmona.SoFa.AppHost.Program).Assembly.GetName().Name });
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
    {
      ["SoFa:Origin"] = "https://workspace.invalid",
      ["SoFa:Identity:Mode"] = mode,
      ["SoFa:Identity:SessionDirectory"] = "/private/owner-sessions",
      ["SoFa:Identity:SessionKeyDirectory"] = "/private/owner-session-keys",
      ["SoFa:Identity:" + mode + ":Issuer"] = "https://identity.invalid/realms/dev",
      ["SoFa:Identity:" + mode + ":ClientId"] = "sofa-development",
      ["SoFa:Identity:" + mode + ":ClientSecret"] = "isolated-client-value",
      ["SoFa:Identity:" + mode + ":OwnerSubject"] = "owner-subject",
      ["SoFa:Repositories:0"] = "example/repository",
    });
    return builder;
  }
}
