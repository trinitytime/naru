import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

interface ConfigFile {
  port?: number;
  k8s?: {
    apiServer?: string;
    serviceAccountToken?: string;
    caCertData?: string;
    insecureSkipTlsVerify?: boolean;
    kubeconfig?: string;
    context?: string;
    namespace?: string;
  };
  worker?: {
    minCount?: number;
    maxCount?: number;
  };
}

export interface CoreConfig {
  port: number;
  k8s: {
    apiServer?: string;
    serviceAccountToken?: string;
    caCertData?: string;
    insecureSkipTlsVerify: boolean;
    kubeconfig?: string;
    context?: string;
    namespace: string;
  };
  worker: {
    minCount: number;
    maxCount: number;
  };
}

const CONFIG_PATH = join(import.meta.dir, "../../config.json");

function loadConfigFile(): ConfigFile {
  if (!existsSync(CONFIG_PATH)) {
    return {};
  }

  try {
    return JSON.parse(readFileSync(CONFIG_PATH, "utf-8"));
  } catch (error) {
    throw new Error(`config.json을 읽는 중 오류가 발생했습니다 (${CONFIG_PATH}): ${error}`);
  }
}

function parseBoolean(value: string | undefined): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }
  return value === "true";
}

function parseNumber(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

const file = loadConfigFile();

const worker: CoreConfig["worker"] = {
  minCount: parseNumber(process.env.WORKER_MIN_COUNT) ?? file.worker?.minCount ?? 1,
  maxCount: parseNumber(process.env.WORKER_MAX_COUNT) ?? file.worker?.maxCount ?? 5,
};

if (worker.minCount < 0) {
  throw new Error(`worker.minCount(${worker.minCount})는 0 이상이어야 합니다.`);
}

if (worker.maxCount < worker.minCount) {
  throw new Error(`worker.maxCount(${worker.maxCount})는 worker.minCount(${worker.minCount})보다 작을 수 없습니다.`);
}

export const config: CoreConfig = {
  port: parseNumber(process.env.PORT) ?? file.port ?? 3000,
  k8s: {
    apiServer: process.env.K8S_API_SERVER ?? file.k8s?.apiServer,
    serviceAccountToken: process.env.K8S_SERVICE_ACCOUNT_TOKEN ?? file.k8s?.serviceAccountToken,
    caCertData: process.env.K8S_CA_CERT_DATA ?? file.k8s?.caCertData,
    insecureSkipTlsVerify: parseBoolean(process.env.K8S_INSECURE_SKIP_TLS_VERIFY) ?? file.k8s?.insecureSkipTlsVerify ?? false,
    kubeconfig: process.env.KUBECONFIG ?? file.k8s?.kubeconfig,
    context: process.env.K8S_CONTEXT ?? file.k8s?.context,
    namespace: process.env.K8S_NAMESPACE ?? file.k8s?.namespace ?? "default",
  },
  worker,
};
