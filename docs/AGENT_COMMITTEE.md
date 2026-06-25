# Agent Committee Prompt Structure

This project was built around the hackathon prompt pattern: pick a messy input, make Codex reason, and ship a demoable artifact.

## Committee

Main Codex agent acted as the coordinator and implementation owner.

Parallel subagents were used for:

- product/spec summary and feature checklist
- realistic messy move sample data and expected output
- UX and visual critique for the control tower dashboard
- deterministic extraction model design for browser-only reasoning
- judge-facing submission copy and README wording
- QA and submission-readiness checklist

## Product Agents Simulated In The App

These product agents are simulated UI reasoning lanes; the shipped demo does not call external AI at runtime.

The app itself exposes a visible agent workflow:

- Lease Agent
- Inventory Agent
- Logistics Agent
- People Agent
- Risk Agent
- Comms Agent

Each agent owns one slice of the reasoning process so judges can see how the messy input becomes a structured command center.
