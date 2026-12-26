"""Open an exported VRCL MJCF file in the native MuJoCo interactive viewer."""
import argparse
from pathlib import Path
import mujoco
import mujoco.viewer

parser = argparse.ArgumentParser()
parser.add_argument("model", nargs="?", default="example-cell.xml")
args = parser.parse_args()
path = Path(args.model).expanduser().resolve()
model = mujoco.MjModel.from_xml_path(str(path))
data = mujoco.MjData(model)
mujoco.mj_forward(model, data)
print(f"MuJoCo {mujoco.__version__}: {path.name} | {model.ngeom} geoms | {model.nu} actuators")
mujoco.viewer.launch(model, data)
