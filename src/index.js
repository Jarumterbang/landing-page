// The front door. It asks each page in routes.js "is this address yours?" and sends the visitor
// to the first page that says yes. If nobody says yes, the visitor sees "Halaman Tidak Dijumpai".
// Most people never need to edit this file.
import routes from "./routes.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    for (const route of routes) {
      if (route.match(url, request)) {
        return route.handle(request, env, url);
      }
    }
    return new Response("Halaman Tidak Dijumpai", { status: 404 });
  }
};
