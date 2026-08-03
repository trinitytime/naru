import type { Task, TaskResult } from "../task";

export async function pullTask(pullUrl: string): Promise<Task | null> {
  const response = await fetch(pullUrl);

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`작업 pull 실패: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as Task;
}

export async function submitResult(resultUrl: string, result: TaskResult): Promise<void> {
  const response = await fetch(resultUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result),
  });

  if (!response.ok) {
    throw new Error(`결과 전송 실패: ${response.status} ${response.statusText}`);
  }
}
