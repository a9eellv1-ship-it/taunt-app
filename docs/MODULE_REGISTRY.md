# Module Registry

The registry exports `ModuleDefinition`, `moduleRegistry`, `enabledModules`, `activeModule`, `moduleNavigationItems`, and `modulePageTitles` from `lib/cycleboard/module-registry.ts`.

Each entry defines: `id`, `name`, `shortName`, `accentColor`, `accentForeground`, `baseRoute`, `entryRoute`, `domainPackage`, `enabled`, `moduleVersion`, `featureFlags`, an icon, and grouped navigation items. The shell sets the active CSS custom properties once from this configuration.

Current enabled entry: Grow Room (`#B8E58E`). The module rail and switcher enumerate only enabled registry entries.
