# Moving Day Control Tower Spec

## Goal

Build a judge-accessible web app that turns messy moving notes into a clear move-day command center. The demo should show Codex-style reasoning through specialist agents and produce a useful artifact without login, installation, local URLs, or API keys.

## User

Renters, roommates, families, or helpers coordinating a household move from scattered texts, lease notes, inventory fragments, and timing constraints.

## Messy Input

The user pastes move details such as:

- old and new addresses
- move date
- lease requirements
- elevator, parking, keys, and deposit details
- helper availability
- inventory and fragile items
- pets, fridge food, utilities, and day-of reminders

## Reasoning Workflow

The app presents the workflow as six specialist agents:

- Lease Agent: extracts access rules, key return, deposits, and building obligations.
- Inventory Agent: groups items by loading priority and fragility.
- Logistics Agent: sequences truck, parking, elevator, and route dependencies.
- People Agent: maps helper availability to assignments.
- Risk Agent: flags forgotten tasks and timing hazards.
- Comms Agent: drafts messages for landlord, helpers, and utilities.

## Demoable Artifact

The generated command center includes:

- move facts
- day-by-day timeline
- packing zones
- helper assignments
- risk watch list
- draft messages
- downloadable Markdown packet

## Constraints

- Public web demo must work with no login.
- App must run without external API keys.
- Judges must be able to evaluate from the demo, repository, screenshot, and written submission.
- The app should make Codex usage visible through workflow labels, README, and submission notes.

## Submission Acceptance Checklist

- Public demo URL works without login, install, access request, local URL, or API key.
- Public repo/artifact URL includes the code, README, spec, and agent committee notes.
- Judges can click "Build command center" first and immediately see timeline, packing zones, helper assignments, risks, messages, and export controls.
- Submission text honestly describes deterministic runtime behavior and development-time Codex/subagent usage.
