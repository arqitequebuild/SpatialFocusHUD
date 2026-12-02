# SpatialFocusHUD

A minimalist, cyan-ring spatial focus HUD designed for Snap Spectacles (SPECS) to help users lock into deep focus without visual clutter.

## Overview
- **Problem:** Distractions and scattered attention during focused work or study sessions.
- **Solution:** A calm, high-contrast cyan spatial ring HUD (`FocusRingController.ts`) with smooth fade/scale behavior calibrated for spatial view.
- **Workflow:** Structured using the Devpost `plan-lens` skill pack (`devpost/design-brief.md`) and built with Lens Studio, TypeScript, CLAD, and Lens Studio MCP.

## Project Structure
- `Assets/FocusRingController.ts` — Core HUD ring controller logic (material fade, scale/size handling, and runtime state).
- `Assets/Scene.scene` — Lens Studio scene hierarchy and spatial setup.
- `SpatialFocusHUD.esproj` — Lens Studio project configuration.
- `devpost/design-brief.md` — Design brief, scope, and completion criteria.
- `.clad/` & `agent/skills/plan-lens/` — CLAD steps and lens planning workflow artifacts.
