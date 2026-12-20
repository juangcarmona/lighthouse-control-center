using System.Globalization;
using System.Text.Json;

namespace JuanGCarmona.Lhcc.Modules.Workspace.Runtime;

internal sealed record LocalRegistrationSourceIdentity(string Scope, string Id, string Provenance);
internal sealed record LocalRunnerIdentity(string Scope, string Repository, long Id, string Provenance);
internal sealed record LocalProviderRunner(LocalRunnerIdentity Identity, string Availability, string Name,
    string HostIdentityAvailability, string PoolIdentityAvailability, string TelemetryAvailability,
    DateTimeOffset? RegistrationModifiedAt, DateTimeOffset CollectedAt);
internal sealed record LocalProviderObservation(LocalRegistrationSourceIdentity RegistrationSource,
    string ProviderIdentityAvailability, string RegistrationAvailability, DateTimeOffset CollectedAt,
    string InventoryAvailability, string TelemetryAvailability, string OperationsAvailability,
    IReadOnlyList<LocalProviderRunner> Runners);

/// <summary>Names only the configured local registration source; it does not claim that a host or pool was identified.</summary>
internal static class LocalProviderInventory
{
  internal static IReadOnlyList<LocalProviderObservation> Project(HostInventory inventory)
  {
    var rows = new List<LocalProviderObservation>();
    if (inventory.Observation is not { ValueKind: JsonValueKind.Object } observation
        || !observation.TryGetProperty("registrations", out var registrations)
        || registrations.ValueKind != JsonValueKind.Array)
      return rows;

    foreach (var registration in registrations.EnumerateArray())
    {
      if (registration.ValueKind != JsonValueKind.Object
          || !registration.TryGetProperty("alias", out var aliasValue)
          || aliasValue.ValueKind != JsonValueKind.String
          || string.IsNullOrWhiteSpace(aliasValue.GetString())) continue;

      var alias = aliasValue.GetString()!;
      var availability = Text(registration, "availability") ?? "unavailable";
      var runnerRows = new List<LocalProviderRunner>();
      if (availability == "available")
      {
        if (Text(registration, "repository") is { } repository
            && Number(registration, "id") is { } id
            && Text(registration, "name") is { Length: > 0 } name)
        {
          var modifiedAt = Date(registration, "modifiedAt");
          var collectedAt = Date(registration, "collectedAt") ?? inventory.ObservedAt;
          runnerRows.Add(new(new("github-repository-runner", repository, id, ".runner registration"), "registered",
              name, "unknown", "unknown", "unknown", modifiedAt, collectedAt));
        }
        else availability = "unavailable";
      }

      rows.Add(new(new("configured-local-registration", alias, "private Runtime:Registrations configuration"), "unknown", availability,
          Date(registration, "collectedAt") ?? inventory.ObservedAt,
          availability, "unknown", "unsupported", runnerRows));
    }
    return rows;
  }

  private static string? Text(JsonElement value, string name) => value.TryGetProperty(name, out var item)
      && item.ValueKind == JsonValueKind.String ? item.GetString() : null;

  private static long? Number(JsonElement value, string name) => value.TryGetProperty(name, out var item)
      && item.ValueKind == JsonValueKind.Number && item.TryGetInt64(out var number) && number > 0 ? number : null;

  private static DateTimeOffset? Date(JsonElement value, string name) => DateTimeOffset.TryParse(Text(value, name),
      CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var date) ? date : null;
}
