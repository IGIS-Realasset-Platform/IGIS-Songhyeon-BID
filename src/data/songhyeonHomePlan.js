import { currentExecutionContext, currentExecutionStages } from './songhyeonCurrentPlan.js';

// Homepage summaries follow the agreed plan, never an elapsed-calendar estimate.
export const homeGateStages = currentExecutionStages.map(stage => ({
  ...stage, code: stage.title.split(' ')[0], shortTitle: stage.title.slice(3),
}));
export const homeExecutionSteps = [
  { id: 'plan', stage: 'G2', title: '전략·공동기획', description: '민간 주도 전략을 보완하고 기획 과업·실비를 승인한 뒤, 전문 파트너 후보와 마스터플랜을 구체화합니다.', gate: '브랜드·서비스·파트너십 및 성과측정계획' },
  { id: 'masterplan-approval', stage: 'G3', title: '마스터플랜 결재', description: '거점·참여자·원가·운영조건을 확인하고 사업 타당성과 마스터플랜을 내부 보고·결재합니다.', gate: '마스터플랜 승인 · PoC 집행 승인과 구분' },
  { id: 'poc-plan', stage: 'G4', title: 'PoC 상세계획', description: '마스터플랜 결재 후 PoC의 대상·범위·기간·파트너 역할과 검증방법을 구체화합니다.', gate: '실행과업·책임·협업조건 합의' },
  { id: 'execution-approval', stage: 'G5', title: '실행비 별도 결재', description: '실제 견적에 따라 집행예산을 별도 결재하고 계약·인력·안전·측정 도구를 준비합니다.', gate: 'PoC 실행비 승인·착수조건 확인' },
  { id: 'evaluation', stage: 'G6', title: 'PoC 실행·평가', description: '이용·구매·재참여·자산 효과와 비용을 측정하고 MVP 전환 및 IOTA 서울 적용을 판단합니다.', gate: '유지·보완·중단·확대 판단' },
];

export function getHomePlanOverview(tasks = []) {
  const taskCounts = Object.fromEntries(['미착수', '진행중', '완료', '중단'].map(status => [status,
    tasks.filter(task => task.status === status).length,
  ]));
  return {
    currentStage: homeGateStages[currentExecutionContext.currentStage.id],
    currentWork: currentExecutionContext.currentStage.name,
    taskCounts, taskTotal: tasks.length,
  };
}
