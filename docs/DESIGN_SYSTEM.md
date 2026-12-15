# CYCLEBOARD Design System

## Foundation

The application shell uses a fixed forest-black foundation (`--cb-bg`, `--cb-surface`, `--cb-line`, `--cb-text`) independent of module identity. The active module supplies `--module-accent` and `--module-accent-foreground` from its typed registry entry; `--cb-accent` is the semantic token consumed by controls and active states.

Grow Room accent: `#B8E58E`. Reserved semantic rarity tokens remain separate: Uncommon `#55BB80`, Epic `#A58AE8`, Legendary `#E5B957`. Danger and warning colors remain status-only.

## Typography and layout

Arabic UI uses locally bundled Noto Sans Arabic; technical metadata uses Geist Mono and Latin fallback stacks. The shell uses a narrow module rail, a module-owned navigation sidebar, and a flexible workspace. Panels rely on thin borders and restrained rectangular geometry. Mobile has its own fixed bottom navigation and drawer navigation.

## Interaction

Primary navigation, selected module, focus, and progress use the active module accent. Rarity is always paired with a label/symbol. The command palette opens with Ctrl+K / Cmd+K and supports arrows, Enter, and Escape. Respect `prefers-reduced-motion`.
