import type { Task } from "naru-types";

export type { Task };

export type TaskResult =
  | { taskId: string; status: "success"; output?: unknown }
  | { taskId: string; status: "failed"; error: string };

export async function runTask(task: Task): Promise<unknown> {
  // TODO: 작업 타입별 실제 처리 로직 구현
  throw new Error(`처리되지 않은 작업 타입: ${task.type ?? "unknown"}`);
}
