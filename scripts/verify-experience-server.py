"""Local-only browser fault harness. Never included in Vite production output."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path.startswith('/verify-'):
   source=Path('public/experience/index.html').read_text(encoding='utf-8')
   code="const nativeGetContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/i.test(t)?null:nativeGetContext.call(this,t,...a)};" if 'no-webgl' in self.path else "const nativeMatchMedia=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('prefers-reduced-motion')?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:nativeMatchMedia(q);"
   source=source.replace('<head>','<head><base href="http://127.0.0.1:5173/experience/"><script>'+code+'</script>',1)
   self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(source.encode())
  else:self.send_error(404)
ThreadingHTTPServer(('127.0.0.1',5174),Handler).serve_forever()
