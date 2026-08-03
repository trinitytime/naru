import { Hono } from "hono";
import { taskQueue } from "../lib/queue";
import { inFlightQueue } from "../lib/inFlightQueue";

export const taskRoute = new Hono();

taskRoute.post("/enqueue", async (c) => {
  const payload = await c.req.json().catch(() => undefined);
  if (payload === undefined) {
    return c.json({ error: "요청 본문이 올바른 JSON이 아닙니다." }, 400);
  }

  const task = await taskQueue.enqueue(payload);
  return c.json({ task }, 201);
});

taskRoute.post("/dequeue", async (c) => {
  const task = await taskQueue.dequeue();
  if (task) {
    inFlightQueue.add(task);
  }

  return c.json({ task });
});

taskRoute.post("/:id/heartbeat", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => ({}) as Record<string, unknown>);
  const timeoutMs = typeof body.timeoutMs === "number" ? body.timeoutMs : undefined;

  const ok = inFlightQueue.heartbeat(id, timeoutMs);
  if (!ok) {
    return c.json({ error: "작업중인 task를 찾을 수 없습니다." }, 404);
  }

  return c.json({ ok: true });
});

taskRoute.post("/:id/complete", (c) => {
  const id = c.req.param("id");
  const task = inFlightQueue.complete(id);
  if (!task) {
    return c.json({ error: "작업중인 task를 찾을 수 없습니다." }, 404);
  }

  return c.json({ task });
});
