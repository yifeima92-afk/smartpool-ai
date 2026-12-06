#!/usr/bin/env python3
"""Serve the SmartPool prototype on the local computer."""
import argparse
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765, help="Local port (default: 8765)")
    parser.add_argument("--open", action="store_true", help="Open the app in your default browser")
    args = parser.parse_args()
    app_dir = Path(__file__).resolve().parent / "app"
    handler = partial(SimpleHTTPRequestHandler, directory=str(app_dir))
    try:
        with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
            url = f"http://127.0.0.1:{server.server_port}/"
            print(f"SmartPool is ready at {url}", flush=True)
            if args.open:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
    except OSError as error:
        parser.exit(1, f"Could not start SmartPool: {error}. Try another port with --port.\n")


if __name__ == "__main__":
    main()
