// Small helpers used by every page. Most people never need to edit this file.

// Send a web page back to the visitor.
export function htmlResponse(html) {
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" }
  });
}

// Send data back (used by the click counter).
export function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*"
    }
  });
}
