using Aspire.Hosting;
using Aspire.Hosting.ApplicationModel;
using JuanGCarmona.Lhcc.AppHost;
using Microsoft.Extensions.Configuration;

namespace Lhcc.Web.Tests;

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
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Lhcc:Identity:External:Issuer"] = "https://other.invalid" });
    Assert.Throws<InvalidOperationException>(() => WorkspaceComposition.Add(builder, "/unused/private/development.json"));
    Assert.Empty(builder.Resources);
  }

  private static IDistributedApplicationBuilder Builder(string mode)
  {
    var builder = DistributedApplication.CreateBuilder(new DistributedApplicationOptions
    { Args = [], DisableDashboard = true, AssemblyName = typeof(JuanGCarmona.Lhcc.AppHost.Program).Assembly.GetName().Name });
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
    {
      ["Lhcc:Origin"] = "https://workspace.invalid",
      ["Lhcc:Identity:Mode"] = mode,
      ["Lhcc:Identity:SessionDirectory"] = "/private/owner-sessions",
      ["Lhcc:Identity:SessionKeyDirectory"] = "/private/owner-session-keys",
      ["Lhcc:Identity:" + mode + ":Issuer"] = "https://identity.invalid/realms/dev",
      ["Lhcc:Identity:" + mode + ":ClientId"] = "lhcc-development",
      ["Lhcc:Identity:" + mode + ":ClientSecret"] = "isolated-client-value",
      ["Lhcc:Identity:" + mode + ":OwnerSubject"] = "owner-subject",
      ["Lhcc:Repositories:0"] = "example/repository",
    });
    return builder;
  }
}
