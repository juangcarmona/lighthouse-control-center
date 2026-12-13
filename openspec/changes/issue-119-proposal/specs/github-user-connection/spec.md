## Purpose

Keep each operator's explicit GitHub user connection separate from provider login and from other application identities.
<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->
<!-- pdac-scope: cited -->

## MODIFIED Requirements

### Requirement: Explicit actor-preserving connection

Each operator MUST authorize GitHub separately. The server MUST verify and display the account, bound to the initiating identity and session. Email, another operator's connection, operator credentials, or installation bot tokens MUST NOT substitute for that authority.

<!-- pdac:cite id="BR-LAN-PRIVILEGE-BOUNDARY" digest="sha256:9b0dcb3bc2da4b114ebba570c8c4b0d744f6258428ace6c8d9ffa84280950d3c" -->

#### Scenario: Explicit connection

- **WHEN** an admitted operator initiates and completes separate GitHub authorization
- **THEN** Lighthouse Control Center verifies the user through GitHub, associates the returned stable user ID with that application identity and session and displays its account login and source profile link
- **AND** the provider subject and GitHub account remain distinct facts

#### Scenario: Callback belongs to another session

- **WHEN** a GitHub callback is unsolicited, expired, replayed or belongs to a different initiating session
- **THEN** Lighthouse Control Center rejects it and leaves the existing connection unchanged

#### Scenario: Provider login only

- **WHEN** an operator signs in through Keycloak, including with an email matching a GitHub account
- **THEN** no GitHub account is implicitly linked and no source authority is inferred

#### Scenario: Different application identities connect the same GitHub account

- **WHEN** two admitted application identities separately authorize the same verified numeric GitHub user ID
- **THEN** their local connections remain separate and neither receives the other's grants, cache, intentions or receipts
