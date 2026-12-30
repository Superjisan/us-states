import { join, normalize, sep } from "node:path";

const root = normalize(join(import.meta.dir, ".."));
const port = Number(process.env.PORT ?? 8000);
const notFound = () => new Response("Not found", { status: 404 });

const server = Bun.serve({
  port,
  async fetch(request) {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return notFound();
    }
    if (pathname.split("/").some(segment => segment.startsWith("."))) return notFound();

    const path = normalize(join(root, pathname.endsWith("/") ? `${pathname}index.html` : pathname));
    if (!path.startsWith(root + sep)) return notFound();

    const file = Bun.file(path);
    return await file.exists() ? new Response(file) : notFound();
  },
});

console.log(`Serving U.S. States Trivia at ${server.url}`);
