"""ローカルで起動する見積もり API の試作。単価は固定で、注文は保存しない。"""

import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


class QuoteHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        request = urlsplit(self.path)
        if request.path == "/":
            page = Path(__file__).with_name("quote_api_ui.html")
            self.send_body(200, "text/html; charset=utf-8", page.read_bytes())
            return
        if request.path != "/quote":
            self.reply(404, {"error": "not_found"})
            return

        values = parse_qs(request.query, keep_blank_values=True).get("quantity", [])
        if len(values) != 1 or values[0] not in ("1", "2", "3", "4", "5", "6"):
            self.reply(422, {"error": "invalid_quantity", "field": "quantity"})
            return

        quantity = int(values[0])
        self.reply(200, {"quantity": quantity, "total_yen": quantity * 300})

    def reply(self, status, body):
        self.send_body(status, "application/json; charset=utf-8", json.dumps(body).encode("utf-8"))

    def send_body(self, status, content_type, data):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8000), QuoteHandler) as server:
        print("API 確認画面 http://127.0.0.1:8000/   Ctrl+C で終了", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
