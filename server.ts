import { serve } from "bun";

serve({
  port: 5003,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname === "/" ? "/index.html" : url.pathname;

    if (path.startsWith("/assets")) {
      const assetsFIle = Bun.file(`/usr/src/app/dist/${path}`);
      return new Response(assetsFIle);
    }

    const indexFile = Bun.file("/usr/src/app/dist/index.html");
    return new Response(indexFile);
  },
});
