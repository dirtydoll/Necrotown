# Necrotown Prototype Monorepo

TypeScript monorepo prototype for a node-based simulation game engine and visual editor.

## Packages

- `apps/web-editor`: React + React Flow editor UI.
- `packages/types`: Shared graph and state types.
- `packages/core`: Deterministic pure-TS graph simulation engine.
- `packages/runtime`: Tick runner utilities.

## Quick Start

```bash
npm install
npm run dev
```

Then open the printed local Vite URL (usually `http://localhost:5173`).

## MVP implemented

- Add Resource, Building, Upgrade nodes in the editor.
- Connect nodes with React Flow edges.
- Run simulation one tick at a time.
- Resource production from buildings.
- Upgrade multipliers applied to connected buildings.
- JSON save/load for graph + game state.
- Deterministic execution in core via topological sort.

## Notes

- Core engine is pure TypeScript and has no React/DOM dependency.
- Graph and save payload are fully JSON serializable.
