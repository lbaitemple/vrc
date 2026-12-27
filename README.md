# Virtual Robotic Cell Laboratory (VRCL) · v0.6.11

Temple-focused teaching prototype with a video-based component encyclopedia, 2D conceptual designer, guided labs, an independent SCARA robot programming studio as the primary simulator, a real MuJoCo 3D workcell studio as physics backup, and an Epson RC+ deployment lesson. Independent implementation inspired by the Virtual Power Lab educational workflow; the original VPL repository has not been modified.

## V6.11 — Floating live diagrams

Live read-only previews appear when related diagrams scroll out of view. They are synchronized to the existing model, not a separate simulation. Covered: Lab 0 SCARA (top and side views, joint changes, FK/IK target, sequence and trial records), Fundamentals (base TCP and transformed world coordinates), 2D conceptual designer (component arrangement), 3D robot programming studio (jogging, teaching, placement, I/O and program execution), and MuJoCo (equipment placement, joint actuation and physics demo).

On larger screens the preview sits to the right, below Read aloud, and the main controls have their own space. Smaller screens use a compact bottom preview. Use **Minimize** / **Expand**, **Original** to return to the interactive view, or **Keep live diagram visible** below the original model. The conceptual designer uses a compact bottom preview without resizing its original workspace. For IK, the teal target is a requested pose, not necessarily reachable; the purple TCP is the actual calculated pose. The live views follow applied robot commands and physics rather than moving a physical robot.

The existing student/teacher portal, Google Sheet data, Apps Script, Lab 0 ID and submission format are unchanged. For an existing GitHub Pages installation, use the V6.11 website-only patch and retain the working portal-config.js. See FLOATING_DIAGRAMS_UPDATE.md.

## Start the website

Extract the ZIP and open a terminal inside its root (the directory containing index.html).

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Select **Robot Programming Studio** for the primary programming and placement environment or **MuJoCo Backup** for contact physics. To identify a physical Epson model, use the separate local bridge described below. Do not double-click layout.html directly: browser ES modules and WebAssembly need HTTP(S). For GitHub Pages, copy the **contents of the archive** into a separate repository root and enable Pages from main / root. No npm install, build step, API key, browser cross-origin isolation, or CDN is required. The single-threaded MuJoCo 3.17.0 WebAssembly module and Three.js renderer are included under vendor/. A WebGL-capable browser is needed.

## V6.10: Lab 0 — SCARA foundation first

The former Lab 6, 4-DOF SCARA kinematics and physical relationships, is now **Lab 0 · Foundation · 60–90 minutes** and appears first. Students are encouraged to start there before Labs 1–5. Its stable identifier `scara-kinematics`, checkpoints, rubric and submission format are unchanged. Previously saved Lab 6 drafts, submissions, grades and URLs remain compatible. Existing lab numbering for Labs 1–5 is unchanged. The cross-university login and Return to Lab Home link remain included.

For public website updates, preserve the existing configured `portal-config.js` rather than replacing it with the blank example from a new archive. The Apps Script Assessment.gs and Rubrics.gs are synchronized with the Lab 0 metadata; existing V6.9 deployed scripts still accept the same lab ID and existing submissions without an immediate backend redeployment.

## V6.9: Cross-university email login + Google Sheets + optional AI grading

The **Student & teacher login** page opens a Google Apps Script portal with rostered email verification after you configure the deployment URL in portal-config.js. The private Google Sheet contains a Users roster (Google Email, Username, Role, Course, Active), Submissions (status, formative checks, suggested score, approved grade and feedback), and SubmissionData (normalized evidence). A one-time email code verifies the account; the roster determines student or teacher permissions. The instructor creates usernames and courses in the Users worksheet; never store passwords.

Students upload completed experiment JSON files and can view only their own approved results. Teachers review submissions for their course, score each of the five existing 20-point rubric criteria manually or via AI suggestions, revise scores and feedback, and approve grades. The gradebook, OpenAI key and script remain private. No key is needed for manual grading. OpenAI is used only after the teacher reviews/redacts a packet and consents. The original offline submission and instructor review are preserved.

See [Google Apps Script setup](google-apps-script/SETUP.md) and the included source files. Existing V6.8 owners should follow google-apps-script/UPGRADE.md: preserve the gradebook, add Auth.gs and AUTH_SECRET, authorize MailApp and deploy the updated code for permitted cross-domain access. The login page can be public but gradebook operations require an authenticated session. Do not make an older deployment public. GitHub Pages needs only the portal URL, never credentials.

## V6.7: order the experiment catalog by lab number

V6.7 sorted the experiment catalog by lab number. V6.10 uses that ordering with Labs 0–5.

## V6.6: navigate to the selected narration section

Changing **Listen to** now scrolls directly to the selected section heading, with an offset based on the actual floating Read aloud toolbar height. Selecting **Entire current page** returns to the introductory heading. Scrolling is smooth unless the browser requests reduced motion. The section selector remains usable while narration is playing: selecting a different section stops the old narration and navigates to the new section; press Play to listen. Section navigation also works without speech synthesis.

For a minimal update on an already deployed V6.5 site, replace only `narration.js` and hard-refresh. The full archive versions the JavaScript asset reference across all pages to prevent stale caches.

## V6.5: floating Read aloud controls

The shared audio toolbar stays at the top of the browser viewport once you scroll past it and returns to its normal position beneath the navigation bar when you scroll back up. The encyclopedia and experiment sticky sidebars are offset below the toolbar. In-page section anchors account for the toolbar height; small screens preserve all controls and permit internal scrolling if needed. The toolbar is hidden in printouts. The playback logic and voice requirements are unchanged.

For a minimal update on an already deployed V6.4 GitHub Pages site, replace `narration.css` and `narration.js`, then hard-refresh. The full V6.5 archive also updates every page's narration asset query version to help avoid older cached copies.

## V6.4: audio playback / read aloud

Every top-level lab page now has a shared **Read aloud** toolbar below the header: home, Fundamentals, encyclopedia and individual articles, all experiment checkpoints and catalog, SCARA kinematics, primary robot studio, MuJoCo backup, Epson guide, and hardware identification.

- **Play** reads the visible instructional text on the current page (or choose a section under **Listen to**). The current passage is outlined; progress indicates the current short passage.
- **Pause / Resume** stops and restarts the current short passage. **Stop**, **Back**, and **Next** control playback, not the robot or the simulator. Playback is always initiated by a click, never automatically.
- Set speaking speed and an available English browser voice. Settings are stored locally where storage is available. Voices depend on the browser and operating system; a local voice is preferred when available, but some platform voices may require internet service. No site-hosted audio files, API keys, or backend are needed.
- The reader captures visible text when started: headings, paragraphs, table rows, quiz options, checklist tasks and diagram explanations. It omits hidden content, navigation, code blocks, live logs, form values, uploaded instructor review content, and selected hardware/runtime/evidence tables. Open a collapsed section before pressing Play to include it. Change a home tab, robot studio pane, or encyclopedia catalog filter to stop and refresh narration.
- This uses browser speech synthesis, not recorded audio. Availability and pronunciation of symbols, acronyms, and equations vary with the voice; written content remains authoritative. If a browser cannot speak, the toolbar explains that the written lab remains available. The site does not transmit narration to a server of its own; online platform voices may use a vendor service.

## V6.3: Four-DOF SCARA kinematics (now Lab 0)

Open **Virtual experiments → 4-DOF SCARA kinematics and physical relationships**. This new foundation lab has five formative checkpoints and the same instructor rubric/submission system as the other experiments. The linked interactive model is also accessible directly from the home page and Fundamentals.

- The shared generic 650 mm model has L1 = 350 mm and L2 = 300 mm, H = 300 mm TCP reference height, and J3 slide travel = 0–200 mm downward. This is not calibrated Epson hardware.
- Rotate J1/J2/J4 (degrees) and translate J3 (millimeters). The two views update with the physical link configuration, slide, tool extension, and heading. FK displays the actual equations and substitutions, in the robot-base frame. The world example uses the default base at (−0.36, 0, 0.75) m and zero yaw.
- The worked example J1=0°, J2=90°, J3=50 mm, J4=−90°, tool extension=0 returns (X,Y,Z,U)=(350 mm, 300 mm, 250 mm, 0°). Try changing one joint at a time; compare ΔX/Y/Z/U.
- Inverse kinematics uses the same teaching joint limits as the programming studio. Test both feasible branches, apply a result and compare the FK residual. Try an unreachable target (700 mm, 0, 250 mm, 0°).
- Load the studio's original P0–P4 targets. Solve and record the approach/pick/place poses. The P1→P2 approach-to-pick Z change is 145 mm downward. The tool extension modifies TCP height.
- Record trials and download the CSV for Lab 0 checkpoints. A trial contains all four joints, four pose values, tool extension and radius. Data stays in the current browser until exported. Lab 0 checks the trial CSV against the teaching FK, verifies the baseline plus all four independent joint variations, and checks for the four expected pick/place TCP poses. The instructor still checks actual reasoning and experimental authenticity.

This is an independent virtual pose-geometry model; applying a pose does not plan a continuous path, model forces, check collisions, verify physical accuracy or issue hardware commands.

## V6.2: robotic cell fundamentals and design progress

Start with **Fundamentals & progress** from the home page or navigation. This new lesson explains what makes up a robotic cell, X/Y/Z/U and joint coordinates, cell/world versus robot-base versus tool/TCP frames, physical engineering quantities (millimeters, meters, degrees, radians, seconds, Hz, kg, N, N·m, volts, amps, watts, pressure, tolerance and production rate), and the distinction between model results and actual equipment specifications. Interactive pose and frame conversion uses the same forward frame transform as the primary simulator; practice inputs do not modify studio projects. The component layout schematic and calculators are educational estimates.

### Document an evolving design

1. Open **Fundamentals → Design notebook**. Enter your project/team, task, part dimensions and masses, desired footprint, cycle time and placement tolerance. Use a numeric value in the footprint/cycle target fields; their units are already specified.
2. In **Robot Programming Studio**, name the project and select **Capture design revision** to record a baseline. This includes equipment count, yaw-aware world XY bounding rectangle, model reach, point totals and IK reach checks, radial target extent and teaching build errors.
3. Modify your layout or taught points, build and test. Capture another revision; if a matching program has finished, its virtual cycle time and proxy-overlap count are included. A changed configuration, incomplete or missing run leaves run metrics blank. A finished program is not itself proof of successful part transfer.
4. Open the notebook and choose the baseline and candidate to compare both values and differences. Add revision notes and mark milestones documented only after writing evidence. Compare captured dimensions and cycle time with entered requirements. If the notebook is open in another tab, changes propagate through browser storage.
5. Download **Export notebook JSON** for all requirements, milestones, and captures, or **Export comparison CSV** for the selected pair. Import a notebook on another browser or machine to continue. The same site origin shares one local notebook; there is no cloud sync or account. Keep separate notebooks for different designs by exporting and starting a new notebook. Save the original project and run evidence separately: notebook snapshots contain metrics, not the complete geometry or source program.

The rectangle describes placed equipment only; it excludes swept volumes, operational clearance and formal safeguarding. Generic IK reach and overlap proxies cannot establish safety. Actual load, accuracy, repeatability, accepted cycle time and equipment layout must be measured and reviewed independently. The conceptual Cell Designer remains a pixel-based sketch; use the metric studios for measured layout.

## V6.1: Cartesian coordinate learning guide

In Robot Programming Studio, open **Jog / Teach** or **Points**. The four labels now state the units, and **Explain X / Y / Z / U with a live diagram** shows the currently measured virtual TCP or selected taught point in top and side views. The Points table explicitly labels X/Y/Z in millimeters and U in degrees. Optionally enable **Robot-base axes (X/Y/Z)** in the 3D view: red X, green Y, blue Z.

- **X/Y:** horizontal TCP coordinates relative to the virtual robot's base frame.
- **Z:** height above the virtual base plane; increasing J3 (downward slide) lowers Z.
- **U:** TCP orientation about the positive Z axis; 0° points along +X, +90° points along +Y in the teaching convention.
- The default P1 (460, -200, 250, 0°) and P2 (460, -200, 105, 0°) have the same horizontal position and orientation; P2 is 145 mm lower.
- Virtual base coordinates use millimeters; the workcell world uses meters, and actual Epson reference/tool coordinates require independent teaching and verification. The forward kinematic relationships shown are those of the generic teaching model, not a physical robot calibration.

## V6: automatic Epson robot identification

This edition preserves the V5 primary kinematic programming studio, MuJoCo physics backup, encyclopedia, five experiments and student assessment. It adds a **read-only, optional local Windows hardware bridge** for the installed Epson RC+ API. It does not operate the robot or upload a program. A local API session can affect controller ownership/connection; only use this prototype with an instructor-approved idle dedicated controller, with other controller sessions closed. Never use it during production or an active task.

### Local Windows installation

1. Extract this ZIP to a local folder on the designated Windows lab PC. Install Python 3, a compatible Epson RC+ 7.0 or 8.0 installation, and confirm that the RC+ API option/software key is enabled for the controller. Windows PowerShell 5.1 (.NET Framework) is required. Do not download or copy an untrusted DLL; use the installed vendor library.
2. Following the laboratory's approved procedure, connect the controller's development-PC USB port, configure its USB profile in RC+ under PC-to-controller communications and verify that this is the intended physical controller. Close other controller sessions and ensure no task or movement is active. The bridge does not attempt to reverse-engineer USB, enumerate arbitrary USB devices, change controller configuration, or bypass passwords. If authentication is needed, use the approved RC+ setup; this bridge does not accept credentials.
3. In the extracted site's root, run:

```powershell
py -3 bridge\serve.py
```

Alternatively double-click `bridge\start_bridge.bat`. The server binds to 127.0.0.1 only; open the printed local address, typically http://127.0.0.1:8000/hardware.html. If the expected installed DLL cannot be found, or several versions exist, explicitly pass the correct installed .NET Framework DLL:

```powershell
py -3 bridge\serve.py --api-dll "C:\path\to\RCAPINt2.dll"
```

- RC+ 8.0: the vendor program folder contains `API\Assembly\net462\RCAPINt2.dll`. Do not use the .NET 6 version with Windows PowerShell 5.1.
- RC+ 7.0: the vendor installation contains `EXE\RCAPINet.dll`. The correct installed library and controller option are required.
- If the installed API requires 32-bit Windows PowerShell, add `--x86` (on 64-bit Windows). If script execution is blocked by institutional policy, have lab IT review and authorize the script. The launcher does not override ExecutionPolicy. No Epson software is bundled.
- If port 8000 is already occupied, choose `--port 8001` and open the address printed by the bridge.

4. Open **Physical robot identification** (or expand the identification section in the programming studio). Verify the bridge status, confirm the idle/instructor approval checkbox, and select **Detect robot (read only)**. If one configured USB profile exists it is selected automatically; if multiple exist choose the intended profile. Robot number defaults to 1. The bridge reads the configured USB connection and queries the vendor API for this robot number. It rejects a virtual or nonmatching connection. It reports the exact model string, type, robot number, name and serial when available, and the timestamp. It releases its API instance when finished. This is a snapshot, not a continuous connected-state indicator.
5. Compare the API-reported model with the actual robot's nameplate and approved documentation. If the model family/reach is recognized, click **Apply teaching profile**. Existing project, layout and points are retained when applying inside the studio; changing profile can make points unreachable. The exact hardware model is recorded separately from the approximate virtual profile. Save the project and re-teach/check points. An unmapped model displays its name without changing the profile.
6. **Export identification report** saves a JSON snapshot. It can include a serial number; handle under lab policy. The studio's project and run evidence save a compact model-recognition summary (without serial). A static GitHub Pages site can import the JSON snapshot; imported data is not an independently verified live connection. For live identification run the full local site on the RC+ Windows PC. Browser-to-USB and cross-origin access to the bridge are intentionally not supported.

### Demo before using hardware

On macOS, Linux, or Windows, from the website root run:

```bash
python3 bridge/serve.py --demo
```

On Windows `py -3 bridge\serve.py --demo` also works. Open http://127.0.0.1:8000/hardware.html. The examples are **explicitly simulated** — robot 1 reports GX8-A652S, robot 2 reports an unsupported six-axis VT6L, and robot 3 reports GX4-A251S. A demo report is always labeled DEMO and never contacts the vendor API. Use it to test the UI, matching, unknown-model fallback, profile application, export and import.

### Known teaching profile mappings

The catalog maps the following documented arm-length model stems (including compatible letter option suffixes). These are conceptual SCARA profiles, not calibrated exact Epson kinematic models. Geometry, stroke, joint constraints, maximum speeds, payload/inertia verification, mounting orientation and safety must be independently validated. See the actual Epson documentation for the complete model designation. Other SCARA, six-axis and Cartesian models can be identified if the vendor API reports them, but no teaching profile is silently substituted.

| Model stems | Catalog reach class (mm) | Nominal maximum payload class (kg) |
|---|---:|---:|
| GX4-A251 / A301 / A351 | 250 / 300 / 350 | 4 |
| GX8-A452 / A552 / A652 | 450 / 550 / 650 | 8 |
| T3-B401 | 400 | 3 |
| T6-B602 | 600 | 6 |
| LS3-B401 | 400 | 3 |
| LS6-B502 / B602 / B702 | 500 / 600 / 700 | 6 |

References:
- [Epson RC+ 8.0 API manual](https://files.support.epson.com/far/docs/rc_pl_api80.pdf), especially installation, Connect, GetConnectionInfo, GetCurrentConnectionInfo, GetRobotInfo, and Dispose.
- [Epson RC+ 7.0 API manual](https://files.support.epson.com/far/docs/epson_rc_pl_7.0_api_manual-rc700a_rc90_t%28r19%29.pdf).
- [GX4 specification sheet](https://files.support.epson.com/far/docs/scara_gx4_robot_specification_sheet_cpd-62177_final.pdf); [GX8 550 mm product data](https://epson.com/For-Work/Robots/SCARA/GX8-SCARA-Robot---550mm/p/RGX8-A552SSTD).
- [T-B series manual](https://files.support.epson.com/far/docs/e_T-B_Robot_r2.pdf); [LS3-B / LS6-B manual](https://files.support.epson.com/far/docs/epson_ls3-b_%26_ls6-b_robot_manual_%28r7%29.pdf).

### Scope, security, and testing

The bridge serves only the local copy of VRCL over loopback, accepts only validated integer connection/robot selections and an explicit acknowledgment, rejects foreign origins and hosts, has no CORS allowance and no arbitrary hardware-command endpoint. It invokes a fixed Windows PowerShell script with the installed vendor DLL selected at launch. Identification uses the documented API connection and information methods, and does not send movement, motor, I/O, upload, project/configuration or safety commands. The script uses no proprietary binary redistribution. Protect the local PC and the extracted files, and stop the bridge (Ctrl+C) when done. The acknowledgment is a classroom workflow check, not a safety-rated interlock.

Node tests check 12 catalog profiles, unknown models, report validation and existing simulation and assessment functions; the Python test uses explicit demo responses and checks POST validation and foreign-origin denial. Browser tests verified demo detection, profile selection, unsupported-model rejection, and report import into a plain static site. **The real Windows/RC+ API path has not been executed or validated against a connected Epson controller**, because the development environment has no Windows RC+ installation or robot. The first physical test must be performed with the lab instructor and idle hardware; compare reported model with its nameplate and investigate any API/license/connection failure rather than treating it as a successful match.

```bash
node test_hardware.mjs
python3 bridge/test_bridge.py
node test_robot.mjs
node test_assessment.mjs
node test_model.mjs
```

## V5: primary programming studio

Open **Robot Programming Studio** (robot-studio.html). This is an original browser-based teaching environment, not a recreation of Epson's proprietary interface, compiler, controller or software. No physical controller is connected.

- **Project:** choose the generic 650 mm SCARA or reach-inspired GX4-350, GX8-650 and T6-B profiles; edit the name and vertical tool extension. Save/open the independent JSON project. The published reach classes and payload ratings are not a validated geometry; all kinematic link lengths, joint limits, stroke and timing assumptions are generic.
- **3D cell:** use perspective/top/fit, adjust metric equipment placement and dimensions, add/remove modeled components; export/import metric JSON. This matches the backup studio's equipment placement datum. The exchange does not transfer a controller, full robot model, motion program or calibrated points.
- **Robot manager:** jog four SCARA joints, or enter a base-frame Cartesian target (X,Y,Z millimeters, U degrees). Teach, edit, test and delete named P0–P999 point records, export CSV. This is not the native Epson points format.
- **Program editor:** type a supported SPEL+-style teaching program or load the virtual pick-and-place and I/O sorting examples. Build provides line-specific diagnostics; run/pause/resume/step/stop and toggle breakpoints by line number. Unsupported statements are rejected.
- **Supported statements:** one Function main / Fend; Go, Move, Jump with named points; Motor On/Off (simulated), Power Low/High, Speed, Accel, SpeedS, AccelS; Wait seconds or Wait Sw(n) = On/Off; If Sw(n) = On/Off Then, Else, EndIf; On/Off n; Print a quoted string. Motor/power are virtual flags only. The simple dynamics-free runtime uses joint interpolation or sampled IK; Jump uses a gate path at upper Z. AccelS is recorded but not physically applied. Timing is illustrative. Virtual input waits time out at 30 virtual seconds.
- **Virtual I/O:** input 1 simulates part presence. Output 1 closes/opens the teaching gripper; a modeled part is attached only within a 45 mm TCP proximity tolerance, with no gravity/force model. Input 2 and outputs 2/3 demonstrate a sorting decision.
- **Run monitor:** estimated elapsed virtual time, executed lines, overlap warnings and logs. Proxy checks use simplified sampled centerline/box overlap and exclude fixture, tray and part; no swept-volume/contact or safety guarantee. Export the full trace CSV and compact JSON run evidence for Lab 5. The source .prg export is a draft for review only, never a hardware-ready file.
- **Backup:** use MuJoCo Backup for rigid-body contacts, actuator response, gravity and MJCF export. The backup model is independent and has its original generic geometry, so motion, points and timing do not transfer exactly.
- **External:** actual Epson RC+ software is required for OEM code compilation, licensed options, hardware project management, calibrated models/points, actual controller download/operation, vision, force, conveyor tracking, multitasking and real I/O/safety. Refer to the exact controller's documentation and approved Temple lab procedures.

Official reference manuals: [Epson RC+ 8.0 User's Guide](https://files.support.epson.com/far/docs/epsonrc_pl_usersguide80.pdf) and [SPEL+ Language Reference (RC800)](https://files.support.epson.com/far/docs/spel_pl_ref80_rc800.pdf). This implementation was not validated on a physical Epson controller.

Run core tests with Node.js (no dependency install required):

```bash
node test_robot.mjs
node test_model.mjs
node test_assessment.mjs
```

## Student workflow (MuJoCo backup and supervised Epson laboratory)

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

Open **Virtual experiments** on the main navigation. Six labs now have five ordered checkpoints each:

0. Four-DOF SCARA kinematics — joint and Cartesian relationship, FK, IK, pick/place poses and physical frame conversion.
1. Pick-and-place workcell — requirements, part/tool selection, metric layout, two virtual TCP observations and throughput assessment.
2. Sensor-based sorting — input requirements, two-destination layout, finite-state machine/I/O, CSV test traces, capacity assessment.
3. Vision-guided inspection — sampling calculation, camera/workcell layout, result handshake, synthetic confusion-matrix metrics, actual inspection validation plan.
4. Epson RC+ programming and integration — hardware identification, virtual non-motion SPEL+ exercise (or honest offline review), point plan, virtual test evidence, supervised physical readiness report.
5. Virtual robot programming and commissioning — project setup, taught points, motion programming and debugging, completed virtual I/O pick-and-place evidence, physics backup and actual verification plan.

Each checkpoint includes the manufacturing challenge and goal, explicit tasks, relevant encyclopedia/studio links, a multiple-choice or numerical knowledge check, a written response, an evidence upload where appropriate, and an instructor rubric criterion. The student must check all tasks, write an evidence response, master the knowledge check, and pass any structural evidence requirement before marking the checkpoint complete. Editing a completed checkpoint returns it to incomplete. A student identifier and all five completed checkpoints enable final submission. Questions support retries and report both first-attempt correctness and current mastery.

The 13 encyclopedia articles also contain an interactive self-check and link into the relevant guided lab.

### Student use

Enter a name or instructor-assigned identifier plus an optional course/section. Progress is stored only in local browser storage for the current website origin and browser profile. Use **Download draft** to save a transferable JSON file; restore it using **Resume saved draft or submission** on the experiments page. Download completed submissions and a human-readable text report from **Review & submit**. Send through the course's approved submission channel (e.g., Canvas). This site does not submit anything automatically. On shared or public computers, download and preserve your work and reset the lab before leaving.

For evidence, use the 3D studio's **Save layout JSON**, which exports metric v2 layouts. The assessment checks basic JSON structure, required equipment counts, distinguishable station locations, and distinct recorded TCP observations where required. The configurable test-case check verifies a CSV header and at least four rows with consistent columns; the SPEL+ smoke-test pattern recognizes only the narrow Function main / Print string / Fend exercise. These checks do not verify correctness of student conclusions, real performance, actual safety or compilation. Lab 5 adds structural checks for the primary studio project and reported virtual pickup/release and completed-run evidence, not authenticity or safety validation. Files are included as small text attachments (up to 100 KB per file); larger images, reports, or RC+ project archives can be submitted separately per the instructor.

### Instructor use

Open **Instructor review** on the experiment page and import the student JSON. Review the original tasks, answers, written evidence, files and recalculated formative metrics. Assign 0–20 points for each of the five rubric criteria (100 points total), provide feedback, identify the reviewer and export the reviewed JSON. The review can also be printed. The suggested rubric bands are 18–20 strong evidence, 14–17 mostly meets, 10–13 partial, 0–9 insufficient. Instructor judgment determines final assessment. The site can be hosted on GitHub Pages without a backend; the original local review mode does not require login, a roster, an online database or an authoritative gradebook; the optional V6.9 portal is described above. There is no secure exam mode or Canvas integration. Submitted JSON and client-side scores are student-editable; treat them as formative evidence. Instructor review is local and works on one submission at a time; export it before leaving.

### V4 verification

- Automated Node tests: `node test_assessment.mjs` exercises all 20 knowledge checks, completion logic, layout/CSV/PRG validation, and import normalization. `node test_model.mjs` still passes the MuJoCo physics tests.
- Browser smoke test: completed all five checkpoints in Lab 1, retried an incorrect response, checked tasks, attached layout evidence, saved and reopened progress, exported a submission, imported as instructor, graded all five criteria and exported a 90/100 review; opened every checkpoint in Labs 2–4, exercised encyclopedia self-check, verified responsive mobile layout, and loaded the embedded MuJoCo engine. No page errors in final test.
- Physical robot, actual vision, PLC, moving conveyor or end-effector operations are not evaluated automatically. All physical operation requires separate instructor approval and model-specific procedures. Virtual assessment results never authorize operation.
