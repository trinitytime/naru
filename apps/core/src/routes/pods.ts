import { Hono } from "hono";
import { coreV1Api, defaultNamespace } from "../lib/k8s";

export const pods = new Hono().get("/", async (c) => {
  const namespace = c.req.query("namespace") ?? defaultNamespace;
  const labelSelector = c.req.query("labelSelector") ?? undefined;

  try {
    const list = await coreV1Api.listNamespacedPod({ namespace, labelSelector });

    return c.json({
      namespace,
      count: list.items.length,
      pods: list.items.map((pod) => ({
        name: pod.metadata?.name,
        phase: pod.status?.phase,
        podIP: pod.status?.podIP,
        node: pod.spec?.nodeName,
        createdAt: pod.metadata?.creationTimestamp,
      })),
    });
  } catch (error) {
    return c.json({ error: "Failed to list pods", detail: `${error}` }, 502);
  }
});
