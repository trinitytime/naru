import type { Task } from "naru-types";

export type { Task };

/**
 * 추후 외부 큐 서비스(SQS, Redis 등)로 교체할 수 있도록 큐 동작을 인터페이스로 분리한다.
 * 모든 메서드가 Promise를 반환하므로 인메모리 구현과 외부 큐 구현을 동일하게 다룰 수 있다.
 */
export interface TaskQueue {
  enqueue(payload: unknown): Promise<Task>;
  dequeue(): Promise<Task | null>;
  size(): Promise<number>;
}

export class InMemoryTaskQueue implements TaskQueue {
  private queue: Task[] = [];

  async enqueue(payload: unknown): Promise<Task> {
    const task: Task = {
      id: crypto.randomUUID(),
      payload,
      status: "queued",
      createdAt: new Date().toISOString(),
    };

    this.queue.push(task);
    return task;
  }

  async dequeue(): Promise<Task | null> {
    const task = this.queue.shift();
    if (!task) {
      return null;
    }

    task.status = "in-flight";
    task.dequeuedAt = new Date().toISOString();
    return task;
  }

  async size(): Promise<number> {
    return this.queue.length;
  }
}

export const taskQueue: TaskQueue = new InMemoryTaskQueue();
