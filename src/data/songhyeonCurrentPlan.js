import { SONGHYEON_GATE_STAGES } from './songhyeonGateStages.js';
import { organizationRoles } from './songhyeonTfData.js';
// 2026-11-29 내부 보고 및 11-30 TF 리드 지시 반영. 후속 날짜는 결재 후 확정.
export const currentPlan = {
  reviewedAt: '2026-12-02',
  title: '민간 주도 TMO · 마스터플랜 수립 및 내부결재',
  weeks: ['11.02–08', '11.09–15', '11.16–22', '11.23–30', '12.01–07', '12.08–14', '12.15–21', '12.22–31'],
  stages: [
    { id: 'direction', title: '민간 주도 추진방향 재정리', period: '11/30부터 · 진행중', weeks: [3, 4],
      result: '민간 실행범위·공공협력 제외 조건·TF 후속 과업', decision: '서울시 공동 추진 없이 실행 가능한 사업기반 정리',
      items: [
        { id: 'strategy', title: '민간 주도 TMO 전략안 보완', taskKeys: ['G1-WS03-T03'], description: '현재 핵심 업무. 11/29 피드백을 반영해 민간 실행 전제와 브랜드·서비스·파트너십 방향을 재정리하고 공동기획 과업으로 연결.' },
        { id: 'conditions', title: '활용 거점·참여 상점·자원 재확인', taskKeys: ['G1-WS01-T06', 'G1-WS02-T02'], description: '쌈지길 등 거점의 사용 가능성, 상점 참여의향, 공간·인력·재원의 제약을 확인. 사용권이나 파트너 선정을 확정한 것으로 보지 않음.', resource: { label: '상점 조사·TOP 10', to: '/map-activities/shop-research' } },
        { id: 'evidence', title: '기존 문제정의·우선 서비스 재검토', taskKeys: ['G1-WS01-T07', 'G1-WS03-T01', 'G1-WS03-T02'], description: '완료된 조사와 인사동 에디션, PoC 1·2 및 MVP 구상을 기초자료로 활용하고 민간 실행여건에 맞춰 보완.' },
      ] },
    { id: 'brief', title: '공동기획 범위·기획비 협의', period: '추진방향 정리 후 · 일정 미정', weeks: [],
      result: '공동기획 과업서·산출물·기간·기획비 승인안', decision: '기획비만 별도 검토·승인, 후속 운영계약과 분리',
      items: [{ id: 'brief', title: '전문 파트너 공동기획 과업·실비 협의', taskKeys: ['TMO-202612-PLANNING-BRIEF'], description: '어반플레이 등 후보의 역량을 활용하되 이지스가 사업목적과 조건을 제시. 과업·기간·산출물·권리·기획 실비를 합의하고 착수 승인. 운영사 선정이나 PoC 예산 승인은 별개.' }] },
    { id: 'masterplan', title: '마스터플랜·성과측정 공동기획', period: '기획 착수 승인 후 · 일정 미정', weeks: [],
      result: '초기 브랜드·서비스·파트너십 마스터플랜 및 성과측정계획', decision: '사업목적·운영모델·투자 판단근거를 내부결재 가능한 수준으로 구체화',
      items: [
        { id: 'masterplan', title: '초기 브랜드·파트너십 마스터플랜 수립', taskKeys: ['TMO-202612-MASTERPLAN', 'G2-WS01-T01', 'G2-WS01-T02', 'G2-WS01-T03', 'G2-WS01-T04', 'G2-WS01-T05', 'G2-WS01-T06', 'G2-WS02-T01', 'G2-WS02-T02', 'G3-WS01-T02', 'G3-WS01-T04', 'G3-WS01-T05'], description: '브랜드·핵심 서비스·상품과 콘텐츠·거점과 상점 연결·참여조건·운영역할을 공동기획. 이지스는 목적·자산 조건·의사결정을 주도하며 전문 파트너는 사업·운영계획을 구체화.' },
        { id: 'measurement', title: '성과측정·사업비·지속운영 구조 설계', taskKeys: ['G3-WS04-T01', 'G3-WS04-T02'], description: '고객 이용·구매·재방문, 상점 재참여, 자산 효과, 운영비 부담주체를 정의. 지표별 기준선·수집방법·담당자·판단기준과 사전 기획비·PoC 실행비를 구분.' },
        { id: 'hypotheses', title: '마스터플랜에 반영할 검증가설 선정', taskKeys: ['G2-WS03-T01', 'G2-WS03-T02'], description: '기존 PoC 구상에서 검증할 가설과 기대효과를 선정. 상세 실행범위·일정·집행예산 확정은 마스터플랜 결재 후 별도 진행.' },
        { id: 'feasibility', title: '마스터플랜 실행조건·결재근거 검토', taskKeys: ['G2-WS02-T03', 'G3-WS01-T01', 'G3-WS01-T03', 'G3-WS02-T01', 'G3-WS02-T02', 'G3-WS03-T01', 'G3-WS03-T02', 'G3-WS04-T03'], description: '공간·인허가·현장운영·안전·고객 접점·비용의 실현 가능성을 결재 전에 확인하고 마스터플랜 승인자료에 종합. 실제 계약·세부 일정·집행은 후속 승인 범위로 구분.' },
      ] },
    { id: 'masterplan-approval', title: '마스터플랜 내부결재', period: '공동기획 완료 후 · 일정 미정', weeks: [],
      result: '사업 추진방향·운영구조·성과측정계획 결재 결과', decision: '마스터플랜 내부결재 완료 후에만 PoC 실행계획 수립',
      items: [{ id: 'masterplan-approval', title: '마스터플랜 내부 보고 및 결재', taskKeys: ['TMO-202612-MASTERPLAN-APPROVAL'], description: '사업 타당성, 초기 브랜드·파트너십, 운영모델, 성과측정계획과 사업비 구상을 심의. 승인·보완·중단 결과를 기록. 이 결재는 PoC 집행 승인이 아님.' }] },
    { id: 'poc-plan', title: 'PoC 실행계획·예산 승인', period: '마스터플랜 결재 후 · 일정 미정', weeks: [],
      result: 'PoC 1·2 과업·일정·책임·집행예산과 준비 완료 확인', decision: '마스터플랜 결재 → 상세 실행계획 → PoC 실행비 별도 결재',
      items: [
        { id: 'poc-scope', title: 'PoC 범위·검증방법·운영조건 구체화', taskKeys: ['G4-WS03-T01', 'G4-WS03-T02', 'G4-WS03-T03'], description: '승인된 마스터플랜 안에서 PoC 1·2의 대상·규모·기간·실행과업·담당자·평가방법을 확정.' },
        { id: 'poc-readiness', title: '거점·파트너·계약·현장 준비', taskKeys: ['G4-WS01-T01', 'G4-WS01-T02', 'G4-WS01-T03', 'G4-WS01-T04', 'G4-WS02-T01', 'G4-WS02-T03', 'G4-WS02-T04', 'G5-WS01-T01', 'G5-WS01-T02', 'G5-WS02-T01', 'G5-WS03-T01', 'G5-WS04-T01'], description: '마스터플랜 결재 후 공간·계약·인력·운영절차와 도구의 상세 실행계획을 준비. PoC 집행비 결재 후 착수.' },
        { id: 'poc-approval', title: 'PoC 실행비 별도 결재 및 착수 판단', taskKeys: ['G5-WS01-T03'], description: '5~10억 원 등 종전 예산은 검토 가정이며 확정액이 아님. 실제 견적과 범위를 다시 산출해 집행예산을 별도 승인한 뒤 착수.' },
      ] },
    { id: 'poc', title: 'PoC 실행·평가 및 후속 판단', period: 'PoC 실행 승인 후 · 일정 미정', weeks: [],
      result: '운영성과·반복운영 가능성·MVP 및 IOTA 적용조건', decision: '성과에 따른 유지·보완·중단·확대 판단',
      items: [
        { id: 'poc', title: 'PoC 운영·성과 기록 및 평가', taskKeys: ['G6-WS01-T01', 'G6-WS01-T02', 'G6-WS01-T03', 'G6-WS01-T04', 'G6-WS01-T05', 'G6-WS01-T06', 'G6-WS01-T07', 'G6-WS01-T08'], description: '승인 범위 안에서 실행하고 이용·구매·재참여·자산 효과·비용을 측정. MVP와 IOTA 서울 적용은 검증 결과에 따라 별도 판단.' },
        { id: 'public-later', title: '성과 기반 공공협력 필요성 검토', taskKeys: ['G3-WS03-T03'], description: '민간 운영성과와 지역 편익 확인 후 민간만으로 해결하기 어려운 과제에 한해 공공의 역할과 협의시점을 검토.' },
      ] },
  ],
};

// The existing seven-column execution framework retains its layout.
export const currentExecutionStages = [
  { short: '자산·공간·운영·관계 사실 정리', gate: '사전 조사자료·출처 확인', status: '이력' },
  { short: '현장 문제·이용자·운영파트너 조사', gate: '문제와 기회영역 정리', status: '이력' },
  { short: '민간 추진방향 보완·공동기획 협의·브랜드와 서비스 마스터플랜 수립', gate: '서비스 가설과 마스터플랜 초안 정리', status: '현재' },
  { short: '공간·원가·운영조건·성과측정계획 검토 및 마스터플랜 내부결재', gate: '마스터플랜 내부결재 후 PoC 실행계획 구체화', status: '후속' },
  { short: '승인된 마스터플랜에 따른 PoC 범위·파트너십·운영계획 구체화', gate: '실행범위와 협업조건 합의', status: '후속' },
  { short: 'PoC 실행계획·집행예산 별도 결재 및 현장 준비', gate: '실행비 승인·착수조건 확인', status: '후속' },
  { short: 'PoC 운영·성과측정 및 MVP·IOTA 적용 검토', gate: '유지·보완·중단·확대 판단', status: '후속' },
].map((stage, id) => ({ ...stage, id, title: SONGHYEON_GATE_STAGES[id] }));
export const currentExecutionContext = {
  currentStage: { id: 2, code: 'G2 서비스 가설 · BID-026 진행중', name: '민간 주도 TMO 전략안 보완', objective: 'BID-079 보고·피드백을 반영해 전략안을 수정하고, 공동기획 과업과 마스터플랜을 구체화합니다. G3 거점·인력·재원 조건 확인은 병행합니다.' },
  coreValue: '지역과 자산을 함께 운영하는 TMO 역량 확보',
  definition: '송현·인사에서 민간 운영기반과 성과를 검증하고, 검증한 운영방식과 파트너십을 IOTA 서울에 적용합니다.',
};
export const currentReportSummary = 'BID-079 대표님 TMO 전략 보고 및 피드백 정리 · 완료 (079·080 통합) / BID-026 민간 주도 TMO 전략안 보완 · 진행중';

// The lower execution plan uses exactly the same seven Gates as the task board.
export const currentWorkPlanPhases = [
  { title: '사전 조사자료 정리', status: '이력', question: '사업 검토에 필요한 근거자료가 확보되어 있는가?',
    objective: '기존 국내외 사례·권역·자산·인구 조사결과를 보존하고 최신 전략의 근거로 활용합니다.',
    tasks: ['국내외 사례·성과요인 정리', '권역·자산·이용자 자료 취합', '자료 출처·기준일·미확인사항 관리'] },
  { title: '현장 문제·이용자·운영여건 확인', status: '보완조사', question: '실제 고객·상점·자산 운영자의 문제와 수요는 무엇인가?',
    objective: '현장조사·운영파트너 사전 미팅 이력을 유지하고, 남은 인터뷰와 문제·수요 확인을 진행합니다.',
    tasks: ['현장조사·문제정의 결과 활용', 'BID-018 운영파트너 사전 미팅 완료 이력', '자산 운영자 인터뷰·문제와 수요 보완'] },
  { title: '민간 주도 전략·마스터플랜 수립', status: '진행', question: '민간이 실행할 브랜드·서비스·파트너십은 무엇인가?',
    objective: 'BID-079 보고·피드백을 근거로 BID-026 전략안을 보완합니다. 이지스가 목적과 조건을 정하고 전문 파트너 후보의 경험을 활용해 공동기획합니다.',
    tasks: ['BID-026 전략 보완·우선 서비스 재검토', 'BID-081 공동기획 과업·실비 협의 및 착수 승인', 'BID-082 브랜드·서비스·파트너십 마스터플랜'] },
  { title: '실행조건 검토·마스터플랜 내부결재', status: '조건 확인 병행', question: '공간·참여자·비용·성과측정 근거로 사업 추진을 판단할 수 있는가?',
    objective: 'G2 기획과 병행해 거점·인력·재원·필수 인허가를 확인합니다. 실행조건·성과측정·사업비 가정을 종합한 뒤 마스터플랜을 내부결재합니다.',
    tasks: ['BID-019 거점·인력·재원 및 참여조건 확인', 'BID-049·050 비용 구분·성과측정계획', 'BID-051 결재자료 종합 → BID-083 마스터플랜 결재'] },
  { title: '결재 후 PoC 상세계획 구체화', status: '결재 후', question: '승인된 마스터플랜을 어떤 범위와 운영방식으로 검증할 것인가?',
    objective: '마스터플랜 내부결재 완료 후 PoC 1·2의 대상·규모·기간·파트너 역할·운영조건을 구체화합니다.',
    tasks: ['BID-060 PoC 실행범위·검증방법 확정', '거점·참여 파트너 역할·운영조건 합의', '계약·보험·회계 및 보고·이슈관리 계획'] },
  { title: '실행 준비·PoC 예산 별도 결재', status: '후속', question: '책임·운영·측정 준비와 집행예산이 별도로 승인되었는가?',
    objective: '고객 안내·예약·측정 도구와 현장 준비사항을 점검하고 PoC 실행계획·집행예산을 별도 결재합니다. 기존 통합플랫폼을 활용합니다.',
    tasks: ['BID-058·059 기존 도구·플랫폼의 PoC 항목 준비', '현장·인력·안전·계약·데이터 수집 준비 확인', 'BID-065 PoC 실행계획·집행예산 별도 결재'] },
  { title: 'PoC 실행·평가 및 후속 판단', status: '실행 승인 후', question: '실제 이용·구매·재참여와 지속운영 가능성이 확인되었는가?',
    objective: '승인 범위 안에서 실증하고 고객·상점·자산 효과와 운영비를 평가합니다. 결과에 따라 MVP·IOTA 적용을 판단하며 공공협력은 필요가 확인된 부분에 한해 검토합니다.',
    tasks: ['BID-069 승인된 PoC 현장 실행', '이용·구매·재참여·자산 효과·운영비 측정', '유지·보완·중단·MVP 전환 및 IOTA 적용 검토'] },
].map((phase, index) => ({ ...phase, id: `G${index}`, stage: SONGHYEON_GATE_STAGES[index],
  track: 'TF 공동', owner: 'TF 리드·기획추진센터·공간솔루션센터', gate: currentExecutionStages[index].gate }));

export const currentOrganizationRoles = organizationRoles.map(role => role.organization !== '기획추진실' ? role : {
  ...role, responsibilities: [
    '민간 주도 TMO 사업구조·공동기획 과업 및 단계별 결재사항 정리',
    '초기 공공 공동추진 업무는 중단 유지, 성과 확보 후 필요한 공공 역할만 검토',
    '송현·인사 운영성과의 MVP 전환 및 IOTA 적용조건 검토',
  ],
});
export const currentDecisionBoundaries = [
  { item: '사전 공동기획 과업·실비', availableStage: '공동기획 착수 전', reason: '과업·기간·산출물·비용 검토 후 별도 승인. 후속 운영계약 보장 없음' },
  { item: '마스터플랜 내부결재', availableStage: '공동기획 완료 후', reason: '초기 브랜드·서비스·파트너십·성과측정·사업비 구상 승인' },
  { item: 'PoC 실행범위·일정·예산', availableStage: '마스터플랜 결재 후', reason: '상세 실행계획과 실제 견적을 마련하고 실행비 별도 결재' },
  { item: 'MVP·IOTA 서울 적용', availableStage: 'PoC 평가 후', reason: '성과·반복운영 가능성과 자산별 조건을 확인한 뒤 판단' },
  { item: '공공 협력', availableStage: '민간 기반·성과 확보 후', reason: '민간만으로 해결하기 어려운 과제에 한해 역할·목적을 정해 협의' },
];
