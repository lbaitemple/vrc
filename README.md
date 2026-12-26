# Virtual Robotic Cell Laboratory (VRCL) · v0.4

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

## V4 — Guided experiments and formative assessment

Open **Virtual experiments** on the main navigation. Four labs now have five ordered checkpoints each:

1. Pick-and-place workcell — requirements, part/tool selection, metric layout, two virtual TCP observations and throughput assessment.
2. Sensor-based sorting — input requirements, two-destination layout, finite-state machine/I/O, CSV test traces, capacity assessment.
3. Vision-guided inspection — sampling calculation, camera/workcell layout, result handshake, synthetic confusion-matrix metrics, actual inspection validation plan.
4. Epson RC+ programming and integration — hardware identification, virtual non-motion SPEL+ exercise (or honest offline review), point plan, virtual test evidence, supervised physical readiness report.

Each checkpoint includes the manufacturing challenge and goal, explicit tasks, relevant encyclopedia/studio links, a multiple-choice or numerical knowledge check, a written response, an evidence upload where appropriate, and an instructor rubric criterion. The student must check all tasks, write an evidence response, master the knowledge check, and pass any structural evidence requirement before marking the checkpoint complete. Editing a completed checkpoint returns it to incomplete. A student identifier and all five completed checkpoints enable final submission. Questions support retries and report both first-attempt correctness and current mastery.

The 13 encyclopedia articles also contain an interactive self-check and link into the relevant guided lab.

### Student use

Enter a name or instructor-assigned identifier plus an optional course/section. Progress is stored only in local browser storage for the current website origin and browser profile. Use **Download draft** to save a transferable JSON file; restore it using **Resume saved draft or submission** on the experiments page. Download completed submissions and a human-readable text report from **Review & submit**. Send through the course's approved submission channel (e.g., Canvas). This site does not submit anything automatically. On shared or public computers, download and preserve your work and reset the lab before leaving.

For evidence, use the 3D studio's **Save layout JSON**, which exports metric v2 layouts. The assessment checks basic JSON structure, required equipment counts, distinguishable station locations, and distinct recorded TCP observations where required. The configurable test-case check verifies a CSV header and at least four rows with consistent columns; the SPEL+ smoke-test pattern recognizes only the narrow Function main / Print string / Fend exercise. These checks do not verify correctness of student conclusions, real performance, actual safety or compilation. Files are included as small text attachments (up to 100 KB per file); larger images, reports, or RC+ project archives can be submitted separately per the instructor.

### Instructor use

Open **Instructor review** on the experiment page and import the student JSON. Review the original tasks, answers, written evidence, files and recalculated formative metrics. Assign 0–20 points for each of the five rubric criteria (100 points total), provide feedback, identify the reviewer and export the reviewed JSON. The review can also be printed. The suggested rubric bands are 18–20 strong evidence, 14–17 mostly meets, 10–13 partial, 0–9 insufficient. Instructor judgment determines final assessment. The site can be hosted on GitHub Pages without a backend; there is no login, secure exam mode, course roster, Canvas integration, central database, or authoritative gradebook. Submitted JSON and client-side scores are student-editable; treat them as formative evidence. Instructor review is local and works on one submission at a time; export it before leaving.

### V4 verification

- Automated Node tests: `node test_assessment.mjs` exercises all 20 knowledge checks, completion logic, layout/CSV/PRG validation, and import normalization. `node test_model.mjs` still passes the MuJoCo physics tests.
- Browser smoke test: completed all five checkpoints in Lab 1, retried an incorrect response, checked tasks, attached layout evidence, saved and reopened progress, exported a submission, imported as instructor, graded all five criteria and exported a 90/100 review; opened every checkpoint in Labs 2–4, exercised encyclopedia self-check, verified responsive mobile layout, and loaded the embedded MuJoCo engine. No page errors in final test.
- Physical robot, actual vision, PLC, moving conveyor or end-effector operations are not evaluated automatically. All physical operation requires separate instructor approval and model-specific procedures. Virtual assessment results never authorize operation.
