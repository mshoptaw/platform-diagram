#!/usr/bin/env python3
"""
serve.py — Dev server for WestJet architecture artifact

Serves the built HTML at http://localhost:8765 and exposes a /rebuild
endpoint so the in-app Rebuild button can trigger build.sh without
leaving the browser.

Usage:
    python3 serve.py

Then open: http://localhost:8765
Edit cards.js (or any src/ file), click Rebuild in the header, done.
Ctrl+C to stop.
"""

import http.server
import subprocess
import os

PORT = 8765
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


class DevHandler(http.server.SimpleHTTPRequestHandler):

    def do_POST(self):
        if self.path == '/rebuild':
            result = subprocess.run(
                ['bash', os.path.join(BASE_DIR, 'build.sh')],
                capture_output=True, text=True, cwd=BASE_DIR
            )
            output = result.stdout + result.stderr
            self.send_response(200 if result.returncode == 0 else 500)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(output.encode())
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        if self.path in ('/', ''):
            self.path = '/westjet-architecture-draft.html'
        return super().do_GET()

    def log_message(self, fmt, *args):
        # Only log rebuilds, suppress noisy GET requests
        if 'rebuild' in (args[0] if args else ''):
            print(f'  rebuild triggered — {args[1]}')


os.chdir(BASE_DIR)
print(f'Dev server → http://localhost:{PORT}')
print('Ctrl+C to stop\n')
httpd = http.server.HTTPServer(('localhost', PORT), DevHandler)
httpd.serve_forever()
