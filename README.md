# Moving Day Control Tower

Moving Day Control Tower turns scattered moving notes into a day-of command center.
It is a static Vite/React app that runs entirely in the browser with deterministic extraction logic.

It follows the hackathon pattern from the prompt board:

> Pick a messy input, make Codex reason, and ship a demoable artifact.

## What It Does

Paste messy move notes covering lease rules, helper availability, inventory, pets, utilities, truck windows, parking, and key handoff. The app generates:

- move facts
- a move timeline
- packing zones
- helper assignments
- a risk watch list
- draft messages
- a downloadable Markdown command packet

## Why It Is Useful

Moving is full of tiny dependencies that usually live across texts, lease snippets, memory, and last-minute panic. This app turns those fragments into one operational plan.

## Codex Workflow

Codex was used as the build coordinator and implementation partner. Parallel subagents helped with product framing, sample data, UX recommendations, deterministic extraction logic, submission copy, and QA criteria.

The in-app specialist agents are visible reasoning roles, not live external AI calls. This keeps the deployed demo judge-accessible without login, backend services, or API keys.

The app also makes the workflow visible through six simulated specialist agents:

- Lease Agent
- Inventory Agent
- Logistics Agent
- People Agent
- Risk Agent
- Comms Agent

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Judge Links

- Live demo: https://codex-1hour-hackathon.vercel.app
- Repository/artifact: https://github.com/logesh45/moving-day-control-tower
- Screenshot/video/output: https://codex-1hour-hackathon.vercel.app/sample-output.html
- Sample exported packet: https://codex-1hour-hackathon.vercel.app/sample-output.html, with Markdown source at [public/moving-day-command-center.md](/Users/logeshr/Documents/codex-1hour-hackathon/public/moving-day-command-center.md)

Status: static React/Vite demo. No login, backend, API key, or local setup is required once it is deployed to a public static URL.
