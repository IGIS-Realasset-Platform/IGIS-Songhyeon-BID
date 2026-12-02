import { currentPlan } from './songhyeonCurrentPlan.js';

// Kept export name for existing schedule consumers; current plan reviewed 2026-12-02.
export const novemberPlan = currentPlan;

export function resolvePlanItem(item, tasks) {
  const byKey = new Map(tasks.map(task => [task.sourceKey, task]));
  const linkedTasks = item.taskKeys.map(key => byKey.get(key)).filter(Boolean);
  let status = item.statedStatus || '확인 필요';
  if (item.taskKeys.length) {
    if (linkedTasks.length !== item.taskKeys.length) status = '연결 확인 필요';
    else if (linkedTasks.every(task => task.status === '완료')) status = '완료';
    else if (linkedTasks.some(task => task.status === '진행중')) status = '진행중';
    else if (linkedTasks.every(task => task.status === '중단')) status = '중단';
    else if (linkedTasks.some(task => task.status === '완료')) status = '일부 완료';
    else if (linkedTasks.some(task => task.status === '중단')) status = '확인 필요';
    else status = '미착수';
  }
  return { ...item, linkedTasks, status };
}

export function planTaskGroups(tasks) {
  const linkedKeys = new Set(novemberPlan.stages.flatMap(stage => stage.items.flatMap(item => item.taskKeys)));
  return {
    completed: tasks.filter(task => task.status === '완료'),
    remaining: tasks.filter(task => task.status !== '완료' && !linkedKeys.has(task.sourceKey)),
  };
}

// User-shared meeting log (2026-11-02). Event status does not overwrite task status.
export const meetingHistory = [
  { id: '20261105-urbanplay', date: '2026-11-05', title: '어반플레이 운영파트너 사전 미팅 완료', topic: 'partner', taskKeys: ['G1-WS01-T05'], source: '11/30 리드 확인', note: '운영 경험·협업 가능성·예산 시나리오 확인. 운영사 선정·계약과 구분.' },
  { id: '20261129-report', date: '2026-11-29', title: '대표님 TMO 전략 보고 및 피드백 정리', topic: 'internal', taskKeys: ['TMO-20261129-REPORT'], source: '11/30 리드 확인', note: '보고·피드백은 BID-079에 통합. 민간 주도 전략 수정은 BID-026에서 진행. 마스터플랜 승인이나 PoC 실행 승인과 구분.' },
  { id: '20260728-field', date: '2026-07-28', title: '송현·인사동 1차 답사', topic: 'field', taskKeys: ['G0-WS01-T05'], note: '8월 착수 이전의 선행 답사. 타임라인 표시범위 이전 일정.' },
  { id: '20260902-seoul', date: '2026-09-02', title: '서울시 주택부동산수석 설명자료 제공', topic: 'public', taskKeys: ['G3-WS03-T04'], note: '김세신 주택부동산수석 대상 설명자료 제공.' },
  { id: '20260908-seoul', date: '2026-09-08', title: '서울시 관계자 미팅', topic: 'public', taskKeys: ['G3-WS03-T04'], note: '김세신 주택부동산수석, 최승호 공공개발담당관 개발정책팀장, 송동욱 공공개발담당관 과장, 이광구 도시공간전략과 과장 미팅.' },
  { id: '20260909-pm', date: '2026-09-09', title: '쌈지길 PM 미팅', topic: 'data', taskKeys: ['G1-WS01-T02'], note: '쌈지길 자산 운영관계자 미팅.' },
  { id: '20260917-funds', date: '2026-09-17', title: '고유자금 활용 관련 내부 미팅', topic: 'internal', taskKeys: ['G3-WS04-T01'], note: '경영지원부문과 고유자금 활용 관련 협의. 자금 확정이나 승인과 구분.' },
  { id: '20260922-field', date: '2026-09-22', title: '송현·인사동 2차 답사 · 가이드 투어', topic: 'field', taskKeys: ['G0-WS01-T05'], needsDateCheck: true, note: '이번 공유 일정은 9/22, 업무보드 현장조사 완료기록은 9/21로 기재. 날짜 확인 필요. 업무보드 원문은 변경하지 않음.' },
  { id: '20261002-field', date: '2026-10-02', title: '송현·인사동 3차 답사 · 엔틱&아트 페어', topic: 'field', taskKeys: ['G0-WS01-T05'], note: '인사동 엔틱&아트 페어 방문.' },
  { id: '20261007-report', date: '2026-10-07', title: '서울시장 보고용 자료 제공', topic: 'public', taskKeys: ['G3-WS03-T04'], note: '서울시 측에 시장 보고용 자료 제공. 시장 보고 완료 여부와는 구분.' },
  { id: '20261015-partner', date: '2026-10-15', title: '서울시 야간경제·어반플레이 접점 확보', topic: 'partner', taskKeys: ['G1-WS01-T05'], note: '서울시 이지현 야간경제총괄특보, 어반플레이 홍주석 대표 컨택포인트 확보.' },
  { id: '20261022-kcdf', date: '2026-10-22', title: 'KCDF 공예현장 라운드테이블 2일차 참여', topic: 'partner', taskKeys: ['G1-WS01-T05'], note: 'KCDF 2026 공예현장 라운드테이블 참여 및 신정현 공예문화연구팀장 컨택포인트 확보.' },
  { id: '20261023-kcdf', date: '2026-10-23', title: 'KCDF 공예현장 라운드테이블 3일차 참여', topic: 'partner', taskKeys: ['G1-WS01-T05'], note: '공예현장 관계자 의견 및 협력 가능성 파악.' },
];
export const upcomingMeetings = [
  { id: 'internal-am-funds', title: 'IGIS 내부 협의 · AM·자금', planItem: 'measurement', taskKeys: ['G3-WS04-T01'], note: '자산 활용 및 자금 관련 내부 협의 필요. 일정 미정.' },
  { id: 'gs-parnas', title: 'GS리테일·파르나스(GS P&L) 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T06'], note: '호텔·리테일 협력 가능성 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'insa-association', title: '인사전통문화보존회 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T06'], note: '지역 협력 및 참여조건 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'insa-shops', title: '인사동 업체 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T06'], note: '상점 후보의 참여의향·제공 가능 콘텐츠 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'kcdf', title: 'KCDF 후속 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T06'], note: '공예기관 협력 가능성 구체화를 위한 미팅 필요. 일정 미정.' },
];
