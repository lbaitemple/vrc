# V6.11 — Floating live diagrams

## Update your existing VRCL GitHub Pages site
1. Unzip the website-only update.
2. Copy all its root website files over the corresponding files in the existing V6.10 vrc repository root (the directory with index.html). Commit and push.
3. Once GitHub Pages publishes, hard-refresh the page (Mac: Cmd+Shift+R; Windows: Ctrl+Shift+R).
4. Open Lab 0, scroll to “Try one joint at a time,” then press J1, J2, J3 or J4. The floating top and side diagrams and the TCP values should update immediately.

**No Apps Script or Google Sheet changes.** The update does not include or replace portal-config.js, your working portal deployment URL, login or gradebook. Lab 0 retains scara-kinematics and its existing progress/submission records. If installing the full archive instead, keep the configured portal-config.js.

## How the preview works
- Lab 0: top view (X/Y/U), side view (Z), current TCP and teal target for inverse kinematics. Target is distinct from actual TCP; reachability remains determined by the existing solver.
- Fundamentals: top and side coordinate views, local TCP and transformed world values, including when the explanation is collapsed.
- Robot Programming Studio: live 3D scene for joint jog, taught points, layout, I/O and running the program.
- MuJoCo: live physics scene for component placement, joints, and simulation/demo.
- Conceptual Cell Designer: current 2D arrangement as components are added, removed or moved, without altering the original board coordinates.
- Where the original experiment is numerical only, results remain next to the relevant control.

The dock is a read-only preview; use the original controls to operate the virtual model. Automatic preview appears when a relevant diagram is out of view; it hides outside the related model section. Select Minimize / Expand, Original to return to the full diagram, or Keep live diagram visible next to the original view. Desktop reserves space at the right; smaller screens use a bottom dock. The Read aloud bar remains at the top.

## Validation
Existing model, robot, assessment, authentication, portal, fundamentals, SCARA and narration tests pass. Added preview visibility/integration tests (npm test). Headless Chromium checks verified SCARA J2/J3 updates, IK target, minimize/expand, mobile layout, Fundamentals pose changes, conceptual layout mirroring, program execution in the 3D studio and MuJoCo demo frames. The preview uses the same original model state and does not add a second physics engine. Live browser speech and a deployed Google Apps Script account were not needed for this website-only update.
