"""Local CodeLab judge. Run only trusted C++ code on your own computer."""
import json
import os
import shutil
import subprocess
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from threading import Lock

ROOT = Path(__file__).resolve().parent
HOST, PORT = "127.0.0.1", 8765
LIMIT = 200_000
LOCK = Lock()
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/core.js": ("core.js", "application/javascript; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
    "/data/bank.json": ("data/bank.json", "application/json; charset=utf-8"),
}

def execute(command, cwd, input_text, timeout):
    with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        expired = False
        try:
            p = subprocess.run(
                command, cwd=cwd, input=input_text.encode("utf-8"),
                stdout=out, stderr=err, timeout=timeout, shell=False,
            )
            rc = p.returncode
        except subprocess.TimeoutExpired:
            expired, rc = True, -1
        out.seek(0)
        err.seek(0)
        stdout = out.read(LIMIT + 1)
        stderr = err.read(LIMIT + 1)
        overflow = len(stdout) > LIMIT or len(stderr) > LIMIT
        return rc, stdout[:LIMIT].decode("utf-8", errors="replace"), \
            stderr[:LIMIT].decode("utf-8", errors="replace"), expired, overflow

def judge(code, inputs):
    cc = shutil.which("g++")
    if not cc:
        raise ValueError("Không tìm thấy g++ trong PATH. Hãy cài GCC/g++.")
    with LOCK, tempfile.TemporaryDirectory(prefix="codelab-") as tmp:
        source = Path(tmp) / "main.cpp"
        program = Path(tmp) / ("main.exe" if os.name == "nt" else "main")
        source.write_text(code, encoding="utf-8")
        rc, out, err, expired, overflow = execute(
            [cc, "-std=c++17", "-O2", str(source), "-o", str(program)],
            tmp, "", 15,
        )
        if expired or rc or overflow:
            msg = "Quá thời gian biên dịch.\n" if expired else ""
            if overflow:
                msg += "Thông báo biên dịch quá dài.\n"
            return [{"status": "CE", "output": "", "stderr": msg + err + out}
                    for _ in inputs]
        results = []
        for data in inputs:
            rc, out, err, expired, overflow = execute([str(program)], tmp, data, 2)
            status = "TLE" if expired else "RE" if rc or overflow else "OK"
            if overflow:
                err += "\nOutput vượt giới hạn 200 KB."
            if expired:
                err += "\nQuá thời gian 2 giây."
            results.append({"status": status, "output": out, "stderr": err})
        return results

class Handler(BaseHTTPRequestHandler):
    def respond(self, status, data, content_type):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def send_json(self, status, obj):
        self.respond(status, json.dumps(obj, ensure_ascii=False).encode("utf-8"),
                     "application/json; charset=utf-8")

    def allowed_host(self):
        return self.headers.get("Host") in (
            f"127.0.0.1:{PORT}", f"localhost:{PORT}"
        )

    def do_GET(self):
        if not self.allowed_host():
            self.send_error(403)
            return
        entry = FILES.get(urlsplit(self.path).path)
        if entry is None:
            self.send_error(404)
            return
        name, mime = entry
        self.respond(200, (ROOT / name).read_bytes(), mime)

    def do_POST(self):
        if (not self.allowed_host()
                or self.headers.get("Origin") not in (
                    f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"
                )):
            self.send_error(403)
            return
        if urlsplit(self.path).path != "/api/run":
            self.send_error(404)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 500_000:
                raise ValueError("Kích thước dữ liệu không hợp lệ.")
            payload = json.loads(self.rfile.read(size))
            code, inputs = payload["code"], payload["inputs"]
            if (not isinstance(code, str) or not 0 < len(code) <= 100_000
                    or not isinstance(inputs, list) or not 1 <= len(inputs) <= 12
                    or any(not isinstance(i, str) or len(i) > 20_000 for i in inputs)):
                raise ValueError("Dữ liệu chấm không hợp lệ.")
            self.send_json(200, {"results": judge(code, inputs)})
        except (KeyError, TypeError, ValueError, OSError) as exc:
            self.send_json(200, {"error": str(exc)})

if __name__ == "__main__":
    print("CodeLab local: http://127.0.0.1:8765/?judge=local")
    print("Chỉ chạy code của bạn; không cung cấp cổng chấm cho người khác.")
    with ThreadingHTTPServer((HOST, PORT), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
