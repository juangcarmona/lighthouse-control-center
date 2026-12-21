using JuanGCarmona.Lhcc.Modules.Workspace;
using JuanGCarmona.Lhcc.Web.Telemetry;

var builder = WebApplication.CreateBuilder(args);
var privateConfiguration = Environment.GetEnvironmentVariable("LHCC_CONFIG_FILE");
if (!string.IsNullOrEmpty(privateConfiguration))
{
  if (!Path.IsPathFullyQualified(privateConfiguration)) throw new InvalidOperationException("Use an absolute private configuration path.");
  builder.Configuration.AddJsonFile(privateConfiguration, optional: false, reloadOnChange: false).AddEnvironmentVariables();
}
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 16 * 1024);
// Hosting and authentication diagnostics may include protocol query strings or redirects.
// Keep those categories silent; application failures return fixed, credential-free responses.
builder.Logging.AddFilter("Microsoft.AspNetCore.Hosting.Diagnostics", LogLevel.None);
builder.Logging.AddFilter("Microsoft.AspNetCore.Authentication", LogLevel.None);
builder.Logging.AddFilter("Microsoft.IdentityModel", LogLevel.None);
builder.Services.AddWorkspace();
builder.AddApplicationTelemetry();
var app = builder.Build();
app.UseWorkspace();
await app.RunAsync();

public partial class Program;
