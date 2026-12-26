' VRCL - VIRTUAL CONTROLLER ONLY. Not an approved physical motion program.
' Before simulation, teach P0=PARK, P1=PICK_APPROACH, P2=PICK,
' P3=PLACE_APPROACH, P4=PLACE in the exact virtual robot model.
' Verify all paths, point configurations, limits and clearances in RC+.
' Gripper actions are simulated with messages, not physical outputs.
Function main
  Motor On
  Power Low
  Speed 10
  Accel 10, 10
  Go P0
  Go P1
  Move P2
  Print "Virtual grasp"
  Move P1
  Go P3
  Move P4
  Print "Virtual release"
  Move P3
  Go P0
  Motor Off
Fend
