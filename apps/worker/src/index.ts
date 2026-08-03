import { loadConfig } from "./lib/config";
import { pullTask, submitResult } from "./lib/api";
import { runTask } from "./task";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const { pullUrl, resultUrl, pollIntervalMs } = loadConfig(process.argv.slice(2));

  while (true) {
    const task = await pullTask(pullUrl).catch((error) => {
      console.error("[worker] 작업 pull 실패, 재시도합니다:", error);
      return undefined;
    });

    if (task === undefined) {
      await sleep(pollIntervalMs);
      continue;
    }

    if (task === null) {
      await sleep(pollIntervalMs);
      continue;
    }

    console.log(`[worker] 작업 수신: ${task.id}`);

    try {
      const output = await runTask(task);
      await submitResult(resultUrl, { taskId: task.id, status: "success", output });
      console.log(`[worker] 작업 완료: ${task.id}`);
    } catch (error) {
      console.error(`[worker] 작업 실패: ${task.id}`, error);
      await submitResult(resultUrl, { taskId: task.id, status: "failed", error: `${error}` });
      process.exit(1);
    }

    break;
  }
}

main().catch((error) => {
  console.error("[worker] 치명적 오류:", error);
  process.exit(1);
});
