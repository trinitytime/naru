import { CoreV1Api, KubeConfig, type Cluster, type User } from "@kubernetes/client-node";
import { config } from "./config";

function loadFromServiceAccount(kubeconfig: KubeConfig, apiServer: string, serviceAccountToken: string) {
  const { caCertData, insecureSkipTlsVerify } = config.k8s;

  if (!caCertData && !insecureSkipTlsVerify) {
    throw new Error(
      "K8S_API_SERVER 접속에는 CA 인증서가 필요합니다. K8S_CA_CERT_DATA(base64)를 설정하거나, " +
        "테스트 목적으로 TLS 검증을 생략하려면 K8S_INSECURE_SKIP_TLS_VERIFY=true 를 명시적으로 설정하세요.",
    );
  }

  const cluster: Cluster = {
    name: "naru-remote",
    server: apiServer,
    caData: caCertData,
    skipTLSVerify: insecureSkipTlsVerify,
  };

  const user: User = {
    name: "naru-service-account",
    token: serviceAccountToken,
  };

  kubeconfig.loadFromClusterAndUser(cluster, user);
}

function loadFromLocalConfig(kubeconfig: KubeConfig) {
  if (config.k8s.kubeconfig) {
    kubeconfig.loadFromFile(config.k8s.kubeconfig);
  } else {
    kubeconfig.loadFromDefault();
  }

  if (config.k8s.context) {
    kubeconfig.setCurrentContext(config.k8s.context);
  }
}

function createKubeConfig(): KubeConfig {
  const kubeconfig = new KubeConfig();

  const { apiServer, serviceAccountToken } = config.k8s;

  if (apiServer && serviceAccountToken) {
    loadFromServiceAccount(kubeconfig, apiServer, serviceAccountToken);
  } else {
    loadFromLocalConfig(kubeconfig);
  }

  return kubeconfig;
}

const kubeconfig = createKubeConfig();

export const defaultNamespace = config.k8s.namespace;

export const coreV1Api = kubeconfig.makeApiClient(CoreV1Api);
