<!-- pdac-scope: cited -->
# Explain an existing issue action after a changed draft

Tracking: [Lighthouse Control Center #48](https://github.com/juangcarmona/lighthouse-control-center/issues/48).

When the journal returns an existing action for a new prepare attempt, explain that the new draft was not prepared and the existing intent remains unchanged. Point to “Recover previous action” to review the existing action's current status and available next step. Keep the editable draft in the composer.

This is a UI explanation of existing source-backed journal behavior. It does not change product policy, the accepted action model, journal state, request identity, source authority, source operations, or the human confirmation boundary.

The maintainer's 2026-11-10 acceptance attempt exposed a placement defect: the editor moves below the conversation, while status, confirmation and recovery remain above it. Extend this correction to keep the complete action feedback beside its editor and make long descriptions and conversation history independently collapsible. Explicit user confirmation remains required; a review click is never represented as publication.

<!-- pdac:cite id="UC-OPERATE-ISSUE" digest="sha256:125cec42bb77d281e22920ae2b491eb2f43afe7dfd5f0a700fd289842af11d62" -->
<!-- pdac:cite id="FR-ISSUE-CONVERSATION" digest="sha256:05c982cb8f3562b90ee02c80ac2685d989304e8e75382df7a01f9dac5bb59db4" -->
<!-- pdac:cite id="BR-EXPLICIT-WORK-COMMANDS" digest="sha256:452e6b156c782c8592296c4cb0c7af90aed0700c902a1b1b1d47e57b2adb5922" -->
