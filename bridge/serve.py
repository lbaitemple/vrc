"""VRCL local read-only Epson identification bridge (Python stdlib, Windows RC+ API).
No web-origin access, no raw USB protocol, no movement, upload, or arbitrary commands.
"""
import argparse
import datetime
import http.server
import json
import os
import pathlib
import subprocess
import threading
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
PROBE = ROOT / "bridge" / "probe-rcplus.ps1"
FORMAT = "vrcl-epson-identification-v1"
ALLOWED_DLLS = {"rcapinet.dll", "rcapint2.dll"}
PROBE_LOCK = threading.Lock()

def stamp():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()

def error(message, source="rcplus"):
    return {"format": FORMAT, "status": "error", "source": source, "observed_at": stamp(), "message": message}

def discover_dll():
    """Check likely vendor installation folders, never load a downloaded library."""
    drives = [pathlib.Path(os.environ.get("SystemDrive", "C:") + os.sep)]
    roots = [drives[0] / "EpsonRC70", drives[0] / "EpsonRC80"]
    for key in ("ProgramFiles", "ProgramFiles(x86)"):
        if os.environ.get(key):
            p = pathlib.Path(os.environ[key])
            roots += [p / name for name in ("EpsonRC70", "EpsonRC80", "Epson RC+ 7.0", "Epson RC+ 8.0", "Epson", "EPSON RC+")]
            roots += [p / "Epson" / name for name in ("EpsonRC70", "EpsonRC80", "Epson RC+ 7.0", "Epson RC+ 8.0")]
    found = set()
    for folder in roots:
        for rel in ("EXE/RCAPINet.dll", "API/Assembly/net462/RCAPINt2.dll"):
            p = folder / rel
            if p.is_file():
                found.add(p.resolve())
    return sorted(found)

def demo_result(connection, robot):
    choices = [{"number": 1, "name": "DEMO USB profile (not real)", "type": "USB"}]
    if connection not in (-1, 1):
        return {"format": FORMAT, "source": "demo", "status": "choose-connection", "observed_at": stamp(), "connections": choices, "message": "Choose the simulated USB profile."}
    if robot not in (1, 2, 3):
        return error("Demo has robots 1 (GX8), 2 (unmapped 6-axis), and 3 (GX4).", "demo")
    model, rtype = {1: ("GX8-A652S", "Scara"), 2: ("VT6L", "SixAxis"), 3: ("GX4-A251S", "Scara")}[robot]
    return {"format": FORMAT, "source": "demo", "status": "identified", "observed_at": stamp(), "api_assembly": "DEMO (no vendor API)", "api_version": "not installed", "connections": choices, "connection": choices[0], "robot": {"number": robot, "name": "DEMO ROBOT", "model": model, "type": rtype, "serial": "DEMO-NOT-REAL"}, "message": "Demo fixture only. No Epson controller or API has been contacted."}

def probe(args, connection, robot):
    if args.demo:
        return demo_result(connection, robot)
    if os.name != "nt":
        return error("Real identification requires a Windows PC with Epson RC+ and its API option. Use --demo to test the interface.")
    if args.dll_error:
        return error(args.dll_error)
    # Use only the vendor DLL selected at launch, and a fixed script plus validated integer parameters.
    # Windows PowerShell 5.1 hosts the .NET Framework API; --x86 is optional for older installations.
    systemroot = pathlib.Path(os.environ.get("SystemRoot", r"C:\Windows"))
    ps = systemroot / ("SysWOW64" if args.x86 else "System32") / "WindowsPowerShell/v1.0/powershell.exe"
    if not ps.is_file():
        return error("Windows PowerShell 5.1 was not found. Ask the lab IT administrator.")
    command = [str(ps), "-NoLogo", "-NoProfile", "-NonInteractive", "-STA", "-File", str(PROBE), "-ApiDll", str(args.api_dll), "-ConnectionNumber", str(connection), "-RobotNumber", str(robot)]
    try:
        result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace", timeout=90, cwd=str(args.api_dll.parent))
    except subprocess.TimeoutExpired:
        return error("RC+ identification timed out. Check for controller connection or vendor dialogs; ask the instructor to confirm the API session is closed before retrying.")
    except OSError as exc:
        return error("Could not start the vendor probe: " + str(exc))
    for line in reversed(result.stdout.splitlines()):
        if line.startswith("VRCL_RESULT:"):
            try:
                data = json.loads(line[len("VRCL_RESULT:"):])
                if not isinstance(data, dict) or data.get("format") != FORMAT or data.get("source") != "rcplus":
                    raise ValueError("Unexpected probe response")
                return data
            except (ValueError, json.JSONDecodeError):
                break
    detail = (result.stderr or result.stdout or "no output").strip()[-1000:]
    return error("The RC+ probe could not return identification. Check API installation, option license, Windows PowerShell script policy and architecture. Details: " + detail)

def valid_request(data):
    if not isinstance(data, dict) or set(data) != {"connection", "robot", "acknowledged"} or data["acknowledged"] is not True:
        raise ValueError("Confirm the idle, instructor-approved read-only connection.")
    c, r = data["connection"], data["robot"]
    if type(c) is not int or not -1 <= c <= 64 or type(r) is not int or not 1 <= r <= 64:
        raise ValueError("Invalid USB connection or robot number.")
    return c, r

class Handler(http.server.SimpleHTTPRequestHandler):
    server_version = "VRCLBridge/6"
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)
    def valid_host(self):
        return self.headers.get("Host") in self.server.hosts
    def respond(self, code, obj):
        payload = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options","nosniff")
        self.end_headers()
        self.wfile.write(payload)
    def do_GET(self):
        if not self.valid_host():
            return self.respond(403, {"message":"Loopback Host required."})
        path = urllib.parse.urlsplit(self.path).path
        if path == "/api/epson/status":
            return self.respond(200, {"format":"vrcl-bridge-status-v1","mode":"demo" if self.server.args.demo else "rcplus","platform":"windows" if os.name=="nt" else "other","ready":self.server.args.demo or (os.name=="nt" and not self.server.args.dll_error),"message":"Demonstration mode, no hardware." if self.server.args.demo else (self.server.args.dll_error or ("Windows bridge ready; no robot has been identified yet." if os.name=="nt" else "Windows required for real identification."))})
        if path.startswith("/api/"):
            return self.respond(404, {"message":"Unknown endpoint."})
        super().do_GET()
    def do_HEAD(self):
        if not self.valid_host():
            return self.respond(403, {"message":"Loopback Host required."})
        if urllib.parse.urlsplit(self.path).path.startswith("/api/"):
            self.send_error(405)
        else:
            super().do_HEAD()
    def do_POST(self):
        # Reject foreign origins, DNS rebinding, cross-origin form submissions, and unapproved requests.
        if not self.valid_host() or self.headers.get("Origin") != "http://" + self.headers.get("Host","") or self.headers.get("X-VRCL-Request") != "identify":
            return self.respond(403, {"message":"Use the local VRCL page. Foreign origins are not accepted."})
        if self.path != "/api/epson/detect":
            return self.respond(404, {"message":"Identification is the only hardware endpoint."})
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, {"message":"JSON required."})
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 1 <= n <= 2048:
                raise ValueError("Invalid request size.")
            connection, robot = valid_request(json.loads(self.rfile.read(n)))
        except (ValueError, UnicodeError) as exc:
            return self.respond(400, {"message":str(exc)})
        if not PROBE_LOCK.acquire(blocking=False):
            return self.respond(409, {"message":"Identification already in progress. Wait for it to finish."})
        try:
            data=probe(self.server.args, connection, robot)
            return self.respond(200, data)
        finally:
            PROBE_LOCK.release()
    def do_OPTIONS(self):
        return self.respond(403, {"message":"Cross-origin access is disabled."})

def make_server(args, port):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    actual = server.server_address[1]
    server.hosts={f"127.0.0.1:{actual}",f"localhost:{actual}"}
    server.args=args
    return server

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--demo", action="store_true", help="Simulated responses only; never connect to hardware.")
    parser.add_argument("--api-dll", type=pathlib.Path, help="Path to installed RCAPINet.dll (7.0) or net462/RCAPINt2.dll (8.0).")
    parser.add_argument("--x86", action="store_true", help="Use 32-bit Windows PowerShell for an older installation.")
    args=parser.parse_args()
    args.dll_error=None
    if not args.demo:
        if args.api_dll is None and os.name=="nt":
            found=discover_dll()
            if len(found)==1:
                args.api_dll=found[0]
            elif len(found)>1:
                print("Multiple installed API DLLs. Choose the version matching the controller using --api-dll:")
                for p in found: print("  ",p)
                args.dll_error="Multiple API versions found; restart with --api-dll and the intended installed version."
        if args.api_dll:
            args.api_dll=args.api_dll.resolve()
            if not args.api_dll.is_file() or args.api_dll.name.lower() not in ALLOWED_DLLS or "net6.0-windows" in str(args.api_dll).lower():
                args.dll_error="Select the installed RC+ .NET Framework DLL, not the .NET 6 variant or another file."
        elif not args.dll_error:
            args.dll_error="No matching installed RC+ API DLL found. Restart with --api-dll pointing to the installed vendor .NET Framework DLL."
    server=make_server(args,args.port)
    print(f"VRCL local site: http://127.0.0.1:{server.server_address[1]}/hardware.html")
    if args.demo:
        print("DEMO MODE — no Epson hardware or API.")
    else:
        print("READ-ONLY IDENTIFICATION — only use with an idle, instructor-approved dedicated controller.")
        if args.dll_error: print(args.dll_error)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBridge stopped.")
    finally:
        server.server_close()
if __name__=="__main__": main()
