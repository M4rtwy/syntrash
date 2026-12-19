# Syntrash design (Elyx)

Open this folder as a project in the Elyx app. `elyx.json` marks the project root.

- `tokens/`: colors and lengths
- `components/ui.elyx`: buttons, stat pills, nav items, answer options, progress bar, cards, code block and chips
- `screens/`: 36 screens (32 desktop, 4 mobile), one per file
- `assets/`: static copies of the logo, icons and mascot poses (animations are kept in `branding/`)
- `fonts/`: Fredoka, Nunito, JetBrains Mono (OFL)

Render a screen from the command line:

```
elyx render screens/05-home-path.elyx -o out.png
```
