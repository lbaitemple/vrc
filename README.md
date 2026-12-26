# Virtual Robotic Cell Laboratory (VRCL)

An independent, GitHub Pages-ready teaching prototype inspired by the **educational workflow** of Temple University's Virtual Power Laboratory (VPL), not a source-level copy of the original website.

## How to run

Open `index.html` directly in a browser, or deploy the repository root on GitHub Pages (`Settings` → `Pages` → Deploy from a branch → `main` → `/ (root)`). No build step or external JavaScript libraries are required.

## Included

- An introductory landing page and five main navigation sections
- Searchable encyclopedia of 10 conceptual robotic-cell components
- 2D drag-and-drop schematic workcell layout
- Simple throughput and user-entered payload comparisons
- JSON design export
- Three guided engineering assignments and a student workflow guide

## Important limitations

This is a **conceptual layout learning tool**. It does not solve robot inverse kinematics, reach limits, swept-volume collisions, actual machine cycle time, risk assessment, functional safety, or generate verified Epson RC+ programs. Use equipment-specific manuals and instructor-supervised engineering reviews before any physical implementation.

## Why not an exact clone?

The supplied reference repository, `https://github.com/lbaitemple/templepowerlab/`, returned HTTP 404 from GitHub at the time of inspection. Once that repository is accessible, the styling, navigation, and lab workflows can be aligned more precisely to the original VPL.
