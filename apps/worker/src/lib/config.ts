export type WorkerConfig = {
  pullUrl: string;
  resultUrl: string;
  pollIntervalMs: number;
};

export function loadConfig(argv: string[]): WorkerConfig {
  const [pullUrl, resultUrl] = argv;

  if (!pullUrl || !resultUrl) {
    throw new Error("사용법: bun run src/index.ts <작업 pull URL> <결과 전송 URL>");
  }

  return {
    pullUrl,
    resultUrl,
    pollIntervalMs: Number(process.env.POLL_INTERVAL_MS ?? 3000),
  };
}
