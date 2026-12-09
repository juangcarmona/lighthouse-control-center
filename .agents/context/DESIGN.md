# Design context

Read the canonical [Lighthouse guide](../../docs/design/DESIGN.md) and [visual contract](../../docs/design/control-center.md). This adapter is not a second design system or a symlink to managed files. Follow the [integration guide](../../docs/design/impeccable.md); hooks are intentionally disabled.

## Colors

Use the guide's semantic `--lh-*` roles in light, dark and system appearances. The package's `tokens.css` owns literal values; this adapter supplies no live-panel palette. Status also needs text.

## Typography

Use `--lh-font-sans` and `--lh-font-mono`; follow the contract's 15px interface scale.

## Components

Use the guide's native recipes and the contract's workspace composition. Preserve keyboard access, focus and interaction states. Check desktop/narrow layouts in both themes.
