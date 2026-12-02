import { SONGHYEON_GATE_STAGES } from './songhyeonGateStages.js';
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
        { id: 'direction', title: '대표님 피드백 반영 및 민간 주도 전환', taskKeys: ['TMO-20261130-DIRECTION'], description: '11/29 내부 보고 피드백을 반영. 초기 공공 예산·공간·후원을 전제하지 않고, 성과 확인 후 필요한 공공 협력을 검토.' },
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
  currentStage: { id: 2, code: 'G2 서비스 가설 · 11/29 보고 후', name: '민간 주도 추진방향·마스터플랜 구체화', objective: '공공 공동 추진을 초기 전제로 두지 않고, 확보 가능한 공간·참여자·운영조건을 기준으로 계획을 다시 정리합니다.' },
  coreValue: '지역과 자산을 함께 운영하는 TMO 역량 확보',
  definition: '송현·인사에서 민간 운영기반과 성과를 검증하고, 검증한 운영방식과 파트너십을 IOTA 서울에 적용합니다.',
};
const phaseGates = { direction: 'G2 서비스 가설', brief: 'G2 서비스 가설', masterplan: 'G2 서비스 가설 · G3 실행조건', 'masterplan-approval': 'G3 실행조건', 'poc-plan': 'G4 MVP·협력 · G5 실행준비', poc: 'G6 실증·학습' };
export const currentWorkPlanPhases = currentPlan.stages.map((stage, index) => ({
  id: stage.id, stage: phaseGates[stage.id], title: stage.title, track: 'TF 공동', owner: 'TF 리드·기획추진센터·공간솔루션센터',
  status: index === 0 ? '진행' : '후속', objective: stage.result, question: stage.decision,
  tasks: stage.items.map(item => item.title), gate: stage.decision,
}));
export const currentDecisionBoundaries = [
  { item: '사전 공동기획 과업·실비', availableStage: '공동기획 착수 전', reason: '과업·기간·산출물·비용 검토 후 별도 승인. 후속 운영계약 보장 없음' },
  { item: '마스터플랜 내부결재', availableStage: '공동기획 완료 후', reason: '초기 브랜드·서비스·파트너십·성과측정·사업비 구상 승인' },
  { item: 'PoC 실행범위·일정·예산', availableStage: '마스터플랜 결재 후', reason: '상세 실행계획과 실제 견적을 마련하고 실행비 별도 결재' },
  { item: 'MVP·IOTA 서울 적용', availableStage: 'PoC 평가 후', reason: '성과·반복운영 가능성과 자산별 조건을 확인한 뒤 판단' },
  { item: '공공 협력', availableStage: '민간 기반·성과 확보 후', reason: '민간만으로 해결하기 어려운 과제에 한해 역할·목적을 정해 협의' },
];
