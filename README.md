# Chess

A two-player browser Chess game built with vanilla JavaScript, Vite, and Vitest.

**Live Demo:** https://soali3107.github.io/chess/

## Features

- **Legal-move highlighting**: Selecting a piece highlights open legal squares with dots and capturable enemy pieces with rings, automatically filtering out moves that would expose your king to check.
- **Full turn & game-state tracking**: Highlights the last move, displays a red glow when a king is in check, detects **checkmate** and **stalemate**, tracks **captured pieces**, and locks the board when the game ends.
- **Pawn promotion**: Pawns reaching the opposite back rank automatically promote to a Queen.
- **Light & Dark mode**: Automatically follows your browser/OS theme (`prefers-color-scheme`) with a manual toggle persisted in `localStorage`.
- **Responsive layout**: Works cleanly on desktop and mobile viewports with rank (`1–8`) and file (`a–h`) board coordinates.

> **Note:** Castling and *en passant* are not currently enabled.

## Tech Stack

- Vanilla JavaScript (ES Modules)
- Modern CSS (CSS Custom Properties & Grid)
- [Vite](https://vite.dev/) for development and production builds
- [Vitest](https://vitest.dev/) for unit testing

## Getting Started

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Run unit tests
npm test

# Build production bundle to dist/
npm run build
```

## Deployment

This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that runs the test suite, builds the production bundle with Vite, and deploys `dist/` to GitHub Pages on every push to `master`.

In the repository's **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
