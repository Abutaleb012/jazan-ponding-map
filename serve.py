"""Serve this folder on localhost, then open the map. Python 3, no extra packages."""
import http.server,functools,pathlib,webbrowser
root=pathlib.Path(__file__).resolve().parent
with http.server.ThreadingHTTPServer(('127.0.0.1',8000),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))) as server:
 print('Open http://localhost:8000. Stop with Ctrl+C.')
 webbrowser.open('http://localhost:8000')
 try:server.serve_forever()
 except KeyboardInterrupt:pass
