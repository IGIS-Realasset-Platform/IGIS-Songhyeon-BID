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
