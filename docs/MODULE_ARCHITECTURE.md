# Module Architecture

`lib/cycleboard/module-registry.ts` is the typed source of truth for enabled modules, accent tokens, routes, versions, feature flags, icons, and grouped navigation. The shell consumes the active registry entry instead of owning a second hardcoded navigation list.

The only registered module is `grow-room`. Grow Room business rules and persistence remain under `lib/cycleboard/` and `components/cycleboard/`; the global rail, top bar, command palette, and module switcher are platform UI. No Chemical Lab routes, data, or placeholders are registered.

When adding a module, add its domain package and configuration, then register route/navigation metadata and accent tokens. Keep module calculations and storage isolated; do not add game-specific assumptions to platform components.
