# Virtual Robotic Cell Laboratory (VRCL) · v0.3

Temple-focused teaching prototype with a video-based component encyclopedia, 2D conceptual designer, guided labs, a real MuJoCo 3D workcell studio, and an Epson RC+ deployment lesson. Independent implementation inspired by the Virtual Power Lab educational workflow; the original VPL repository has not been modified.

## Start the website

Extract the ZIP and open a terminal inside its root (the directory containing index.html).

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Select **3D MuJoCo Studio**. Do not double-click layout.html directly: browser ES modules and WebAssembly need HTTP(S). For GitHub Pages, copy the **contents of the archive** into a separate repository root and enable Pages from main / root. No npm install, build step, API key, browser cross-origin isolation, or CDN is required. The single-threaded MuJoCo 3.17.0 WebAssembly module and Three.js renderer are included under vendor/. A WebGL-capable browser is needed.

## Student workflow

1. Open Encyclopedia to explore 13 component articles with actual industry video demonstrations, capabilities, model comparisons where applicable, integration, selection criteria, and a student design exercise. Then create a schematic 2D concept if helpful.
2. Open the 3D studio. Load the example with SCARA, table, input tray, output fixture, free test part, conveyor, camera, cabinet and a sample guard.
3. Add a component, select it in the list or scene, change x/y/z (meters), yaw and dimensions. Enable Drag placement to move a selected item in XY on its base-height plane. Apply placement to rebuild the MuJoCo model. Use the top and perspective camera views.
4. Start physics, adjust J1/J2/J3/J4 targets, inspect actual joint values, contact pairs and the world-coordinate TCP, or play the illustrative jog demo. The test part is free and responds to gravity and physical contact. There is no automatic gripping or belt motion.
5. Record virtual TCP observations; save layout JSON and reopen it later. Export the MJCF XML for the native MuJoCo viewer. The CSV contains proposed physical placements in mm with fields for independently measured placements and reviewer.
6. Open Epson RC+ & Physical Robot Lab. Complete the virtual-controller setup, build the non-motion SPEL+ smoke test, teach five virtual points and review the virtual pick-and-place exercise. Follow the instructor-supervised real-controller transfer, independent point teaching, and operating procedure.

## Native MuJoCo viewer

The downloadable .xml is a complete standalone MJCF with procedural geometry; no meshes are required. A generated example-cell.xml is included. Install MuJoCo locally if desired:

```bash
python3 -m pip install mujoco==3.17.0
python3 open_mujoco.py example-cell.xml
```

On macOS, use `mjpython open_mujoco.py example-cell.xml` if required for the native interactive viewer. Pass any exported XML instead of example-cell.xml. MuJoCo's GLFW viewer is not required for the browser.

## Included files

- index.html — lab home, conceptual designer and assignment navigation
- encyclopedia.html, encyclopedia.js, encyclopedia-data.js, encyclopedia.css — expanded searchable video encyclopedia with 13 articles, 23 video placements (22 distinct videos), and individual deeply linkable article pages
- layout.html, studio.css, studio.js, cell-model.js — metric 3D studio and MJCF generator
- epson.html — six-step programming/physical integration guide
- Epson_smoke_test.prg — non-motion SPEL+ sample
- Epson_virtual_pick_place.prg — virtual-controller-only teaching exercise; not hardware-ready
- example-cell.xml — default scene export; open_mujoco.py — optional native viewer
- test_model.mjs — real WASM engine smoke tests (run with Node.js: `node test_model.mjs`)
- vendor/ — local pinned MuJoCo WebAssembly and Three.js; licenses included

## Scope and limitations

The teaching SCARA's geometry, joint limits, link lengths, actuators, and contact parameters are illustrative and **not an authenticated Epson model**. The physical gripper is represented geometrically; actual grasping/release, conveyor movement, sensing, PLC wiring and Epson I/O are not simulated. Contacts are dynamic physics contacts, including intended contacts, not a full static clearance or swept-volume collision analysis or safety validator. Static geometry overlap, tool-frame calibration, actual cycle time, precise reachability, risk assessment and safety validation require separate checks. The virtual TCP is in world coordinates, not the Epson controller's robot base/tool coordinate system. The app never connects to or controls real hardware. Epson programs are example source, not an RC+ project with point definitions; they have not been compiled or tested on the laboratory's actual Epson hardware/software.

The earlier 2D JSON used pixel positions. It cannot be converted to metric placement without an established scale/datum; the new 3D studio saves its own versioned metric JSON. The student guide refers to the Epson RC+ 8.0 and 7.0 official guides and instructs users to consult equipment-specific documentation. Instructor review is mandatory before physical operation.

## Verification performed

- Embedded MuJoCo 3.17.0 WASM: compiled the example, empty scene, part-only scene, robot-only scene and robot-free example; stepped each for two simulated seconds; checked finite joint states and a commanded joint motion.
- Native MuJoCo 3.17.0: compiled example-cell.xml and stepped it for two seconds.
- Headless Chromium: loaded the local website and embedded engine, ran/pause physics, drove the first joint, recorded a TCP observation, edited equipment coordinates, saved and reopened JSON, exported XML, added and removed equipment, changed view, accessed the Epson guide and downloaded the SPEL+ example. No browser page errors were reported in the smoke test.
- Physical Epson robot/RC+ compilation is not tested.

## Encyclopedia (v0.3)

The new encyclopedia replaces the brief ten-entry reference with 13 substantially expanded articles. Epson industrial robots include three Epson America videos, five documented example models, capabilities, a model comparison table with direct product-page references, interfaces, design questions, and links to MuJoCo and RC+. The other entries cover grippers, vacuum, conveyors, feeders, sensors, vision, control systems, fixtures, guarding, benches, workpieces, and RC+ programming.

Video cards use YouTube’s privacy-enhanced embedded video player on click and provide a direct source link. The media is externally hosted, requires internet access, and is not bundled; playback/embedding permissions may change. The text remains available when media is unavailable. Video source titles and URLs were researched from public results, but live YouTube playback was not verified in the test environment.

Headless browser testing verified all 13 article routes, model comparison, search/category filters, iframe source creation, fallback links, cross-navigation, and a mobile layout without horizontal overflow. The existing embedded MuJoCo engine still passed model tests and loaded in the browser.
