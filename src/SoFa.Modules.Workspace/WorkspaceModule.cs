using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using JuanGCarmona.SoFa.Modules.Workspace.Identity;
using JuanGCarmona.SoFa.Modules.Workspace.Source;
using JuanGCarmona.SoFa.Modules.Workspace.Runtime;

namespace JuanGCarmona.SoFa.Modules.Workspace;

public static class WorkspaceModule
{
  public static void ValidateConfiguration(Microsoft.Extensions.Configuration.IConfiguration configuration) => _ = WorkspaceOptions.Load(configuration);

  public static IServiceCollection AddWorkspace(this IServiceCollection services)
  {
    OwnerIdentity.Add(services);
    services.AddSingleton(_ => new GitHubTransport());
    services.AddSingleton<GitHubAuthorization>();
    services.AddSingleton<RepositoryAccess>();
    services.AddSingleton<GetObservationsHandler>();
    services.AddSingleton<GetRunOutputTokensHandler>();
    services.AddSingleton<GetCoverageEvidenceHandler>();
    services.AddSingleton<GetAccountStatusHandler>();
    services.AddSingleton<GetIssueContextHandler>();
    services.AddSingleton<GetIssueEvidenceHandler>();
    services.AddSingleton<GetFactoryPageHandler>();
    services.AddSingleton<GetActionsUsageHandler>();
    services.AddSingleton<GetRepositoryConfigurationHandler>();
    services.AddSingleton<GetPracticeAssessmentHandler>();
    services.AddSingleton<GetPracticeHistoryHandler>();
    services.AddSingleton<GetDeliveryHistoryHandler>();
    services.AddSingleton<RuntimeReadSlots>();
    services.AddSingleton<GetHostInventoryHandler>();
    services.AddSingleton<GetRepositoryRunnersHandler>();

    services.AddSingleton<SourceControlBridge>();
    services.AddSingleton<GetIssueControlsHandler>();
    services.AddSingleton<SourceControlAccess>();
    services.AddSingleton<IssueControlCommands>();
    services.AddSingleton<IdeaCommands>();
    services.AddSingleton(provider =>
    {
      var options = provider.GetRequiredService<WorkspaceOptions>();
      return new ControlJournal(options.ControlJournalDirectory, options.ControlJournalKeyDirectory);
    });
    return services;
  }

  public static WebApplication UseWorkspace(this WebApplication app)
  {
    var settings = app.Services.GetRequiredService<WorkspaceOptions>();
    // Chromium applies form-action to redirects after a same-origin form POST too.
    var authenticationDestinations = settings.Identity.Issuer.GetLeftPart(UriPartial.Authority)
        + (string.IsNullOrEmpty(settings.GitHubClientId) ? "" : " https://github.com");
    app.Use(async (context, next) =>
    {
      var originalCancellation = context.RequestAborted;
      using var budget = CancellationTokenSource.CreateLinkedTokenSource(originalCancellation);
      budget.CancelAfter(TimeSpan.FromSeconds(35));
      context.RequestAborted = budget.Token;
      context.Response.Headers.CacheControl = "no-store";
      context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self'; manifest-src 'self'; form-action 'self' "
              + authenticationDestinations + "; base-uri 'none'; frame-ancestors 'none'";
      context.Response.Headers["X-Content-Type-Options"] = "nosniff";
      context.Response.Headers["Referrer-Policy"] = "no-referrer";
      if (!context.Request.IsHttps || !string.Equals(context.Request.Host.Value, settings.Origin.Authority, StringComparison.OrdinalIgnoreCase))
      { context.Response.StatusCode = 400; return; }
      var documentNavigation = HttpMethods.IsGet(context.Request.Method)
          && context.Request.Headers["Sec-Fetch-Mode"] == "navigate"
          && context.Request.Headers["Sec-Fetch-Dest"] == "document";
      if (context.Request.Headers["Sec-Fetch-Site"] == "cross-site" && !documentNavigation
              && context.Request.Path != "/signin-oidc" && context.Request.Path != "/connections/github/callback")
      { context.Response.StatusCode = 403; return; }
      try { await next(context).ConfigureAwait(false); }
      catch (OperationCanceledException) when (originalCancellation.IsCancellationRequested) { }
      catch (Exception) when (!context.Response.HasStarted)
      {
        context.Response.Clear();
        context.Response.StatusCode = 503;
        context.Response.Headers.CacheControl = "no-store";
        await context.Response.WriteAsync("The workspace is temporarily unavailable.").ConfigureAwait(false);
      }
      finally { context.RequestAborted = originalCancellation; }
    });
    app.UseRouting();
    app.UseAuthentication();
    app.Use(OwnerIdentity.Gate);
    app.UseAuthorization();
    app.MapGet("/", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, ProviderSessions provider) =>
    {
      if (context.User.Identity?.IsAuthenticated == true && sessions.Get(context.User) is { } current
          && await provider.EnsureCurrentAsync(current, context.RequestAborted).ConfigureAwait(false) == ProviderAuthority.Current)
      { context.Response.Redirect(ReturnPath(context.Request.Query["returnUrl"].ToString(), settings.Origin)); return Results.Empty; }
      var token = antiforgery.GetAndStoreTokens(context).RequestToken!;
      var localSignOut = sessions.GetAuthenticatedRequest(context) is not null
          ? Form("/auth/logout", token, "Sign out locally") : "";
      return Html("Lighthouse Control Center", "<p>Sign in with your configured identity provider to open the private workspace.</p>"
              + (context.Request.Query["access"] == "denied" ? "<p role=\"alert\">Sign-in was not accepted. Use the configured owner account and complete the required sign-in.</p>" : "")
              + Form("/auth/login", token, "Sign in", ReturnPath(context.Request.Query["returnUrl"].ToString(), settings.Origin))
              + localSignOut);
    }).AllowAnonymous();
    app.MapGet("/health/live", () => Results.Text("live")).AllowAnonymous();
    foreach (var asset in new[] { (Path: "/favicon.ico", File: "favicon.ico", Type: "image/x-icon"),
        (Path: "/apple-touch-icon.png", File: "apple-touch-icon.png", Type: "image/png"),
        (Path: "/icon-192.png", File: "icon-192.png", Type: "image/png"),
        (Path: "/icon-512.png", File: "icon-512.png", Type: "image/png"),
        (Path: "/site.webmanifest", File: "site.webmanifest", Type: "application/manifest+json") })
      app.MapGet(asset.Path, async (CancellationToken cancellationToken) => Results.File(
          await File.ReadAllBytesAsync(Path.Combine(AppContext.BaseDirectory, "workspace-assets", asset.File), cancellationToken).ConfigureAwait(false), asset.Type)).AllowAnonymous();
    foreach (var asset in new[] { (Path: "/workspace-ui.js", File: "workspace-ui.js", Type: "text/javascript"),
        (Path: "/read-projection-cache.js", File: "read-projection-cache.js", Type: "text/javascript"),
        (Path: "/lighthouse.svg", File: "lighthouse.svg", Type: "image/svg+xml") })
      app.MapGet(asset.Path, async (CancellationToken cancellationToken) => Results.Content(
          await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "workspace-assets", asset.File), cancellationToken).ConfigureAwait(false), asset.Type)).AllowAnonymous();
    app.MapPost("/auth/login", async (HttpContext context, IAntiforgery antiforgery) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var form = await context.Request.ReadFormAsync(context.RequestAborted).ConfigureAwait(false);
      if (form["returnUrl"].Count > 1) { context.Response.StatusCode = 400; return; }
      await context.ChallengeAsync(IdentitySchemes.Oidc, new AuthenticationProperties
      { RedirectUri = ReturnPath(form["returnUrl"].ToString(), settings.Origin) }).ConfigureAwait(false);
    }).AllowAnonymous();
    app.MapPost("/auth/logout", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var record = sessions.GetAuthenticatedRequest(context);
      if (record is not null) sessions.Remove(record);
      await context.SignOutAsync(IdentitySchemes.Cookie).ConfigureAwait(false);
      context.Response.Redirect("/");
    }).WithMetadata(new OwnerIdentity.LocalSignOut());
    app.MapGet("/workspace", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, GitHubAuthorization github, TimeProvider clock) =>
    {
      var record = sessions.Get(context.User)!;
      sessions.TouchUserActivity(record.Id);
      var token = antiforgery.GetAndStoreTokens(context).RequestToken!;
      var connection = await github.CurrentAsync(record, context.RequestAborted).ConfigureAwait(false);
      var feedback = context.Request.Query["connection"].ToString() switch
      {
        "connected" => "GitHub account connected. Current repository authority is shown below.",
        "refreshed" => "GitHub credentials refreshed. Repository permissions are checked again below.",
        "refreshunavailable" => "GitHub credentials could not be refreshed. Retry or reconnect your account.",
        "confirmationrequired" => "Review the verified replacement account and confirm it explicitly below.",
        "rejected" => "The connection request was not accepted. Start a new connection if needed.",
        "unavailable" => "GitHub authorization could not be verified. Try connecting again.",
        _ => "",
      };
      string account;
      bool canDisconnect;
      lock (record.Sync)
      {
        canDisconnect = record.GitHub.Current is not null;
        account = connection is not null ? "<p id=\"github-account\">GitHub acting account: <a href=\"https://github.com/"
                + Encode(Uri.EscapeDataString(connection.Login)) + "\" rel=\"noreferrer noopener\">" + Encode(connection.Login) + "</a>.</p>"
                + "<details><summary>Technical identity details</summary><p>GitHub user ID "
                + connection.UserId.ToString(System.Globalization.CultureInfo.InvariantCulture) + ". Verified at "
                + Encode(connection.VerifiedAt.ToString("o", System.Globalization.CultureInfo.InvariantCulture)) + ". Identity provider: "
                + Encode(settings.Identity.Issuer.AbsoluteUri) + ".</p></details>"
                : "<p id=\"github-account\">" + (record.GitHub.Current is null ? "GitHub is not connected." : "GitHub account verification is unavailable. Source operations are blocked.") + "</p>";
        if (record.GitHub.Replacement is { } candidate && clock.GetUtcNow() < record.GitHub.ReplacementDeadline)
          account += "<p>Confirm replacing the acting account with " + Encode(candidate.Login) + ".</p>"
                  + "<details><summary>Replacement identity details</summary><p>GitHub user ID "
                  + candidate.UserId.ToString(System.Globalization.CultureInfo.InvariantCulture) + ".</p></details>"
                  + Form("/connections/github/confirm", token, "Confirm account replacement");
      }
      return Html("Workspace", (settings.Identity.Access is null
          ? "<p>Owner identity verified. GitHub account connection is separate.</p>"
          : "<p>Operator identity verified. Only explicitly assigned projects are visible. GitHub account connection is separate. Multiuser source actions and provider operations are unsupported.</p>")
          + (feedback.Length == 0 ? "" : "<p role=\"status\">" + feedback + "</p>")
              + account
              + "<p id=\"account-status\" role=\"status\" aria-live=\"polite\">Checking current repository authority…</p><ul id=\"repository-authority\" aria-label=\"Configured repository permissions\"></ul>"
              + (string.IsNullOrEmpty(settings.GitHubClientId) ? "<h2>GitHub setup required</h2><p>Register the development GitHub App, then connect your GitHub account to load repository operations.</p>"
                  : Form("/connections/github/start", token, "Connect GitHub account"))
              + "<div id=\"github-disconnect\"" + (canDisconnect ? "" : " hidden") + ">"
              + Form("/connections/github/refresh", token, "Refresh GitHub permissions")
              + Form("/connections/github/disconnect", token, "Disconnect GitHub") + "</div>"
              + "<p><a href=\"/workspace/operations\">Open fleet operations</a></p>"
              + (settings.Identity.Access is null
                ? "<p>Disconnect removes the locally stored GitHub grant for this owner across active sessions. To revoke the provider-side grant too, use <a href=\"https://github.com/settings/apps/authorizations\" rel=\"noreferrer\">GitHub authorized Apps</a>.</p>"
                : "<p>Disconnect removes this session's GitHub connection only. Sign out, expiry and application restart require fresh sign-in and GitHub linking. Other operators and sessions keep their own connections.</p>")
              + "<p>Owner sessions expire after two hours without user activity or twelve hours after authentication. Identity-provider authority is checked online at least every five minutes; a failed due check blocks access.</p>"
              + (settings.Identity.Access is null ? "<p>Sign out ends this browser's owner session. The separately authorized GitHub connection remains available for a later owner session and is checked with GitHub before use.</p>" : "")
              + Form("/auth/logout", token, "Sign out"), account: true);
    });
    app.MapPost("/connections/github/start", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, GitHubAuthorization github) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var record = sessions.Get(context.User)!;
      var redirect = github.Begin(record);
      if (redirect is null) { context.Response.StatusCode = 503; return; }
      sessions.TouchUserActivity(record.Id);
      context.Response.Redirect(redirect);
    });
    app.MapGet("/connections/github/callback", async (HttpContext context, OwnerSessions sessions, GitHubAuthorization github) =>
    {
      var query = context.Request.Query;
      if (query["state"].Count != 1 || query["code"].Count > 1 || query["error"].Count > 1)
      { context.Response.StatusCode = 400; return; }
      var record = sessions.Get(context.User)!;
      var outcome = await github.CompleteAsync(record, query["state"].ToString(),
              query["error"].Count == 0 ? query["code"].ToString() : null, context.RequestAborted).ConfigureAwait(false);
      if (outcome == ConnectionOutcome.Connected) await sessions.RotateCookieAsync(context, record).ConfigureAwait(false);
      context.Response.Redirect("/workspace?connection=" + outcome.ToString().ToLowerInvariant());
    });
    app.MapPost("/connections/github/confirm", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, GitHubAuthorization github) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var record = sessions.Get(context.User)!;
      if (!github.Confirm(record)) { context.Response.StatusCode = 409; return; }
      await sessions.RotateCookieAsync(context, record).ConfigureAwait(false);
      sessions.TouchUserActivity(record.Id);
      context.Response.Redirect("/workspace");
    });
    app.MapPost("/connections/github/refresh", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, GitHubAuthorization github) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var record = sessions.Get(context.User)!;
      var connection = await github.RefreshAsync(record, context.RequestAborted).ConfigureAwait(false);
      sessions.TouchUserActivity(record.Id);
      context.Response.Redirect("/workspace?connection=" + (connection is null ? "refreshunavailable" : "refreshed"));
    });
    app.MapPost("/connections/github/disconnect", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return;
      var record = sessions.GetAuthenticatedRequest(context);
      if (record is null) { await OwnerIdentity.AccessFailure(context, 401).ConfigureAwait(false); return; }
      GitHubAuthorization.Disconnect(record);
      await sessions.RotateCookieAsync(context, record).ConfigureAwait(false);
      sessions.TouchUserActivity(record.Id);
      context.Response.Redirect("/workspace");
    }).WithMetadata(new OwnerIdentity.LocalSignOut());
    app.MapGet("/api/session", (HttpContext context, OwnerSessions sessions) =>
    {
      var record = sessions.Get(context.User)!;
      return Results.Json(new
      {
        authenticated = true,
        displayName = context.User.FindFirst("preferred_username")?.Value ?? context.User.Identity?.Name ?? "Signed in",
        idleDeadline = record.IdleDeadline,
        absoluteDeadline = record.AbsoluteDeadline,
        providerValidatedAt = record.ProviderValidatedAt,
        dataScope = record.GitHub.Current?.DataScope
      });
    });
    app.MapGet("/api/observations", async (HttpContext context, OwnerSessions sessions, GetObservationsHandler observations) =>
    {
      var record = sessions.Get(context.User)!;
      var snapshot = await observations.Handle(new GetObservations(record), context.RequestAborted).ConfigureAwait(false);
      if (snapshot is not null) return Results.Json(snapshot);
      lock (record.Sync)
        return Results.Json(new
        {
          state = string.IsNullOrEmpty(settings.GitHubClientId) ? "unconfigured"
            : record.GitHub.Current is null ? "unlinked" : "unavailable"
        }, statusCode: 409);
    });
    app.MapGet("/api/health/coverage/{owner}/{repository}", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetCoverageEvidenceHandler coverage) =>
    {
      var record = sessions.Get(context.User)!;
      var result = await coverage.Handle(new(record, owner + "/" + repository), context.RequestAborted).ConfigureAwait(false);
      if (!ReferenceEquals(sessions.Get(record.Id), record)) return Results.StatusCode(401);
      return Results.Json(result, statusCode: result.Availability switch { "denied" => 403, "disconnected" => 409, _ => 200 });
    });
    app.MapGet("/api/connections/github", async (HttpContext context, OwnerSessions sessions, GetAccountStatusHandler status) =>
        Results.Json(await status.Handle(new GetAccountStatus(sessions.Get(context.User)!), context.RequestAborted).ConfigureAwait(false)));
    app.MapGet("/api/factory/{owner}/{repository}", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetFactoryPageHandler factory) =>
    {
      var page = context.Request.Query["page"].Count == 0 ? 1
          : context.Request.Query["page"].Count == 1 && int.TryParse(context.Request.Query["page"], out var selected) ? selected : 0;
      int? number = context.Request.Query["number"].Count == 0 ? null
          : context.Request.Query["number"].Count == 1 && int.TryParse(context.Request.Query["number"], out var exact) ? exact : 0;
      var result = await factory.Handle(new(sessions.Get(context.User)!, owner + "/" + repository, page, number), context.RequestAborted).ConfigureAwait(false);
      if (System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(result).Length > 2 * 1024 * 1024)
        result = result with { Availability = "unavailable", Issues = [], Complete = false, NextPage = null, Reason = "The projected page exceeded the2MiB response bound; coverage is unknown." };
      return Results.Json(result, statusCode: result.Availability switch
      { "invalid" => 400, "denied" => 403, "disconnected" => 409, "unavailable" => 503, _ => 200 });
    });
    app.MapGet("/api/actions/{owner}/{repository}", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetActionsUsageHandler usage) =>
    {
      long? Parameter(string name) => context.Request.Query[name].Count == 0 ? null
          : context.Request.Query[name].Count == 1 && long.TryParse(context.Request.Query[name], out var value) ? value : 0;
      var result = await usage.Handle(new(sessions.Get(context.User)!, owner + "/" + repository, Parameter("run"), Parameter("attempt")), context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "invalid" => 400, "denied" => 403, "disconnected" or "authority-unverified" => 409, "busy" => 429, "unavailable" => 503, _ => 200 });
    });
    app.MapGet("/api/repositories/{owner}/{repository}/configuration", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetRepositoryConfigurationHandler configuration) =>
    {
      var result = await configuration.Handle(new(sessions.Get(context.User)!, owner + "/" + repository), context.RequestAborted).ConfigureAwait(false);
      var payload = System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(result);
      if (payload.Length > 2 * 1024 * 1024)
        return Results.Json(result with
        {
          Availability = "unavailable",
          Coverage = "unknown",
          Sources = [],
          Facts = [],
          Reasons = ["The projected configuration exceeded the 2 MiB response limit; no partial facts were returned."]
        }, statusCode: 503);
      return Results.Json(result, statusCode: result.Availability switch
      { "invalid" => 400, "denied" => 403, "disconnected" => 409, "unavailable" => 503, _ => 200 });
    });
    app.MapGet("/workspace/attention", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return await WorkspacePage(context, sessions.Get(context.User)!, "attention.html").ConfigureAwait(false);
    });
    foreach (var route in new[] { "/workspace/factory", "/workspace/repositories", "/workspace/repositories/{owner}/{repository}" })
    {
      app.MapGet(route, async (HttpContext context, OwnerSessions sessions) =>
      {
        sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
        if (context.Request.RouteValues["owner"] is string owner && context.Request.RouteValues["repository"] is string repository
            && !settings.Repositories.Contains(owner + "/" + repository, StringComparer.OrdinalIgnoreCase)) return (IResult)Results.NotFound();
        return await WorkspacePage(context, sessions.Get(context.User)!, "factory.html").ConfigureAwait(false);
      });
    }
    app.MapGet("/api/issues/{owner}/{repository}/{number:int}", async (string owner, string repository, int number,
        HttpContext context, OwnerSessions sessions, GetIssueContextHandler issues) =>
    {
      var page = context.Request.Query["page"].Count == 0 ? 1
          : context.Request.Query["page"].Count == 1 && int.TryParse(context.Request.Query["page"], out var selected) ? selected : 0;
      var result = await issues.Handle(new GetIssueContext(sessions.Get(context.User)!, owner + "/" + repository,
          number, page, context.Request.Query["snapshot"]), context.RequestAborted).ConfigureAwait(false);
      if (System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(result).Length > 2 * 1024 * 1024)
        result = result with
        {
          Conversation = new("unavailable", [], page, 100, result.Conversation?.SourceCount, null, false,
          "Conversation projection exceeds the 2 MiB response bound; no empty collection is inferred.")
        };
      if (System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(result).Length > 2 * 1024 * 1024) return Results.StatusCode(503);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "invalid" => 400, "changed" => 409, _ => 200 });
    });
    app.MapGet("/api/issues/{owner}/{repository}/{number:int}/evidence", async (string owner, string repository, int number,
        HttpContext context, OwnerSessions sessions, GetIssueEvidenceHandler evidence) =>
    {
      var page = context.Request.Query["page"].Count == 0 ? 1
          : context.Request.Query["page"].Count == 1 && int.TryParse(context.Request.Query["page"], out var selected) ? selected : 0;
      var result = await evidence.Handle(new(new(sessions.Get(context.User)!, owner + "/" + repository,
          number, page, context.Request.Query["snapshot"])), context.RequestAborted).ConfigureAwait(false);
      if (System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(result).Length > 2 * 1024 * 1024)
        result = new("available", result.ObservedAt, [], result.Scope,
          "Evidence projection exceeds the 2 MiB response bound; source reports remain readable and this is not evidence of absent work.");
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "changed" => 409, _ => 200 });
    });
    app.MapGet("/api/issues/{owner}/{repository}/{number:int}/controls", async (string owner, string repository, int number,
        HttpContext context, OwnerSessions sessions, GetIssueControlsHandler controls) =>
    {
      var result = await controls.Handle(new(sessions.Get(context.User)!, owner + "/" + repository, number), context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "invalid" => 400, _ => 200 });
    });
    app.MapGet("/api/health/{owner}/{repository}/practices", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetPracticeAssessmentHandler practices) =>
    {
      var result = await practices.Handle(new(sessions.Get(context.User)!, owner + "/" + repository), context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "invalid" => 400, _ => 200 });
    });
    app.MapGet("/api/health/{owner}/{repository}/practice-history", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetPracticeHistoryHandler history) =>
    {
      var result = await history.Handle(new(sessions.Get(context.User)!, owner + "/" + repository,
          context.Request.Query["month"].ToString() is { Length: > 0 } month ? month : null), context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "invalid" => 400, _ => 200 });
    });
    app.MapGet("/api/health/{owner}/{repository}/delivery", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetDeliveryHistoryHandler history) =>
    {
      var result = await history.Handle(new(sessions.Get(context.User)!, owner + "/" + repository,
          context.Request.Query["month"].ToString() is { Length: > 0 } month ? month : null), context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" => 409, "unavailable" => 503, "invalid" => 400, _ => 200 });
    });
    app.MapGet("/api/controls/csrf", (HttpContext context, IAntiforgery antiforgery) =>
        Results.Json(new { token = antiforgery.GetAndStoreTokens(context).RequestToken }));
    app.MapGet("/workspace/ideas", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return Results.Content(await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "workspace-assets", "ideas.html"), context.RequestAborted).ConfigureAwait(false), "text/html");
    });
    app.MapGet("/api/ideas", (IdeaCommands ideas) => Results.Json(ideas.List()));
    app.MapPost("/api/ideas", async (HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, IdeaCommands ideas) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return Results.StatusCode(400);
      if (context.Request.ContentLength is > 32768 || !context.Request.HasJsonContentType()) return Results.StatusCode(400);
      using var input = new MemoryStream();
      var bytes = new byte[4096]; int read;
      while ((read = await context.Request.Body.ReadAsync(bytes, context.RequestAborted).ConfigureAwait(false)) > 0)
      {
        if (input.Length + read > 32768) return Results.StatusCode(400);
        input.Write(bytes, 0, read);
      }
      IdeaCommand? command;
      try
      {
        using var value = System.Text.Json.JsonDocument.Parse(input.ToArray());
        if (value.RootElement.ValueKind != System.Text.Json.JsonValueKind.Object
            || value.RootElement.EnumerateObject().Select(property => property.Name).Distinct(StringComparer.Ordinal).Count() != value.RootElement.EnumerateObject().Count()
            || value.RootElement.EnumerateObject().Any(property => property.Name is not ("operation" or "id" or "revision" or "repository" or "title" or "outcome" or "scope" or "number"))) return Results.StatusCode(400);
        command = System.Text.Json.JsonSerializer.Deserialize<IdeaCommand>(input.ToArray(), System.Text.Json.JsonSerializerOptions.Web);
      }
      catch (System.Text.Json.JsonException) { return Results.StatusCode(400); }
      if (command is null) return Results.StatusCode(400);
      var record = sessions.Get(context.User)!;
      sessions.TouchUserActivity(record.Id);
      var result = await ideas.Handle(record, command, context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "invalid" => 400, "denied" => 403, "conflict" or "disconnected" => 409, "unavailable" => 503, _ => 200 });
    });
    app.MapPost("/api/issues/{owner}/{repository}/{number:int}/controls", async (string owner, string repository, int number,
        HttpContext context, IAntiforgery antiforgery, OwnerSessions sessions, IssueControlCommands commands) =>
    {
      if (!await Csrf(context, antiforgery).ConfigureAwait(false)) return Results.StatusCode(400);
      if (context.Request.ContentLength is > 16384 || !context.Request.HasJsonContentType()) return Results.StatusCode(400);
      using var input = new MemoryStream();
      var bytes = new byte[4096]; int read;
      while ((read = await context.Request.Body.ReadAsync(bytes, context.RequestAborted).ConfigureAwait(false)) > 0)
      {
        if (input.Length + read > 16384) return Results.StatusCode(400);
        input.Write(bytes, 0, read);
      }
      ControlCommand? command;
      try
      {
        using var value = System.Text.Json.JsonDocument.Parse(input.ToArray());
        if (value.RootElement.ValueKind != System.Text.Json.JsonValueKind.Object
            || value.RootElement.EnumerateObject().Select(property => property.Name).Distinct(StringComparer.Ordinal).Count() != value.RootElement.EnumerateObject().Count()
            || value.RootElement.EnumerateObject().Any(property => property.Name is not ("operation" or "action" or "body" or "id"))) return Results.StatusCode(400);
        command = System.Text.Json.JsonSerializer.Deserialize<ControlCommand>(input.ToArray(), System.Text.Json.JsonSerializerOptions.Web);
      }
      catch (System.Text.Json.JsonException) { return Results.StatusCode(400); }
      if (command is null) return Results.StatusCode(400);
      var record = sessions.Get(context.User)!;
      sessions.TouchUserActivity(record.Id);
      var result = await commands.Handle(new(record, owner + "/" + repository, number), command, context.RequestAborted).ConfigureAwait(false);
      return Results.Json(result, statusCode: result.Availability switch
      { "denied" => 403, "disconnected" or "conflict" => 409, "unavailable" => 503, "invalid" => 400, _ => 200 });
    });
    app.MapGet("/workspace/issues", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return await WorkspacePage(context, sessions.Get(context.User)!, "factory.html").ConfigureAwait(false);
    });
    app.MapGet("/workspace/issues/{owner}/{repository}/{number:int}", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return await WorkspacePage(context, sessions.Get(context.User)!, "issue.html").ConfigureAwait(false);
    });
    app.MapGet("/workspace/operations", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return await WorkspacePage(context, sessions.Get(context.User)!, "factory.html").ConfigureAwait(false);
    });
    foreach (var route in new[] { "/workspace/health", "/workspace/health/{owner}/{repository}", "/workspace/health/{owner}/{repository}/runs/{run:long}" })
    {
      app.MapGet(route, async (HttpContext context, OwnerSessions sessions) =>
      {
        sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
        if (context.Request.RouteValues["owner"] is string owner && context.Request.RouteValues["repository"] is string repository
            && !settings.Repositories.Contains(owner + "/" + repository, StringComparer.OrdinalIgnoreCase)) return (IResult)Results.NotFound();
        return await WorkspacePage(context, sessions.Get(context.User)!, "health.html").ConfigureAwait(false);
      });
    }
    app.MapGet("/workspace/runtime", async (HttpContext context, OwnerSessions sessions) =>
    {
      sessions.TouchUserActivity(sessions.Get(context.User)!.Id);
      return await WorkspacePage(context, sessions.Get(context.User)!, "runtime.html").ConfigureAwait(false);
    });
    app.MapGet("/api/repositories/{owner}/{repository}/adoption", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, RepositoryAccess access, GetHostInventoryHandler host) =>
    {
      var record = sessions.Get(context.User)!;
      var name = owner + "/" + repository;
      var authority = await access.CheckAsync(record, name, context.RequestAborted).ConfigureAwait(false);
      if (authority.Availability != SourceAvailability.Available || !authority.IssuesRead)
        return Results.Json(new { availability = "denied", dataScope = authority.DataScope }, statusCode: 403);
      var result = GetHostInventoryHandler.Bound(await host.Handle(new(record, name), context.RequestAborted).ConfigureAwait(false));
      var current = await access.CheckAsync(record, name, context.RequestAborted).ConfigureAwait(false);
      if (!ReferenceEquals(sessions.Get(record.Id), record)) return Results.StatusCode(401);
      if (current.Availability != SourceAvailability.Available || !current.IssuesRead
          || current.DataScope != authority.DataScope || current.Generation != authority.Generation)
        return Results.Json(new { availability = "denied", dataScope = current.DataScope }, statusCode: 403);
      return Results.Json(new { result.Availability, result.ObservedAt, result.Observation, result.Complete, result.Reason, dataScope = current.DataScope });
    });
    app.MapGet("/api/runtime/host", async (HttpContext context, OwnerSessions sessions, GetHostInventoryHandler host) =>
    {
      var record = sessions.Get(context.User)!;
      var result = await host.Handle(new(record), context.RequestAborted).ConfigureAwait(false);
      if (!ReferenceEquals(sessions.Get(record.Id), record)) return Results.StatusCode(401);
      result = GetHostInventoryHandler.Bound(result);
      return Results.Json(new
      {
        result.Availability,
        result.ObservedAt,
        result.RegistrationCount,
        result.CheckoutCount,
        result.Complete,
        result.Observation,
        result.Reason,
        providers = LocalProviderInventory.Project(result)
      },
          statusCode: result.Availability switch { "disconnected" => 401, "busy" => 429, "unavailable" => 503, _ => 200 });
    });
    app.MapGet("/api/runtime/{owner}/{repository}", async (string owner, string repository,
        HttpContext context, OwnerSessions sessions, GetRepositoryRunnersHandler runners) =>
    {
      var record = sessions.Get(context.User)!;
      var result = await runners.Handle(new(record, owner + "/" + repository), context.RequestAborted).ConfigureAwait(false);
      if (!ReferenceEquals(sessions.Get(record.Id), record)) return Results.StatusCode(401);
      result = GetRepositoryRunnersHandler.Bound(result);
      return Results.Json(result, statusCode: result.Availability switch { "disconnected" => 409, "denied" => 403, "busy" => 429, "unavailable" => 503, _ => 200 });
    });
    app.MapGet("/api/health/{owner}/{repository}/runs/{run:long}/output-tokens/{attempt:long}", async (string owner, string repository,
        long run, long attempt, HttpContext context, OwnerSessions sessions, GetRunOutputTokensHandler usage) =>
    {
      var record = sessions.Get(context.User)!;
      var result = await usage.Handle(new(record, owner + "/" + repository, run, attempt), context.RequestAborted).ConfigureAwait(false);
      if (!ReferenceEquals(sessions.Get(record.Id), record)) return Results.StatusCode(401);
      return Results.Json(result, statusCode: result.Availability switch { "disconnected" => 409, "denied" => 403, "unavailable" => 503, _ => 200 });
    });
    foreach (var asset in new[] { (Path: "/app.js", File: "app.js", Type: "text/javascript"),
            (Path: "/app.css", File: "app.css", Type: "text/css"), (Path: "/tokens.css", File: "tokens.css", Type: "text/css"),
            (Path: "/factory.js", File: "factory.js", Type: "text/javascript"),
            (Path: "/evidence-projections.js", File: "evidence-projections.js", Type: "text/javascript"),
            (Path: "/attention.js", File: "attention.js", Type: "text/javascript"),
            (Path: "/attention-controls.js", File: "attention-controls.js", Type: "text/javascript"),
            (Path: "/factory.css", File: "factory.css", Type: "text/css"),
            (Path: "/ideas.js", File: "ideas.js", Type: "text/javascript"), (Path: "/ideas.css", File: "ideas.css", Type: "text/css"),
            (Path: "/runtime.js", File: "runtime.js", Type: "text/javascript"), (Path: "/runtime.css", File: "runtime.css", Type: "text/css"),
            (Path: "/health.js", File: "health.js", Type: "text/javascript"), (Path: "/health.css", File: "health.css", Type: "text/css"),
            (Path: "/practice-history.js", File: "practice-history.js", Type: "text/javascript"),
            (Path: "/delivery-history.js", File: "delivery-history.js", Type: "text/javascript"),
            (Path: "/delivery-comparison.js", File: "delivery-comparison.js", Type: "text/javascript"),
            (Path: "/issue.js", File: "issue.js", Type: "text/javascript"),
            (Path: "/issue-actions.js", File: "issue-actions.js", Type: "text/javascript"),
            (Path: "/markdown.js", File: "markdown.js", Type: "text/javascript"), (Path: "/issue.css", File: "issue.css", Type: "text/css"),
            (Path: "/account.css", File: "account.css", Type: "text/css"), (Path: "/account.js", File: "account.js", Type: "text/javascript") })
      app.MapGet(asset.Path, async (HttpContext context, CancellationToken cancellationToken) => Results.Content(
          await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "workspace-assets", asset.File), cancellationToken).ConfigureAwait(false), asset.Type)).AllowAnonymous();
    return app;
  }

  private static async Task<IResult> WorkspacePage(HttpContext context, OwnerSession record, string file)
  {
    var html = await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "workspace-assets", file), context.RequestAborted).ConfigureAwait(false);
    var options = context.RequestServices.GetRequiredService<WorkspaceOptions>();
    var display = WorkspaceDisplayContext.Create(record, options.Repositories,
        context.RequestServices.GetRequiredService<TimeProvider>().GetUtcNow(), options.TelemetryDashboardUrl);
    var value = System.Text.Json.JsonSerializer.Serialize(display, System.Text.Json.JsonSerializerOptions.Web);
    return Results.Content(html.Replace("</head>", "<meta name=\"lcc-display-context\" content=\"" + Encode(value) + "\"></head>", StringComparison.Ordinal), "text/html");
  }

  private static IResult Html(string title, string body, bool account = false) => Results.Content(
      "<!doctype html><html lang=\"en\" data-lh-theme=\"system\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Lighthouse Control Center · "
      + title + "</title><link rel=\"icon\" href=\"/favicon.ico\" type=\"image/x-icon\"><link rel=\"icon\" href=\"/lighthouse.svg\" type=\"image/svg+xml\"><link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\" sizes=\"180x180\"><link rel=\"manifest\" href=\"/site.webmanifest\"><link rel=\"stylesheet\" href=\"/tokens.css\"><link rel=\"stylesheet\" href=\"/app.css\"><link rel=\"stylesheet\" href=\"/account.css\">"
      + "<script type=\"module\" src=\"/workspace-ui.js\"></script>" + (account ? "<script type=\"module\" src=\"/account.js\"></script>" : "")
      + "</head><body class=\"lh-root\"><a class=\"skip\" href=\"#account\">Skip to account</a><header class=\"topbar\"><a class=\"brand\" href=\"/\" aria-label=\"Lighthouse Control Center\"><img class=\"brand-mark\" src=\"/lighthouse.svg\" alt=\"\" width=\"40\" height=\"40\"><span class=\"brand-copy\"><strong>Lighthouse</strong><small>Control Center</small></span></a><nav aria-label=\"Workspace navigation\"><a href=\"/workspace/attention\">Attention</a> <a href=\"/workspace\">Account</a> <a href=\"/workspace/operations\">Operations</a> <a href=\"/workspace/repositories\">Repositories</a> <a href=\"/workspace/issues\">Issues</a> <a href=\"/workspace/runtime\">Runtime</a></nav></header><main id=\"account\" class=\"account-panel\" tabindex=\"-1\"><h1>" + title + "</h1>" + body + "</main></body></html>", "text/html");

  private static string Form(string action, string token, string label, string? returnUrl = null) => "<form method=\"post\" action=\"" + action
      + "\"><input type=\"hidden\" name=\"__RequestVerificationToken\" value=\"" + HtmlEncoder.Default.Encode(token) + "\">"
      + (returnUrl is null ? "" : "<input type=\"hidden\" name=\"returnUrl\" value=\"" + Encode(returnUrl) + "\">")
      + "<button type=\"submit\">" + label + "</button></form>";

  internal static string ReturnPath(string? value, Uri origin)
  {
    if (string.IsNullOrEmpty(value) || value.Length > 2048 || value.Any(char.IsControl) || value.Contains('\\')
        || !value.StartsWith("/workspace", StringComparison.Ordinal) || !Uri.TryCreate(origin, value, out var target)
        || target.Scheme != origin.Scheme || target.Authority != origin.Authority || target.UserInfo.Length != 0
        || !(target.AbsolutePath == "/workspace" || target.AbsolutePath.StartsWith("/workspace/", StringComparison.Ordinal)))
      return "/workspace/operations";
    return target.PathAndQuery + target.Fragment;
  }

  private static string Encode(string value) => HtmlEncoder.Default.Encode(value);

  private static async Task<bool> Csrf(HttpContext context, IAntiforgery antiforgery)
  {
    try { await antiforgery.ValidateRequestAsync(context).ConfigureAwait(false); return true; }
    catch (AntiforgeryValidationException) { context.Response.StatusCode = 400; return false; }
  }
}
