import type { Task } from "./queue";

export const DEFAULT_HEARTBEAT_TIMEOUT_MS = 30_000;

interface InFlightEntry {
  task: Task;
  deadline: number;
}

/**
 * dequeue된 task를 완료(complete) 또는 heartbeat 만료 전까지 보관한다.
 * heartbeat가 timeoutMs 이내에 오지 않으면 deadline이 지나 listExpired()에 잡힌다.
 * 실제로 만료된 task를 재큐잉하거나 dead-letter로 보내는 처리는 별도 sweep 로직에서 담당한다.
 */
export interface InFlightQueue {
  add(task: Task, timeoutMs?: number): void;
  heartbeat(taskId: string, timeoutMs?: number): boolean;
  complete(taskId: string): Task | null;
  listExpired(now?: number): Task[];
  size(): number;
}

export class InMemoryInFlightQueue implements InFlightQueue {
  private entries = new Map<string, InFlightEntry>();

  add(task: Task, timeoutMs: number = DEFAULT_HEARTBEAT_TIMEOUT_MS): void {
    this.entries.set(task.id, { task, deadline: Date.now() + timeoutMs });
  }

  heartbeat(taskId: string, timeoutMs: number = DEFAULT_HEARTBEAT_TIMEOUT_MS): boolean {
    const entry = this.entries.get(taskId);
    if (!entry) {
      return false;
    }

    entry.deadline = Date.now() + timeoutMs;
    return true;
  }

  complete(taskId: string): Task | null {
    const entry = this.entries.get(taskId);
    if (!entry) {
      return null;
    }

    this.entries.delete(taskId);
    entry.task.status = "completed";
    entry.task.completedAt = new Date().toISOString();
    return entry.task;
  }

  listExpired(now: number = Date.now()): Task[] {
    const expired: Task[] = [];
    for (const entry of this.entries.values()) {
      if (entry.deadline <= now) {
        expired.push(entry.task);
      }
    }
    return expired;
  }

  size(): number {
    return this.entries.size;
  }
}

export const inFlightQueue: InFlightQueue = new InMemoryInFlightQueue();
