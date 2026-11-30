import { Hono } from "hono";
import { worldRoutes } from "./routes/world";
import type { AppEnv } from "./types";

const app = new Hono<AppEnv>();

app.route("/api", worldRoutes);

app.all("/api/*", (c) => {
  return c.json({ error: "Not found" }, 404);
});

app.all("*", async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text("Static assets binding is not configured.", 500);
});

export default app;
