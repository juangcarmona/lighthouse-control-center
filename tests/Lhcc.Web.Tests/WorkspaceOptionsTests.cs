using System.Text.Json;
using Microsoft.Extensions.Configuration;
using JuanGCarmona.Lhcc.Modules.Workspace;

namespace Lhcc.Web.Tests;

public sealed class WorkspaceOptionsTests
{
  [Theory]
  [InlineData("Development")]
  [InlineData("External")]
  public void ExactSelectedProfilesWorkWithoutProvisioningAnotherProvider(string mode)
  {
    var options = WorkspaceOptions.Load(Configuration(Values(mode)));
    Assert.Equal(mode, options.IdentityMode);
    Assert.Equal("owner-subject", options.Identity.OwnerSubject);
    Assert.Equal("owner/repository", Assert.Single(options.Repositories));
    Assert.Null(options.GitHubClientId);
    Assert.Empty(options.Runtime.Registrations);
    Assert.Empty(options.Runtime.Checkouts);
    Assert.Null(options.ControlJournalDirectory);
    Assert.Null(options.ControlJournalKeyDirectory);
  }

  [Theory]
  [InlineData("Development", true)]
  [InlineData("External", false)]
  public void DevelopmentUsesVerifiedPasswordWhileExternalStillRequiresMfa(string mode, bool passwordAccepted)
  {
    var options = WorkspaceOptions.Load(Configuration(Values(mode)));
    var now = new TestClock().GetUtcNow();
    Assert.Equal(passwordAccepted, IdentityAdmission(OwnerAdmissionTests.Principal(assurance: "1")));
    Assert.False(IdentityAdmission(OwnerAdmissionTests.Principal(assurance: "0")));
    Assert.False(IdentityAdmission(OwnerAdmissionTests.Principal(subject: "another-owner", assurance: "1")));
    Assert.False(IdentityAdmission(OwnerAdmissionTests.Principal(assurance: "1", authenticationTime: now.AddMinutes(-6).ToUnixTimeSeconds().ToString(System.Globalization.CultureInfo.InvariantCulture))));
    bool IdentityAdmission(System.Security.Claims.ClaimsPrincipal principal) =>
        JuanGCarmona.Lhcc.Modules.Workspace.Identity.OwnerAdmission.Validate(principal, options.Identity, now, true) is not null;
  }

  [Fact]
  public void MissingMixedAndUnsafeConfigurationHasNoFallback()
  {
    foreach (var key in new[] { "Lhcc:Identity:Mode", "Lhcc:Origin", "Lhcc:Identity:Development:OwnerSubject", "Lhcc:Identity:Development:Issuer", "Lhcc:Identity:Development:ClientId", "Lhcc:Identity:Development:ClientSecret", "Lhcc:Repositories:0" })
    {
      var values = Values(); values.Remove(key);
      Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    }
    foreach (var address in new[] { "http://workspace.invalid", "https://user:password@workspace.invalid", "https://workspace.invalid/path", "https://workspace.invalid/?query=value" })
    {
      var values = Values(); values["Lhcc:Origin"] = address;
      Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    }
    var mixed = Values(); mixed["Lhcc:Identity:External:ClientSecret"] = "other-environment-test-value";
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(mixed)));
    var partial = Values(); partial["Lhcc:GitHub:ClientId"] = "user-app";
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(partial)));
  }

  [Fact]
  public void OptionalDefaultBranchesAreBoundedMetadataForConfiguredRepositoriesOnly()
  {
    var values = Values();
    values["Lhcc:RepositoryBranches:owner/repository"] = "main";
    var configured = WorkspaceOptions.Load(Configuration(values));
    Assert.Equal("main", configured.RepositoryBranches["owner/repository"]);
    Assert.Null(configured.GitHubClientId);
    values["Lhcc:RepositoryBranches:private/other"] = "main";
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    values.Remove("Lhcc:RepositoryBranches:private/other");
    values["Lhcc:RepositoryBranches:owner/repository"] = new string('x', 256);
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
  }

  [Fact]
  public void TelemetryDashboardLinkRequiresHttpsOrLoopbackHttp()
  {
    var values = Values();
    values["Lhcc:Telemetry:DashboardUrl"] = "https://grafana.example";
    Assert.Equal("https://grafana.example", WorkspaceOptions.Load(Configuration(values)).TelemetryDashboardUrl);
    values["Lhcc:Telemetry:DashboardUrl"] = "http://127.0.0.1:3000";
    Assert.Equal("http://127.0.0.1:3000", WorkspaceOptions.Load(Configuration(values)).TelemetryDashboardUrl);
    foreach (var address in new[] { "http://grafana.example", "https://user:password@grafana.example", "https://grafana.example/?token=secret", "https://grafana.example/#section" })
    {
      values["Lhcc:Telemetry:DashboardUrl"] = address;
      Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    }
  }

  [Fact]
  public void ConfiguredOwnerAndJournalCustodyDirectoriesArePairwiseSeparate()
  {
    var values = Values();
    values["Lhcc:Controls:JournalDirectory"] = "/private/control-journal";
    values["Lhcc:Controls:KeyDirectory"] = "/private/control-journal-keys";
    Assert.NotNull(WorkspaceOptions.Load(Configuration(values)));

    values["Lhcc:Controls:KeyDirectory"] = "/private/owner-session-keys";
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    values["Lhcc:Controls:KeyDirectory"] = "/private/control-journal-keys";
    values["Lhcc:Controls:JournalDirectory"] = "/private/owner-sessions/nested";
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    values["Lhcc:Controls:JournalDirectory"] = "/private/control-journal";
    values.Remove("Lhcc:Controls:KeyDirectory");
    Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
  }

  [Fact]
  public void ConfigurationErrorsAndDefaultSerializationContainNoCredential()
  {
    var values = Values();
    values["Lhcc:GitHub:ClientId"] = "user-app";
    values["Lhcc:GitHub:ClientSecret"] = "source-client-test-value";
    var options = WorkspaceOptions.Load(Configuration(values));
    Assert.DoesNotContain("identity-client-test-value", JsonSerializer.Serialize(options));
    Assert.DoesNotContain("source-client-test-value", JsonSerializer.Serialize(options));
    Assert.DoesNotContain("identity-client-test-value", options.Identity.ToString());
    Assert.DoesNotContain("source-client-test-value", options.ToString());
    values["Lhcc:Origin"] = "http://source-client-test-value.invalid";
    var error = Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    Assert.DoesNotContain("source-client-test-value", error.Message);
  }

  private static IConfiguration Configuration(Dictionary<string, string?> values) => new ConfigurationBuilder().AddInMemoryCollection(values).Build();

  [Fact]
  public void OptionalRuntimeSourcesHaveExplicitTrustAndNeverSerializeTheirPrivateDirectories()
  {
    var values = Values();
    values["Lhcc:Runtime:Registrations:0:Alias"] = "runner-1";
    values["Lhcc:Runtime:Registrations:0:Directory"] = "/private/registration";
    values["Lhcc:Runtime:Checkouts:0:Repository"] = "owner/repository";
    values["Lhcc:Runtime:Checkouts:0:Directory"] = "/private/checkout";
    values["Lhcc:Runtime:TrustedGroupIds:0"] = "1000";
    values["Lhcc:GitHub:AppId"] = "123";
    var configured = WorkspaceOptions.Load(Configuration(values));
    Assert.Equal(123, configured.GitHubAppId);
    Assert.Equal(1000u, Assert.Single(configured.Runtime.TrustedGroupIds));
    Assert.Equal("runner-1", Assert.Single(configured.Runtime.Registrations).Alias);
    Assert.DoesNotContain("/private", JsonSerializer.Serialize(configured), StringComparison.Ordinal);
    Assert.DoesNotContain("/private", configured.Runtime.ToString(), StringComparison.Ordinal);
    foreach (var invalid in new[] { "../outside", "/private/../outside", "/private/\0value", "/" + new string('é', 2048) })
    {
      values["Lhcc:Runtime:Registrations:0:Directory"] = invalid;
      Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    }
  }

  [Theory]
  [InlineData("Lhcc:Runtime:Registrations:0:Alias", "bad/alias")]
  [InlineData("Lhcc:Runtime:Registrations:0:Alias", "bad\n")]
  [InlineData("Lhcc:Repositories:0", "owner/repository\n")]
  [InlineData("Lhcc:Runtime:Checkouts:0:Repository", "other/repository")]
  [InlineData("Lhcc:Runtime:TrustedGroupIds:0", "-1")]
  [InlineData("Lhcc:GitHub:AppId", "0")]
  [InlineData("Lhcc:GitHub:AppId", "9007199254740992")]
  public void InvalidRuntimeConfigurationIsRejectedWithoutLeakingItsValue(string key, string value)
  {
    var values = Values(); values[key] = value;
    var error = Assert.Throws<InvalidOperationException>(() => WorkspaceOptions.Load(Configuration(values)));
    Assert.DoesNotContain(value, error.Message, StringComparison.Ordinal);
  }

  internal static Dictionary<string, string?> Values(string mode = "Development") => new()
  {
    ["Lhcc:Identity:Mode"] = mode,
    ["Lhcc:Identity:SessionDirectory"] = "/private/owner-sessions",
    ["Lhcc:Identity:SessionKeyDirectory"] = "/private/owner-session-keys",
    ["Lhcc:Origin"] = "https://workspace.invalid:5443",
    [$"Lhcc:Identity:{mode}:Issuer"] = "https://identity.invalid/realms/dev",
    [$"Lhcc:Identity:{mode}:ClientId"] = "lhcc-development",
    [$"Lhcc:Identity:{mode}:ClientSecret"] = "identity-client-test-value",
    [$"Lhcc:Identity:{mode}:OwnerSubject"] = "owner-subject",
    ["Lhcc:Repositories:0"] = "owner/repository",
  };
}
