using System.Security.Claims;
using System.Text;
using JuanGCarmona.SoFa.Modules.Workspace;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;

namespace SoFa.Web.Tests;

public sealed class IdeaOperatorBoundaryTests
{
  private static readonly Uri Issuer = new("https://identity.invalid/realms/dev");

  [Theory]
  [InlineData("operator-a")]
  [InlineData("operator-b")]
  public async Task ExplicitProjectReadersCannotEnterIdeaRoutes(string subject)
  {
    using var fixture = new Fixture(ExplicitProfile());
    var session = await fixture.Session(subject);

    foreach (var path in new[]
    {
      "/api/ideas", "/api/ideas/", "/api/ideas/123", "/API/IDEAS",
      "/workspace/ideas", "/workspace/ideas/", "/workspace/ideas/123", "/WORKSPACE/IDEAS",
    })
      foreach (var method in new[] { "GET", "POST", "PUT", "PATCH", "DELETE" })
      {
        using var scope = fixture.Services.CreateScope();
        var context = Fixture.Context(scope.ServiceProvider, session, path, method);
        await OwnerIdentity.Gate(context, fixture.Sentinel);
        Assert.Equal(404, context.Response.StatusCode);
        Assert.Empty(Fixture.Body(context));
        Assert.Equal(0, fixture.ProviderResolutions);
        Assert.Equal(0, fixture.HandlerCalls);
      }
  }

  [Theory]
  [InlineData("/api/ideasExtra")]
  [InlineData("/workspace/ideasExtra")]
  [InlineData("/api/ideas-neighbor")]
  [InlineData("/workspace/ideas-neighbor")]
  [InlineData("/api/issues/example/repository/7")]
  public async Task AdjacentAndProjectScopedRoutesContinueThroughTheGate(string path)
  {
    using var fixture = new Fixture(ExplicitProfile());
    var session = await fixture.Session("operator-a");
    using var scope = fixture.Services.CreateScope();
    var context = Fixture.Context(scope.ServiceProvider, session, path, "GET");
    context.Request.RouteValues["owner"] = "example";
    context.Request.RouteValues["repository"] = "alpha";

    await OwnerIdentity.Gate(context, fixture.Sentinel);

    Assert.Equal(200, context.Response.StatusCode);
    Assert.Equal("synthetic ideas handler reached", Encoding.UTF8.GetString(Fixture.Body(context)));
    Assert.Equal(1, fixture.ProviderResolutions);
    Assert.Equal(1, fixture.HandlerCalls);
  }

  [Fact]
  public async Task LegacyOwnerModeKeepsItsExistingIdeaRouteBehavior()
  {
    using var fixture = new Fixture(OwnerProfile());
    var session = await fixture.Session("owner-subject");
    using var scope = fixture.Services.CreateScope();
    var context = Fixture.Context(scope.ServiceProvider, session, "/api/ideas", "GET");

    await OwnerIdentity.Gate(context, fixture.Sentinel);

    Assert.Equal(200, context.Response.StatusCode);
    Assert.Equal("synthetic ideas handler reached", Encoding.UTF8.GetString(Fixture.Body(context)));
    Assert.Equal(1, fixture.ProviderResolutions);
    Assert.Equal(1, fixture.HandlerCalls);
  }

  private static IdentityProfile OwnerProfile() => new()
  {
    Issuer = Issuer,
    ClientId = "sofa-development",
    ClientSecret = "isolated-test-client-value",
    OwnerSubject = "owner-subject",
    RequiredAssurance = "1",
  };

  private static IdentityProfile ExplicitProfile()
  {
    var values = new Dictionary<string, string?>
    {
      ["Access:Projects:0:Id"] = "alpha",
      ["Access:Projects:0:Repository"] = "example/alpha",
      ["Access:Operators:0:Issuer"] = Issuer.AbsoluteUri,
      ["Access:Operators:0:Subject"] = "operator-a",
      ["Access:Operators:0:Grants:0:Project"] = "alpha",
      ["Access:Operators:0:Grants:0:Permission"] = "read",
      ["Access:Operators:1:Issuer"] = Issuer.AbsoluteUri,
      ["Access:Operators:1:Subject"] = "operator-b",
      ["Access:Operators:1:Grants:0:Project"] = "alpha",
      ["Access:Operators:1:Grants:0:Permission"] = "read",
    };
    var configuration = new ConfigurationBuilder().AddInMemoryCollection(values).Build();
    return new IdentityProfile
    {
      Issuer = Issuer,
      ClientId = "sofa-development",
      ClientSecret = "isolated-test-client-value",
      OwnerSubject = "owner-subject",
      RequiredAssurance = "1",
      Access = OperatorAccess.Load(configuration.GetSection("Access"), Issuer, ["example/alpha"]),
    };
  }

  private sealed class Fixture : IDisposable
  {
    private readonly TestClock clock = new(DateTimeOffset.FromUnixTimeSeconds(DateTimeOffset.UtcNow.ToUnixTimeSeconds()));
    private readonly OwnerSessions sessions;
    private readonly OpenIdConnectOptions oidc = new()
    {
      ConfigurationManager = new StaticConfigurationManager<OpenIdConnectConfiguration>(
          new OpenIdConnectConfiguration { Issuer = Issuer.AbsoluteUri }),
    };
    internal int ProviderResolutions;
    internal int HandlerCalls;
    internal ServiceProvider Services { get; }

    internal Fixture(IdentityProfile profile)
    {
      sessions = new OwnerSessions(profile, clock);
      var workspace = new WorkspaceOptions
      {
        Origin = new Uri("https://workspace.invalid"),
        IdentityMode = "Development",
        Identity = profile,
        Repositories = ["example/alpha"],
      };
      Services = new ServiceCollection()
          .AddSingleton(sessions)
          .AddSingleton(workspace)
          .AddScoped(_ =>
          {
            Interlocked.Increment(ref ProviderResolutions);
            return new ProviderSessions(sessions, profile, new FixedOptions(oidc), clock);
          })
          .BuildServiceProvider(validateScopes: true);
    }

    internal async Task<OwnerSession> Session(string subject)
    {
      var principal = OwnerAdmissionTests.Principal(subject: subject,
          authenticationTime: clock.GetUtcNow().ToUnixTimeSeconds().ToString(System.Globalization.CultureInfo.InvariantCulture));
      var ticket = new AuthenticationTicket(principal, "owner");
      return sessions.Get(await sessions.StoreAsync(ticket))!;
    }

    internal static DefaultHttpContext Context(IServiceProvider services, OwnerSession session, string path, string method)
    {
      var context = new DefaultHttpContext
      {
        RequestServices = services,
        User = session.Ticket.Principal,
      };
      context.Request.Path = path;
      context.Request.Method = method;
      context.SetEndpoint(new Endpoint(_ => Task.CompletedTask, new EndpointMetadataCollection(), "synthetic ideas endpoint"));
      context.Response.Body = new MemoryStream();
      return context;
    }

    internal Task Sentinel(HttpContext context)
    {
      Interlocked.Increment(ref HandlerCalls);
      context.Response.StatusCode = 200;
      return context.Response.WriteAsync("synthetic ideas handler reached");
    }

    internal static byte[] Body(HttpContext context) => ((MemoryStream)context.Response.Body).ToArray();

    public void Dispose()
    {
      Services.Dispose();
      sessions.Dispose();
    }
  }

  private sealed class FixedOptions(OpenIdConnectOptions value) : IOptionsMonitor<OpenIdConnectOptions>
  {
    public OpenIdConnectOptions CurrentValue => value;
    public OpenIdConnectOptions Get(string? name) => value;
    public IDisposable? OnChange(Action<OpenIdConnectOptions, string?> listener) => null;
  }
}
