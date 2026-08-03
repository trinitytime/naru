import { Hono } from "hono";
import { logger } from "hono/logger";
import { health } from "./routes/health";
import { pods } from "./routes/pods";
import { taskRoute } from "./routes/task";

export const app = new Hono();

app.use(logger());

app.route("/health", health);
app.route("/pods", pods);
app.route("/task", taskRoute);

app.get("/", (c) => c.text("naru-core"));
