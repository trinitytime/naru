export type TaskStatus = "queued" | "running" | "completed";
export type TaskResultStatus = "success" | "failed";

/**
 * core와 worker가 HTTP로 주고받는 task의 공통 형태.
 * status/createdAt 등은 core가 채워서 내려주며, worker는 읽기 전용으로 사용한다.
 */
export interface Task<T = unknown, R = unknown> {
  id: string; // UUID
  type?: string; 
  payload: T; // worker가 수행할 작업에 필요한 데이터
  log?: string; // worker가 수행 중에 남긴 로그
  result?: R; // worker가 수행 후에 남긴 결과
  resultStatus?: TaskResultStatus; // worker가 수행 후에 남긴 결과 상태
  status: TaskStatus; // queued, running, completed
  createdAt: string; // 생성 시각
  dequeuedAt?: string; // 실제 worker가 작업을 시작한 시각
  heartbeatAt?: string; // 마지막 heartbeat 시각
  completedAt?: string; // 작업 완료 시각
}
