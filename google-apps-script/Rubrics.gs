// Generated from the V6.10 lab criteria. Instructor-owned trusted rubric.
const VRCL_RUBRICS = {
  "pick-place": {
    "title": "Pick-and-place workcell",
    "number": 1,
    "requirement": "A customer needs a tabletop robot cell that transfers a 0.25 kg plastic part from an input tray to a separate output fixture at a rate of at least 10 parts/min. The proposed cell must fit a 1.4 m × 0.85 m workbench (excluding external safeguarding). Use the generic SCARA model to investigate concept feasibility, then identify what must be verified on the actual Epson model.",
    "steps": [
      {
        "id": "requirements",
        "title": "Define the manufacturing requirements",
        "prompt": "Record the requirements, your cycle-time calculation, units, assumptions and at least three other measurable design constraints.",
        "tasks": [
          "Read the problem statement and identify the part mass, target production rate and bench envelope.",
          "Calculate the maximum allowable average cycle time.",
          "List at least three constraints beyond throughput (e.g., part geometry, repeatability, tool load, access)."
        ],
        "rubric": "Requirements and calculations: measurable requirements, correct units, throughput calculation and design constraints.",
        "knowledge": {
          "type": "number",
          "prompt": "What is the maximum average cycle time for 10 parts/min, in seconds per part?",
          "answer": 6,
          "unit": "s/part",
          "tolerance": 0.02,
          "feedback": "There are 60 seconds in a minute. Divide 60 by the target production rate."
        },
        "artifact": null
      },
      {
        "id": "selection",
        "title": "Select the components",
        "prompt": "Write your bill of materials (component, function, reason for selection). Explain why you selected your gripper, and how you will verify total payload and reach.",
        "tasks": [
          "Review the Epson SCARA and six-axis models in the encyclopedia.",
          "Compare a mechanical and vacuum gripper using workpiece surface and shape.",
          "List the selected robot category, end effector, input tray, output fixture, bench and conceptual guarding. Identify missing datasheet information."
        ],
        "rubric": "Component selection: justified robot, tool, presentation equipment and meaningful spec verification.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which mass must be included when checking robot payload?",
          "options": [
            "Only the workpiece",
            "Workpiece plus tool, adapter and relevant moving accessories",
            "Only the tool",
            "The workbench and guarding"
          ],
          "answer": 1,
          "feedback": "Robot load assessment includes the workpiece and attached tooling; check the exact model’s load and inertia limits."
        },
        "artifact": null
      },
      {
        "id": "layout",
        "title": "Build the metric cell layout",
        "prompt": "Explain the location of the robot base, input and output stations, part, and guarding. State the actual measurements and clearances still needed. A schematic guard is not a validated safe design.",
        "tasks": [
          "Open the 3D studio. Start with the example or an empty cell. Add a workbench, generic SCARA, input tray, separate output fixture, test part and indicative guarding.",
          "Place the robot on the bench, use XY/Z/yaw to arrange equipment, and review top and perspective views. Record mounting datum and coordinate assumptions.",
          "Save the layout JSON from the studio. Attach it here; revise the concept if the equipment checklist fails."
        ],
        "rubric": "Metric layout: appropriate component set, clear datum, logical placement, dimensions and documented clearance limitations.",
        "knowledge": {
          "type": "choice",
          "prompt": "The studio uses which coordinate reference for the equipment layout?",
          "options": [
            "Image pixels",
            "World coordinates in meters, with the equipment base center and Z up",
            "Motor encoder counts",
            "Epson taught-point coordinates"
          ],
          "answer": 1,
          "feedback": "The exported metric layout uses a world datum. Physical Epson points must be independently taught and verified."
        },
        "artifact": {
          "kind": "layout",
          "title": "Attach your exported metric MuJoCo layout (.json)",
          "required": {
            "robot": 1,
            "table": 1,
            "part": 1,
            "guard": 1
          },
          "stations": 2,
          "points": 0
        }
      },
      {
        "id": "simulation",
        "title": "Investigate robot motion in MuJoCo",
        "prompt": "Record both virtual TCP positions (mm), the corresponding joints, simulated contact observations and whether the two process locations appear approachable. Describe limitations.",
        "tasks": [
          "Reopen your saved metric JSON in the 3D studio. Run physics and adjust the four joint targets. Observe current joint values and the world TCP coordinates.",
          "Record two different virtual TCP observations using Record virtual TCP. Compare their positions with your intended input and output stations. If a target cannot be approached, explain why or revise the layout.",
          "Inspect contact pairs. Save the layout JSON again after recording the two distinct observations; attach it here."
        ],
        "rubric": "Simulation evidence: at least two distinct TCP observations, interpretation of contacts, and honest analysis of limitations.",
        "knowledge": {
          "type": "choice",
          "prompt": "If MuJoCo reports zero active contacts, what has been established?",
          "options": [
            "The entire physical cell is certified safe",
            "The real Epson path is collision-free",
            "No active modeled dynamic contacts at that instant; further validation is required",
            "All static equipment clearances are verified"
          ],
          "answer": 2,
          "feedback": "An instantaneous simplified-model contact count is not proof of reachability, swept-volume clearance, or safety."
        },
        "artifact": {
          "kind": "layout",
          "title": "Attach your exported metric MuJoCo layout (.json)",
          "required": {
            "robot": 1
          },
          "stations": 0,
          "points": 2
        }
      },
      {
        "id": "assessment",
        "title": "Evaluate throughput and submit your design",
        "prompt": "Provide your cycle-time breakdown, estimated parts/min, whether the 10 parts/min target is met, suggested improvement, and qualification/validation plan.",
        "tasks": [
          "Estimate a task cycle from your proposed approach, pick, transfer, place and return. State timing assumptions; do not treat generic joint simulation time as measured production time.",
          "Compare your estimated production rate with the requirement. Identify the bottleneck and one practical design improvement.",
          "Review the physical placement worksheet and the Epson deployment workflow. List what must be checked by the instructor before physical operation."
        ],
        "rubric": "Engineering evaluation: correct cycle-rate interpretation, bottleneck analysis, limitations and an actionable validation plan.",
        "knowledge": {
          "type": "number",
          "prompt": "If an estimated cycle requires 5.5 seconds per part, what is its theoretical production rate, to one decimal place?",
          "answer": 10.9090909,
          "unit": "parts/min",
          "tolerance": 0.12,
          "feedback": "The ideal estimate is 60 divided by 5.5; actual throughput may be lower because of delays and reliability."
        },
        "artifact": null
      }
    ]
  },
  "sorting": {
    "title": "Sensor-based sorting cell",
    "number": 2,
    "requirement": "A conveyor supplies one part every 8 seconds. A part-presence signal indicates arrival; an external classification result identifies Type A or B. A robot must direct each part to the appropriate bin, handle missing or uncertain data, and target at least 7.5 parts/min. Sensors, belt movement and automatic sorting are not implemented in the current MuJoCo model; validate their proposed logic separately.",
    "steps": [
      {
        "id": "requirements",
        "title": "Analyze part flow and sensing",
        "prompt": "Describe the part flow, sensors needed, classification source, target throughput and strategy for unclassified parts.",
        "tasks": [
          "Read the customer brief. Identify the input, two output types, arrival interval and throughput target.",
          "Review photoelectric sensor and conveyor articles. Distinguish part-presence detection from classification.",
          "Document what happens if there is no classification result or an unknown type."
        ],
        "rubric": "Requirements: clear material flow, sensor/classification distinction, nominal rate and exceptional conditions.",
        "knowledge": {
          "type": "number",
          "prompt": "If one part arrives every 8 seconds, what is the nominal arrival rate?",
          "answer": 7.5,
          "unit": "parts/min",
          "tolerance": 0.03,
          "feedback": "Arrival rate is 60 seconds/minute divided by 8 seconds/part."
        },
        "artifact": null
      },
      {
        "id": "layout",
        "title": "Lay out the conveyor and two destinations",
        "prompt": "Record the input position, two different destination locations, sensor detection location, and why the robot can be investigated from this placement.",
        "tasks": [
          "Open the 3D studio. Place the robot, bench, conveyor, sensor, indicative guarding, and two separate trays or fixtures labeled Type A and Type B.",
          "Use the inspector to give each destination a unique name, verify coordinates and describe access.",
          "Export your metric layout JSON and attach it."
        ],
        "rubric": "Layout: correctly positioned transport, sensor, distinct output stations and appropriate spatial reasoning.",
        "knowledge": {
          "type": "choice",
          "prompt": "What does a typical photoelectric part-presence sensor provide?",
          "options": [
            "A complete 3D robot trajectory",
            "A signal indicating an object at the sensing region",
            "A safety certification",
            "A full quality classification of every part"
          ],
          "answer": 1,
          "feedback": "A discrete presence sensor does not necessarily classify the workpiece or provide exact robot coordinates."
        },
        "artifact": {
          "kind": "layout",
          "title": "Attach your exported metric MuJoCo layout (.json)",
          "required": {
            "robot": 1,
            "table": 1,
            "conveyor": 1,
            "sensor": 1,
            "guard": 1
          },
          "stations": 2,
          "points": 0
        }
      },
      {
        "id": "control",
        "title": "Develop the control sequence",
        "prompt": "Write your state transition table (current state | input/condition | next state | output), I/O list, and handling of late/unknown classification and robot faults.",
        "tasks": [
          "Sketch states WAIT_PART, WAIT_CLASS, REQUEST_PICK, WAIT_DONE, SORT_COMPLETE and FAULT/UNKNOWN. Identify transition conditions and timeouts.",
          "List the signal names and direction between presence sensor, classification source, PLC and robot controller.",
          "Document reset/recovery as an instructor-reviewed process. Do not use ordinary PLC logic as a substitute for safety-rated controls."
        ],
        "rubric": "Control design: coherent FSM, I/O signals, handshake, timeout and fault behavior.",
        "knowledge": {
          "type": "choice",
          "prompt": "The robot receives a pick request but never returns completion. What should the conceptual sequence include?",
          "options": [
            "Assume success and move the next part",
            "A defined timeout/fault state and approved recovery",
            "Ignore the missing signal indefinitely",
            "Bypass all protective devices"
          ],
          "answer": 1,
          "feedback": "A missing expected status must have a defined fault response. Recovery of physical equipment follows the approved procedure."
        },
        "artifact": null
      },
      {
        "id": "tests",
        "title": "Test the logic with trace cases",
        "prompt": "Explain your test results, discrepancies and remaining checks in the Epson/PLC environment. The CSV may be created in a spreadsheet and exported.",
        "tasks": [
          "Trace at least four cases: Type A, Type B, no classification, and robot-completion timeout.",
          "Use one row per trial; record input/event, expected destination/state, actual result from your trace, and pass/fail.",
          "Jog the generic robot in the MuJoCo studio to investigate reach toward both destinations if practical. Identify contact/clearance limitations."
        ],
        "rubric": "Verification: four meaningful trace cases, expected versus observed outcomes, pass/fail and clear limitations.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which case specifically checks that the system does not assume a destination when classification is missing?",
          "options": [
            "A valid Type A part",
            "A valid Type B part",
            "No classification or unknown type",
            "The normal cycle only"
          ],
          "answer": 2,
          "feedback": "The unknown-class case exercises the exception path and prevents unjustified sorting."
        },
        "artifact": {
          "kind": "csv",
          "title": "Attach a CSV test-case table with header and at least four trial rows"
        }
      },
      {
        "id": "evaluation",
        "title": "Assess production performance",
        "prompt": "Report estimated processing time, ideal capacity, whether the demand is met, handling of a backed-up queue, and a verification plan.",
        "tasks": [
          "Estimate the complete handling cycle and compare it with the 8-second arrival interval.",
          "Discuss buffering and what happens when processing takes longer than arrival.",
          "Identify checks needed on actual conveyor tracking, PLC interface and Epson controller before deployment."
        ],
        "rubric": "Performance assessment: correct capacity comparison, bottleneck, buffer reasoning and model-specific validation.",
        "knowledge": {
          "type": "number",
          "prompt": "If the complete processing cycle is 9 seconds per part, what is theoretical robot capacity, to one decimal place?",
          "answer": 6.666667,
          "unit": "parts/min",
          "tolerance": 0.12,
          "feedback": "60 ÷ 9 ≈ 6.7 parts/min, below the 7.5 parts/min arrival rate."
        },
        "artifact": null
      }
    ]
  },
  "vision": {
    "title": "Vision-guided inspection cell",
    "number": 3,
    "requirement": "A robot presents plastic parts to a camera inspection station. The camera should identify a 1 mm visible defect within an approximately 100 mm field of view. Accepted and rejected parts are placed in separate destinations. Plan the camera, lighting and calibration. The current studio renders camera geometry only; image acquisition and classification are evaluated using a proposed test protocol and supplied synthetic observations.",
    "steps": [
      {
        "id": "requirements",
        "title": "Define imaging requirements",
        "prompt": "Report FOV, assumed pixels across smallest defect, pixel estimate, lighting concept, and limitations. Use the actual hardware specifications if available.",
        "tasks": [
          "Read the camera and workpiece encyclopedia articles. Define the defect and acceptance criteria.",
          "Assume a teaching target of at least 3 pixels across a 1 mm defect. Estimate required horizontal image pixels across a 100 mm field.",
          "Discuss why lighting, optics, focus, calibration and contrast still matter."
        ],
        "rubric": "Inspection requirements: numerical sampling estimate, justified quality criteria and practical optical limitations.",
        "knowledge": {
          "type": "number",
          "prompt": "With the 3 pixels/mm teaching target, how many horizontal pixels are needed across 100 mm?",
          "answer": 300,
          "unit": "pixels",
          "tolerance": 0.1,
          "feedback": "Multiply the required sampling (3 pixels/mm) by the horizontal field (100 mm). Actual detectability also depends on optics and contrast."
        },
        "artifact": null
      },
      {
        "id": "layout",
        "title": "Build the inspection workcell",
        "prompt": "Record camera station position and approximate working distance, inspection fixture, accepted/rejected bins, and what physical calibration must be verified.",
        "tasks": [
          "Place the generic SCARA, workbench, camera station, one or more fixtures, accepted and rejected destinations, a test part and indicative guarding.",
          "Choose a camera viewing direction, working distance and lighting position concept. Camera geometry is schematic.",
          "Use the top and perspective views; export and attach the metric layout JSON."
        ],
        "rubric": "Layout: camera, fixtures and destinations clearly positioned; viewing access and calibration strategy identified.",
        "knowledge": {
          "type": "choice",
          "prompt": "What establishes the relation between camera measurements and a robot coordinate frame?",
          "options": [
            "Screen resolution alone",
            "Camera/robot calibration using reference points and an appropriate geometric transform",
            "A generic MuJoCo XML export",
            "The part color alone"
          ],
          "answer": 1,
          "feedback": "A camera-to-robot transform requires calibration and independent verification."
        },
        "artifact": {
          "kind": "layout",
          "title": "Attach your exported metric MuJoCo layout (.json)",
          "required": {
            "robot": 1,
            "table": 1,
            "camera": 1,
            "part": 1,
            "guard": 1
          },
          "stations": 2,
          "points": 0
        }
      },
      {
        "id": "logic",
        "title": "Define inspection and classification logic",
        "prompt": "Describe trigger/result handshake, acceptance policy, treatment of unknown/timeout results and calibration verification.",
        "tasks": [
          "Write the sequence: part in inspection pose, stable/ready, trigger image, await result, classify, route, report completion.",
          "List the communication signals and expected outcomes. Distinguish PASS, FAIL and UNKNOWN/timeout.",
          "Plan calibration and a verification procedure using independent reference points and known accepted/rejected samples."
        ],
        "rubric": "Integration: traceable inspection sequence, signal handling, uncertainty and calibration plan.",
        "knowledge": {
          "type": "choice",
          "prompt": "If the inspection result is missing or indeterminate, which design decision is best?",
          "options": [
            "Treat it as a guaranteed pass",
            "Define an explicit unknown/hold or reject review path",
            "Skip calibration and continue",
            "Assume the camera sees every defect"
          ],
          "answer": 1,
          "feedback": "Unknown results must have a defined policy; they are not evidence of a good part."
        },
        "artifact": null
      },
      {
        "id": "metrics",
        "title": "Evaluate inspection quality",
        "prompt": "Show TP, FP, TN, FN with labels, defect recall, false-accept proportion among defective parts, and an interpretation of the tradeoff. Units or percentages must be clear.",
        "tasks": [
          "Use this synthetic trial dataset: 80 truly good parts (76 accepted, 4 rejected), 20 truly defective parts (18 rejected, 2 accepted). Treat defective as the positive class.",
          "Build a 2×2 confusion matrix with actual condition and inspection outcome. Compute defect recall and false-accept proportion among defective parts.",
          "Explain the impact of false acceptance versus false rejection and why real sample trials are necessary."
        ],
        "rubric": "Inspection metrics: correct confusion matrix, calculations, interpretation and transparent source of synthetic data.",
        "knowledge": {
          "type": "number",
          "prompt": "What is defect recall (percentage of the 20 defective parts correctly identified) in percent?",
          "answer": 90,
          "unit": "%",
          "tolerance": 0.1,
          "feedback": "Defect recall is TP/(TP+FN) = 18/20 = 90%. The values are synthetic, not measured in this web lab."
        },
        "artifact": null
      },
      {
        "id": "evaluation",
        "title": "Propose validation and improvement",
        "prompt": "Write the validation plan with sample conditions, measures, proposed acceptance rules and how you would respond to a failed validation.",
        "tasks": [
          "Specify a sample set spanning good, defective, orientation, lighting and surface variation.",
          "Define repeatability, calibration-error and inspection-latency checks, and target acceptance criteria.",
          "Summarize the design and evidence, limitations of the teaching simulator, and the next Epson RC+ / real-camera experiment."
        ],
        "rubric": "Validation plan: representative test cases, acceptance criteria, error sources and model-specific implementation steps.",
        "knowledge": {
          "type": "choice",
          "prompt": "What is necessary to claim that a real camera inspection meets the requirement?",
          "options": [
            "The camera object appears in MuJoCo",
            "A synthetic example has good accuracy",
            "Independent tests on representative real parts with calibrated hardware and documented conditions",
            "A video demonstration alone"
          ],
          "answer": 2,
          "feedback": "A camera footprint and synthetic results are educational evidence, not proof of real inspection performance."
        },
        "artifact": null
      }
    ]
  },
  "epson": {
    "title": "Epson RC+ programming and integration",
    "number": 4,
    "requirement": "Use the Epson RC+ environment supported by the lab’s installed robot. First prepare a non-motion program in a virtual controller, then plan a five-point pick-and-place program in simulation. Produce a deployment readiness report. Physical operation is optional for this online assessment and may occur only under the lab’s approved instructor-supervised procedure.",
    "steps": [
      {
        "id": "hardware",
        "title": "Identify robot hardware and software",
        "prompt": "Record model/controller/version (or unknown if not yet provided), tool, known peripherals, and outstanding information to request.",
        "tasks": [
          "Read the Epson robot encyclopedia and deployment guide. Identify the required robot model, controller and RC+ version from the lab instructor or documentation.",
          "Record the tool, part mass, point-frame convention and known peripherals. Mark missing equipment details as unknown rather than guessing.",
          "Explain why the generic SCARA in the web lab cannot be deployed directly to an Epson controller."
        ],
        "rubric": "Hardware/software identification and correct separation between generic simulation and actual controller configuration.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which file is executable robot-program source for Epson RC+?",
          "options": [
            "MuJoCo MJCF XML",
            "A SPEL+ program file (.prg), as part of a compatible RC+ project",
            "A screenshot of a 3D cell",
            "A generic layout JSON"
          ],
          "answer": 1,
          "feedback": "The RC+ project includes source files and robot-specific configuration/points. MuJoCo XML is not a controller program."
        },
        "artifact": null
      },
      {
        "id": "program",
        "title": "Complete a virtual non-motion project",
        "prompt": "Describe the virtual-controller configuration, project build status, expected/observed output, errors and corrections. Label unperformed actions as planned, not completed.",
        "tasks": [
          "Follow the virtual-controller workflow in the Epson lesson. If RC+ is unavailable, review the lesson and explicitly mark the exercise as an offline code review.",
          "Download the non-motion SPEL+ smoke test, inspect its statements, and create a dedicated study project where supported. Build and run only on the verified virtual controller under the course process.",
          "Attach the source .prg file and document the expected output, observed output or unavailable status. Do not attach proprietary controller settings."
        ],
        "rubric": "Programming evidence: appropriate non-motion source, accurate test or offline status, documented build/output and understanding.",
        "knowledge": {
          "type": "choice",
          "prompt": "Why is the initial smoke-test program deliberately non-motion?",
          "options": [
            "To eliminate all hazards of real hardware",
            "To verify basic project/build/output workflow without deliberately commanding robot motion",
            "To bypass the controller",
            "It verifies every robot trajectory"
          ],
          "answer": 1,
          "feedback": "A non-motion exercise supports basic software verification; it does not validate physical readiness or safety."
        },
        "artifact": {
          "kind": "prg",
          "title": "Attach non-motion SPEL+ source (.prg)"
        }
      },
      {
        "id": "points",
        "title": "Plan and verify the virtual points",
        "prompt": "Submit your five-point plan: point name, function, relative approach and recorded virtual result or explicitly untested status. Explain how you would verify and revise paths.",
        "tasks": [
          "Define the purpose of Park, Pick Approach, Pick, Place Approach and Place points. Review the virtual pick-and-place sample in the guide.",
          "On a verified virtual controller only, teach/check the five points under the course exercise where available. If not available, create an annotated point plan.",
          "Document sequence, expected clearance, model-specific tool/frame and remaining checks. Do not copy MuJoCo world points into real controller point files."
        ],
        "rubric": "Point-plan evidence: all five point purposes, ordered path, appropriate tool/frame and honest testing status.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which action is necessary before using a point on the real Epson robot?",
          "options": [
            "Copy MuJoCo world coordinates unchanged",
            "Independently teach and verify the actual robot-specific point and tool/frame under approved procedures",
            "Assume the published maximum reach guarantees every point",
            "Use the same point numbers without review"
          ],
          "answer": 1,
          "feedback": "The actual robot coordinate and tool frames, point configuration and proper commissioning must be independently verified."
        },
        "artifact": null
      },
      {
        "id": "verification",
        "title": "Document virtual verification",
        "prompt": "Summarize the test cases, outcomes, unresolved problems, and exactly which checks were performed versus planned.",
        "tasks": [
          "Prepare at least four virtual verification cases covering normal path, point/configuration review, inter-device/timeout logic concept, and unexpected result handling.",
          "Record each case as performed in the simulator or planned if software/hardware is unavailable. Do not claim the current website performs RC+ verification.",
          "Attach the CSV test-case table and explain differences between predicted and observed behavior where measured."
        ],
        "rubric": "Verification: representative cases, clear performed/planned status, accurate evidence and outstanding checks.",
        "knowledge": {
          "type": "choice",
          "prompt": "A successful build and virtual motion run establishes what?",
          "options": [
            "The actual safeguarded physical installation is safe",
            "The tested virtual project behaved as observed under the simulated conditions; hardware validation is separate",
            "The exact real cycle time",
            "All real wiring and tool calibration are correct"
          ],
          "answer": 1,
          "feedback": "Virtual verification is useful but does not establish the behavior of untested physical equipment."
        },
        "artifact": {
          "kind": "csv",
          "title": "Attach CSV test-case record with header and at least four case rows"
        }
      },
      {
        "id": "readiness",
        "title": "Prepare instructor-supervised physical integration",
        "prompt": "Write a readiness report listing required instructor approval, backup and point/frame review, physical verification plan, and physical test status. Include observed performance only if actually measured.",
        "tasks": [
          "Review the deployment guide’s instructor-led backup, configuration, project review, real-point teaching and safety procedure.",
          "Prepare a readiness checklist identifying responsible instructor review, required model-specific documentation, safeguards and actual validation evidence.",
          "If instructor-authorized physical testing has occurred, document observed results with the instructor’s approval; otherwise state “not performed.” Do not treat online completion as permission to operate."
        ],
        "rubric": "Physical readiness: correctly distinguishes approval, real hardware checks and measured versus unperformed results.",
        "knowledge": {
          "type": "choice",
          "prompt": "When can students operate a physical industrial robot?",
          "options": [
            "Immediately after the website shows 100% completion",
            "As soon as the generic simulator has no contacts",
            "Only under the laboratory’s approved procedure and instructor authorization after actual commissioning and safety review",
            "Whenever a video shows similar movement"
          ],
          "answer": 2,
          "feedback": "Online completion is a formative educational result, never a physical operation authorization."
        },
        "artifact": null
      }
    ]
  },
  "robot-programming": {
    "title": "Virtual robot programming and commissioning",
    "number": 5,
    "requirement": "Develop a virtual SCARA program that transfers one modeled part from the input tray to the output fixture. The robot must wait for a simulated part-present input, use an approach and departure path, command its virtual gripper, and return to a park point. Explain which results must be verified in real Epson RC+.",
    "steps": [
      {
        "id": "project",
        "title": "Configure the virtual project",
        "prompt": "Document your selected model, layout datum, component positions and limitations of the teaching profile.",
        "tasks": [
          "Open Robot Programming Studio and select the generic 650 mm SCARA example.",
          "Inspect the robot, tray, fixture, part and guarding in top and perspective views.",
          "Change one layout coordinate or explain why you retained it; save the VRCL project."
        ],
        "rubric": "Project setup: justified layout and model, correct coordinate reference, saved project and realistic limitations.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which simulator is the primary programming environment in VRCL?",
          "options": [
            "MuJoCo physics backup",
            "VRCL Robot Programming Studio",
            "Actual hardware controller",
            "A video"
          ],
          "answer": 1,
          "feedback": "The primary studio simulates the supported program subset; MuJoCo is a separate physics experiment."
        },
        "artifact": {
          "kind": "robotproject",
          "title": "Attach saved VRCL robot project (.json)"
        }
      },
      {
        "id": "teach",
        "title": "Jog and teach the five points",
        "prompt": "List Park, Pick approach, Pick, Place approach and Place coordinates, their purposes, and any reach or orientation issue.",
        "tasks": [
          "Jog the robot using J1–J4 and compare the TCP display with Cartesian target values.",
          "Inspect P0–P4 in the Points tab; jog to each point and verify its intended purpose.",
          "Teach or modify at least one point, inspect reach and export the points CSV."
        ],
        "rubric": "Point teaching: clearly defined poses, approach/departure intent, reach reasoning and coordinate limitations.",
        "knowledge": {
          "type": "choice",
          "prompt": "What is a taught point in this studio?",
          "options": [
            "A calibrated physical Epson point",
            "A robot-base teaching TCP pose with X/Y/Z/U",
            "A design sketch pixel",
            "An I/O output"
          ],
          "answer": 1,
          "feedback": "The virtual point is a teaching coordinate. Independently teach and validate real Epson points."
        },
        "artifact": {
          "kind": "csv",
          "title": "Attach exported taught points CSV (.csv)"
        }
      },
      {
        "id": "program",
        "title": "Build and debug the program",
        "prompt": "Explain what each motion type does, the breakpoint location and inspected state, and one diagnostic you tested. Describe why a successful teaching build is not a real RC+ build.",
        "tasks": [
          "Load the pick-and-place source, Build, and read the diagnostics.",
          "Set a breakpoint on a Move instruction; Run, inspect the state, then Step or Resume.",
          "Compare Go, Move and Jump using trajectory evidence; identify the virtual gripper commands."
        ],
        "rubric": "Programming and debugging: meaningful build/diagnostic and breakpoint evidence, accurate comparison of motion commands.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which command in this subset interpolates a straight Cartesian TCP path?",
          "options": [
            "Go",
            "Move",
            "Print",
            "On"
          ],
          "answer": 1,
          "feedback": "Move uses sampled straight Cartesian interpolation; Go is joint motion and Jump is a teaching gate path."
        },
        "artifact": null
      },
      {
        "id": "run",
        "title": "Test I/O and complete the virtual cycle",
        "prompt": "Record the waiting behavior, transfer result, estimated cycle time, proxy overlap warnings, and any debugging changes.",
        "tasks": [
          "Reset pose and part and set playback to 1×. Turn input 1 off; Run the example and confirm it waits for part present.",
          "Turn input 1 on before the virtual timeout; observe virtual gripper pickup, transfer and release.",
          "Allow the program to finish and export run evidence. Also export the full trajectory CSV for separate instructor review."
        ],
        "rubric": "Virtual run: completed sequence, I/O testing, grasp/release observation, quantitative evidence and interpretation.",
        "knowledge": {
          "type": "choice",
          "prompt": "What does the estimated virtual cycle time establish?",
          "options": [
            "Certified real throughput",
            "A teaching estimate under assumed speed and trajectory settings",
            "Safety interlock status",
            "The physical gripper force"
          ],
          "answer": 1,
          "feedback": "Only the model estimate is available; actual controller settings, load and measured hardware timings differ."
        },
        "artifact": {
          "kind": "robotrun",
          "title": "Attach exported virtual run evidence (.json)"
        }
      },
      {
        "id": "transfer",
        "title": "Prepare verification and physics backup",
        "prompt": "Describe your verification plan, limitations of each simulator, and what evidence is required before authorized physical operation.",
        "tasks": [
          "Export metric layout JSON and open it in the MuJoCo backup for geometry/contact investigation if needed.",
          "Read the Epson RC+ physical lab guide; list functions the primary studio does not implement.",
          "Prepare a validation plan for the exact robot model, verified points, full source build, I/O and instructor-authorized physical testing."
        ],
        "rubric": "Verification plan: sound allocation of primary simulator, backup physics and real RC+ verification; no claims of safety or approval.",
        "knowledge": {
          "type": "choice",
          "prompt": "What must happen before a virtual draft can be used on the actual robot?",
          "options": [
            "Upload directly from VRCL",
            "Verify and build in compatible RC+, independently teach points and follow instructor-approved safety/commissioning steps",
            "Export the MuJoCo XML as robot code",
            "Only change the playback rate"
          ],
          "answer": 1,
          "feedback": "A VRCL draft is not hardware-ready; review and actual commissioning are separate."
        },
        "artifact": null
      }
    ]
  },
  "scara-kinematics": {
    "title": "4-DOF SCARA kinematics and physical relationships",
    "number": 0,
    "requirement": "A generic SCARA has L1 = 350 mm, L2 = 300 mm, a TCP reference height H = 300 mm at zero slide and tool extension, and J3 downward travel of 0–200 mm. Investigate how X/Y/Z/U depend on J1/J2/J3/J4 before designing a robot workcell. Use only the virtual teaching model, not a physical controller.",
    "steps": [
      {
        "id": "dof",
        "title": "Identify the four physical degrees of freedom",
        "prompt": "Describe J1, J2, J3 and J4 and their units. Explain how each changes the tool pose and why 4 DOF does not imply four independent Cartesian translations.",
        "tasks": [
          "Open the interactive SCARA page and load the Worked example. Identify the shoulder, elbow, vertical slide and wrist in the top/elevation views.",
          "Identify the two link lengths in mm, slide travel in mm, and the joint units. Explain why U is an orientation (degrees), not a translation.",
          "Use the single-joint change buttons or sliders to observe which TCP coordinates change. Return to the worked example before changing one joint independently."
        ],
        "rubric": "Physical understanding: identify four joints correctly, state units and explain coupled planar motion versus independent vertical and wrist motion.",
        "knowledge": {
          "type": "choice",
          "prompt": "Which joint is prismatic (linear)?",
          "options": [
            "J1 shoulder",
            "J2 elbow",
            "J3 vertical slide",
            "J4 wrist"
          ],
          "answer": 2,
          "feedback": "SCARA is R–R–P–R in this teaching model. J3 translates down in mm; the other three joints rotate in degrees."
        },
        "artifact": null
      },
      {
        "id": "fk",
        "title": "Calculate forward kinematics",
        "prompt": "Show the worked example calculations and compare each independent joint change with the baseline. State which coordinates were affected and by how much. Include units.",
        "tasks": [
          "Load the worked example J1=0°, J2=90°, J3=50 mm, J4=−90° and tool extension=0. Calculate X/Y/Z/U using the given geometry before checking the displayed calculations.",
          "Record the baseline trial. Reset the worked example and change only J1, only J2, only J3, and only J4 in separate trials; record each result with a clear label.",
          "Download the trial CSV with the baseline plus each of the four single-joint changes (at least five trial rows)."
        ],
        "rubric": "Forward kinematics: correct trigonometry, units, worked pose and controlled comparison of joint changes.",
        "knowledge": {
          "type": "number",
          "prompt": "With J1=0°, J2=90° and L1=350 mm, what is X in mm?",
          "answer": 350,
          "unit": "mm",
          "tolerance": 0.1,
          "feedback": "X=350 cos(0°)+300 cos(90°)=350 mm."
        },
        "artifact": {
          "kind": "scaraTrials",
          "mode": "joints",
          "title": "Attach SCARA baseline and four independent joint trials (.csv)"
        }
      },
      {
        "id": "ik",
        "title": "Solve inverse kinematics and test reach",
        "prompt": "Record the feasible joint solutions, their TCP residuals, the rejected targets and the reason for each rejection. Explain why a reachable pose is not necessarily a safe path.",
        "tasks": [
          "Set tool extension to 0 mm. Enter X=350, Y=300, Z=250 mm, U=0° and run Solve IK.",
          "Apply each feasible elbow solution separately; compare joint angles and the FK residual. Explain how different joint angles may produce the same pose.",
          "Try a target X=700, Y=0, Z=250 mm, U=0°. Use the geometric radius and joint limits to explain the rejection. Try an out-of-range Z as well."
        ],
        "rubric": "Inverse kinematics: feasible branches, quantitative residual and correct interpretation of geometry/joint-limit rejection.",
        "knowledge": {
          "type": "number",
          "prompt": "What is the maximum nominal horizontal reach for L1=350 and L2=300 mm?",
          "answer": 650,
          "unit": "mm",
          "tolerance": 0.1,
          "feedback": "The fully extended planar links reach 350+300=650 mm. Joint limits, tool and obstacles impose additional constraints."
        },
        "artifact": null
      },
      {
        "id": "pick-place",
        "title": "Teach virtual pick-and-place poses",
        "prompt": "Record X/Y/Z/U plus J1/J2/J3/J4 for the four targets. Compute the vertical approach-to-pick displacement and discuss why geometric pose checks do not replace path testing.",
        "tasks": [
          "Reset tool extension to 0 mm. Load and solve P1 Pick approach, P2 Pick, P3 Place approach and P4 Place in the sequence table. Apply each feasible solution and record it with its point label.",
          "Compare P1/P2 and P3/P4. Explain the required vertical slide travel, why X/Y/U stay constant within each approach pair, and how J4 compensates for horizontal joint orientation when U is fixed.",
          "Download your point trial CSV with all four solved poses and attach it here. You can retain other trials in the same file."
        ],
        "rubric": "Pick/place geometry: all four point records, correct joint/Cartesian units and vertical motion analysis.",
        "knowledge": {
          "type": "number",
          "prompt": "At zero tool extension, what is J3 for the pick point Z=105 mm?",
          "answer": 195,
          "unit": "mm",
          "tolerance": 0.1,
          "feedback": "J3=300−105=195 mm downward, 145 mm lower than the pick approach at Z=250 mm."
        },
        "artifact": {
          "kind": "scaraTrials",
          "mode": "points",
          "title": "Attach CSV with all four recorded pick/place poses (.csv)"
        }
      },
      {
        "id": "frames",
        "title": "Connect robot coordinates to the physical cell",
        "prompt": "Provide your world conversion values in meters, effect of the tool extension, and a verification plan for the actual robot. Identify model predictions versus measurements.",
        "tasks": [
          "Using the default mounting origin (−0.36, 0, 0.75) m with zero yaw, calculate the world TCP for the worked example and P2. Compare with the displayed world calculation.",
          "Increase tool extension by 20 mm from the worked example and calculate how Z changes at fixed joints. Explain how a real calibrated tool and base frame differ.",
          "Explain why generic joint limits, link lengths, actual payload, obstacle clearance and robot-specific RC+ point verification need independent instructor validation."
        ],
        "rubric": "Frame and physical reasoning: correct conversion, tool effect, limitations and appropriate independent hardware verification.",
        "knowledge": {
          "type": "number",
          "prompt": "For P2 with local Z=105 mm and the base mounted at world Z=0.75 m, what is the world Z in meters?",
          "answer": 0.855,
          "unit": "m",
          "tolerance": 0.001,
          "feedback": "Convert 105 mm to 0.105 m and add 0.75 m."
        },
        "artifact": null
      }
    ]
  }
};
