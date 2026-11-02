// Planning windows only: task-board deadlines and historical schedules stay unchanged.
export const novemberPlan = {
  reviewedAt: '2026-11-02',
  title: '전략안 구체화·내부 검토·보고 준비',
  weeks: ['11.02–08', '11.09–15', '11.16–22', '11.23–30'],
  stages: [
    {
      id: 'strategy', title: '전략안 구체화', period: '11월 1–2주 · 검토안', weeks: [0, 1],
      result: 'TMO 사업화 전략 초안과 우선 추진사업 후보',
      decision: '해결할 문제·핵심 이용자·우선 추진사업 정리',
      items: [
        { id: 'draft', title: 'TMO 사업화 전략 및 제안 초안 작성',
          description: '기존 조사와 현장관찰을 근거로 대상 권역·이용자·사업방향을 정리하고, 우선 검토할 기회영역을 좁힘.',
          taskKeys: ['G1-WS03-T01', 'G1-WS03-T02', 'G1-WS03-T03'] },
        { id: 'conditions', title: '자산·상점·운영파트너의 참여 여건 확인',
          description: '상점 숏리스트와 자산 운영자 인터뷰를 활용해 제공 가능한 공간·콘텐츠·인력·재원과 미확인 조건을 전략안에 반영.',
          taskKeys: ['G1-WS01-T05', 'G1-WS01-T06', 'G1-WS01-T07', 'G1-WS02-T02'],
          resource: { label: '상점 조사·TOP 10', to: '/map-activities/shop-research' } },
      ],
    },
    {
      id: 'review', title: '내부 검토·보완', period: '11월 1–3주 · 검토안', weeks: [0, 1, 2],
      result: '내부 검토의견을 반영한 전략안 및 미결사항 목록',
      decision: '보고할 제안과 추가 확인이 필요한 내용 구분',
      items: [
        { id: 'feedback', title: '전략안 논리·사업내용 내부 검토',
          description: '추진 필요성, 이지스 자산 활용방안, 서울시 협력내용을 검토하고 의견을 반영. 수치와 사례의 출처도 함께 확인.',
          taskKeys: [], statedStatus: '진행중', statusSource: '11.02 리드 공유 기준', owner: 'TF 리드·TF 공동' },
        { id: 'scope', title: '역할·비용·공공협력 조건 보완',
          description: '이지스와 서울시의 역할, 예상 비용·재원, 필요한 협의사항을 제안 수준으로 정리. 미확정 조건은 별도로 표시.',
          taskKeys: ['G3-WS01-T02', 'G3-WS03-T03', 'G3-WS04-T01'] },
      ],
    },
    {
      id: 'report', title: '보고자료 정리', period: '11월 3–4주 · 검토안', weeks: [2, 3],
      result: '보고용 요약자료·상세 근거·예상 질의응답',
      decision: '보고 대상·보고일·요청할 의사결정 사항 확정',
      items: [
        { id: 'deck', title: '보고용 자료와 근거자료 정리',
          description: '전략안의 핵심 제안, 기대효과, 협력 요청사항을 압축하고 상세 근거를 별첨으로 정리.',
          taskKeys: [], statedStatus: '예정', statusSource: '추가 추진항목', owner: 'TF 리드·기획추진센터' },
        { id: 'briefing', title: '최종 내부 검토 및 보고 준비',
          description: '예상 질문과 답변, 미결사항, 보고 후 결정할 내용을 정리. 실제 보고 일정은 내부 협의 후 확정.',
          taskKeys: [], statedStatus: '예정', statusSource: '보고일 미정', owner: 'TF 리드·TF 공동' },
      ],
    },
    {
      id: 'next', title: '보고 후 실행범위 결정', period: '보고 후 · 일정 미정', weeks: [],
      result: '승인 범위에 따른 후속 실행계획',
      decision: '추진범위·담당·예산·협의 순서를 결정한 뒤 실행일정 수립',
      items: [
        { id: 'followup', title: '보고 결과 반영 및 후속 계획 수립',
          description: '보고 결과에 따라 서비스·대상·파트너·예산 범위를 조정. 계약·보험·현장인력·실증 운영·평가는 범위가 정해진 뒤 세부 일정 수립.',
          taskKeys: ['G4-WS03-T01', 'G5-WS01-T03'] },
      ],
    },
  ],
};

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
  { id: '20261105-urbanplay', date: '2026-11-05', title: '어반플레이 사전 조율 미팅', planItem: 'conditions', taskKeys: ['G1-WS01-T05'], note: '11/5 예정. 가능한 서비스·운영여건과 협의사항 정리.' },
  { id: 'internal-am-funds', title: 'IGIS 내부 협의 · AM·자금', planItem: 'scope', taskKeys: ['G3-WS04-T01'], note: '자산 활용 및 자금 관련 내부 협의 필요. 일정 미정.' },
  { id: 'gs-parnas', title: 'GS리테일·파르나스(GS P&L) 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T05'], note: '호텔·리테일 협력 가능성 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'insa-association', title: '인사전통문화보존회 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T05'], note: '지역 협력 및 참여조건 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'insa-shops', title: '인사동 업체 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T05'], note: '상점 후보의 참여의향·제공 가능 콘텐츠 확인을 위한 미팅 필요. 일정 미정.' },
  { id: 'kcdf', title: 'KCDF 후속 협의', planItem: 'conditions', taskKeys: ['G1-WS01-T05'], note: '공예기관 협력 가능성 구체화를 위한 미팅 필요. 일정 미정.' },
  { id: 'seoul-departments', title: '서울시 개별 조직 후속 협의', planItem: 'scope', taskKeys: ['G3-WS03-T03'], note: '전략안 관련 조직별 협의사항과 역할 확인. 일정 미정.' },
];
