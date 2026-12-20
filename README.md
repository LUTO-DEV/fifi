# Fifi's Golden Run

Every little adventure is better with you. Made with love by Luqman ♥

## Cloudflare Pages

```text
Framework: Vite
Build command: npm run build
Build output directory: dist
Root directory: /
```

Connect the GitHub repository and select `main` as the production branch. For direct upload, use the contents of `dist/` with `index.html` at the root.

## Local play

Use Node 22.13+ or Node 24. Run `npm ci`, then `npm run dev`. Run `npm test` for simulation and save tests. Run `npm run build` for type checking and production output, then `npm run preview` to serve it.

Swipe or use arrows/WASD to move, jump and slide. Space jumps. Down in midair makes Fifi drop quickly. Press P or Esc to pause. Drag Fifi to rotate her. Sound and High/Smooth graphics are in Settings.

A snack bag awards 20 SunChips, a rare heart awards 5, the magnet lasts 8 seconds, and 2× lasts 10 seconds. A shield absorbs one impact. Unlock Golden Hour for 250, Ice Queen for 600 and Midnight Star for 1,200. The game saves on this browser and origin using localStorage. Clearing site data resets progress.

Requires WebGL 2. All visuals and sounds are generated locally. No account, remote assets or backend required.
