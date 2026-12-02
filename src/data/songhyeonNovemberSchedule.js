import { novemberPlan, resolvePlanItem, meetingHistory, upcomingMeetings } from './songhyeonNovemberPlan.js';
import { SONGHYEON_GATE_STAGES, getExistingTaskGate, normalizeSonghyeonGateStage } from './songhyeonGateStages.js';
import { currentExecutionStages } from './songhyeonCurrentPlan.js';

export const SCHEDULE_PERIOD_WIDTH = 48;
export const milestoneWeeks = [8, 9, 10, 11, 12].flatMap((month, monthIndex) => [0, 1, 2, 3].map(index => ({
  week: monthIndex * 4 + index + 1, weekOfMonth: index + 1, month,
  startDate: `2026-${String(month).padStart(2, '0')}-${String(index * 7 + 1).padStart(2, '0')}`,
  endDate: `2026-${String(month).padStart(2, '0')}-${String(index === 3 ? new Date(Date.UTC(2026, month, 0)).getUTCDate() : index * 7 + 7).padStart(2, '0')}`,
  dateLabel: `${month}월 ${index + 1}주`, stage: '', isGateWeek: false,
})));
const historyStage = {
  code: 'G0', title: '조사·현장확인 및 추진이력', shortTitle: '조사·추진이력',
  objective: '8월부터 진행한 사례·권역·자산 조사와 현장방문, 문제정의 결과',
  weeks: Array.from({ length: 16 }, (_, index) => index),
  responsible: ['TF 공동'], accountable: '송현·인사 TMO TF', items: [],
};
const taskGate = task => normalizeSonghyeonGateStage(task?.gateStage || getExistingTaskGate(task?.sourceKey));
export const buildMilestoneStages = (tasks = []) => SONGHYEON_GATE_STAGES.map((label, index) => {
  const byKey = new Map(tasks.map(task => [task.sourceKey, task]));
  const gateFor = key => taskGate(byKey.get(key) || { sourceKey: key });
  const code = label.split(' ')[0];
  const items = novemberPlan.stages.flatMap(phase => phase.items.flatMap(item => {
    // Public cooperation is a later decision, not a reactivation of stopped work.
    if (item.id === 'public-later') return [];
    const taskKeys = item.taskKeys.filter(key => gateFor(key) === label && byKey.get(key)?.status !== '중단');
    if (!taskKeys.length) return [];
    const split = new Set(item.taskKeys.map(gateFor)).size > 1;
    return [{ ...item, id: split ? `${item.id}-${code}` : item.id, planItemId: item.id,
      taskKeys, period: phase.period, result: phase.result, decision: phase.decision,
      weeks: phase.weeks.map(week => week + 12) }];
  }));
  return { code, title: label.slice(3), shortTitle: label.slice(3), items,
    // Summary dots indicate historical work/current direction change, not future deadlines.
    weeks: index < 2 ? historyStage.weeks : index === 2 ? [15] : [],
    objective: currentExecutionStages[index].gate, decision: currentExecutionStages[index].gate,
    result: currentExecutionStages[index].short, period: index < 2 ? '기존 조사·협의 이력' : '일정은 과업·결재에 따라 확정',
    responsible: ['TF 리드', '기획추진센터', '공간솔루션센터'], accountable: '송현·인사 TMO TF' };
});
export const milestoneStages = buildMilestoneStages();
const itemOutputs = {
  strategy: '민간 주도 전략 수정안·공동기획 요구사항',
  conditions: '거점 사용조건·참여의향·인력·재원 확인표',
  evidence: '문제·수요 근거와 우선 서비스 선정안',
  brief: '공동기획 과업서·산출물·기간·기획비 승인안',
  masterplan: '브랜드·서비스·파트너십·운영역할 마스터플랜',
  measurement: '성과지표·측정방법·비용 구분·부담주체',
  hypotheses: '검증가설·기대효과·판단기준',
  feasibility: '공간·운영·원가·인허가 검토 및 결재자료',
  'masterplan-approval': '마스터플랜 내부결재 결과·보완조건',
  'poc-scope': '결재 후 PoC 대상·범위·기간·평가방법',
  'poc-readiness': '파트너 역할·계약·인력·도구·현장 준비계획',
  'poc-approval': 'PoC 실행계획·집행예산 별도 결재 결과',
  poc: '실증 결과·성과평가·후속 사업화 판단',
};
export const responsibilityMatrix = [{
  id: 'history', stage: 'G0', category: '조사·추진이력', task: '기존 조사·현장방문·문제정의 결과 취합',
  responsible: 'TF 공동', consulted: ['기획추진센터', '공간솔루션센터'], external: '자산 운영자·지역 상점',
  output: '사례조사·인구분석·현장기록·문제정의 초안', gatePoint: '완료된 조사결과를 전략안의 근거로 활용',
}, ...milestoneStages.flatMap(stage => stage.items.map(item => ({
  id: item.id, stage: stage.code, category: stage.title, task: item.title,
  responsible: item.owner?.split('·')[0] || (item.planItemId === 'conditions' ? '기획추진센터' : 'TF 리드'),
  consulted: ['기획추진센터', '공간솔루션센터'], external: item.planItemId === 'conditions' ? '자산 운영자·상점·운영파트너 후보' : '협의 필요 시 확인',
  output: itemOutputs[item.planItemId] || item.result, gatePoint: item.decision,
})))];

responsibilityMatrix.splice(1, 0, {
  id: 'public-history', stage: 'G3·G4', category: '서울시 협의·보고', task: '기존 협의·보고 이력 보존 · 공동추진 중단',
  responsible: 'TF 리드', consulted: ['기획추진센터'], external: '서울시 관련 조직',
  output: '설명자료·미팅 기록·중단 사유', gatePoint: '기존 업무는 중단 유지. 민간 기반·성과 확인 후 필요한 협력만 별도 검토',
});

export function getSonghyeonTodayMarker(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date).map(part => [part.type, part.value]));
  const isoDate = `${parts.year}-${parts.month}-${parts.day}`;
  const periodIndex = milestoneWeeks.findIndex(week => isoDate >= week.startDate && isoDate <= week.endDate);
  if (periodIndex < 0) return null;
  const week = milestoneWeeks[periodIndex];
  const day = value => Date.parse(`${value}T00:00:00Z`);
  const periodProgress = (day(isoDate) - day(week.startDate) + 43200000) / (day(week.endDate) - day(week.startDate) + 86400000);
  return { isoDate, dateLabel: `오늘 ${Number(parts.month)}.${Number(parts.day)}`, periodIndex, periodProgress,
    left: 430 + (periodIndex + periodProgress) * SCHEDULE_PERIOD_WIDTH };
}

const statusMap = { 완료: 'completed', 진행중: 'in_progress', 미착수: 'not_started', 예정: 'planned', 중단: 'cancelled', '일부 완료': 'in_progress' };
const undatedRange = { startIndex: null, endIndex: null, startDate: '', endDate: '' };

function recordedDates(task) {
  const dateOnly = value => {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return '';
    return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' });
  };
  const started = dateOnly(task.startedAt);
  const completed = task.status === '완료' ? dateOnly(task.completedAt) : '';
  const startDate = started || dateOnly(task.startDate);
  const endDate = completed || dateOnly(task.dueDate);
  return {
    startDate, endDate: endDate && startDate && endDate < startDate ? '' : endDate,
    dateBasis: completed ? (started ? '착수·완료 처리일' : '시작일 등록값·완료 처리일') : '업무보드 등록기간 · 실제일 미확인',
  };
}

function historyCategory(task) {
  if (['G3-WS03-T03', 'G3-WS03-T04', 'G4-WS02-T02'].includes(task.sourceKey)) return ['public', '서울시 협의·보고 이력'];
  if (task.sourceKey === 'TMO-20261129-REPORT') return ['internal', '내부 보고·협의'];
  if (task.sourceKey === 'G1-WS01-T05') return ['partner', '운영파트너 접점'];
  if (task.sourceKey.match(/^G0-WS01-T0[1-3]$/)) return ['cases', '국내외 사례조사·성과요인'];
  if (/현장|문제|경계선|심층|적용요소/.test(task.taskName)) return ['field', '현장확인·문제정의·적용방향'];
  return ['data', '권역·자산·인구조사 및 자료체계'];
}

function groupRange(children) {
  const dated = children.filter(item => item.startDate && item.endDate);
  return dated.length ? {
    startDate: dated.map(item => item.startDate).sort()[0],
    endDate: dated.map(item => item.endDate).sort().at(-1),
  } : {};
}

// View projection only. Never remove original rows/links or rewrite board deadlines.
export function buildNovemberSchedule(workspace = { tasks: [], rows: [], links: [] }) {
  const items = [];
  const links = [...workspace.links];
  const rows = new Map(workspace.rows.map(row => [row.sourceKey, row]));
  const tasks = new Map(workspace.tasks.map(task => [task.sourceKey, task]));
  const addTaskLink = key => {
    if (!links.some(link => link.scheduleSourceKey === key && link.taskSourceKey === key))
      links.push({ id: `plan-${key}`, scheduleSourceKey: key, taskSourceKey: key, synthetic: true });
  };
  const eventRow = (event, parentSourceKey, stage, upcoming = false) => {
    const sourceKey = `MEETING-${event.id}`;
    for (const taskKey of event.taskKeys) if (tasks.has(taskKey)) links.push({
      id: `event-${event.id}-${taskKey}`, scheduleSourceKey: sourceKey, taskSourceKey: taskKey, synthetic: true,
    });
    return { sourceKey, parentSourceKey, stage, itemType: 'task', planningOnly: true,
      displayName: event.title, leadLabel: 'TF 공동', status: upcoming ? 'planned' : 'completed',
      startDate: event.date || '', endDate: event.date || '',
      categoryMain: `${event.date ? event.date.slice(5).replace('-', '.') : '일정 미정'} · ${event.needsDateCheck ? '날짜 확인 필요' : upcoming ? '예정' : '미팅·외부 일정 기록'}`,
      sourceText: `${event.note}\n출처: ${event.source || '11/2 공유 미팅 및 외부 일정'}. 개별 일정 이력이며 연결 업무의 전체 완료 여부와 구분.`,
      dateBasis: upcoming ? '사용자 공유 예정일' : '사용자 공유 일정', isMeeting: true };
  };
  const stages = buildMilestoneStages(workspace.tasks);
  const currentKeys = new Set(stages.flatMap(stage => stage.items.flatMap(item => item.taskKeys)));
  const historical = workspace.tasks.filter(task => !currentKeys.has(task.sourceKey) && ['완료', '진행중', '중단'].includes(task.status));
  const history = { sourceKey: 'NOV26-HISTORY', itemType: 'lv1', stage: '', parentSourceKey: null,
    displayName: '기존 조사·현장확인 및 추진이력', leadLabel: 'TF 공동', categoryMain: '8월부터 · 통합업무보드 기준', status: 'unknown', planningOnly: true };
  items.push(history);
  const historicalRows = historical.map(task => ({
    sourceKey: task.sourceKey, itemType: 'task', stage: taskGate(task).split(' ')[0], parentSourceKey: `NOV26-HISTORY-${historyCategory(task)[0]}`,
    displayName: task.taskName, sourceText: [task.taskPurpose, task.completionSummary].filter(Boolean).join('\n'),
    leadLabel: task.leadDept, status: statusMap[task.status], planningOnly: true,
    ...recordedDates(task), categoryMain: recordedDates(task).dateBasis,
  }));
  historicalRows.push(...meetingHistory.map(event => eventRow(event, `NOV26-HISTORY-${event.topic}`,
    taskGate(tasks.get(event.taskKeys[0]) || { sourceKey: event.taskKeys[0] }).split(' ')[0])));
  for (const [id, label] of [['cases', '국내외 사례조사·성과요인'], ['data', '권역·자산·인구조사 및 자료체계'], ['field', '현장확인·문제정의·적용방향'], ['public', '서울시 협의·보고 이력'], ['internal', '내부 협의·재원검토'], ['partner', '운영파트너·공예기관 접점']]) {
    const children = historicalRows.filter(row => row.parentSourceKey === `NOV26-HISTORY-${id}`);
    const status = children.some(row => row.status === 'in_progress') ? 'in_progress' : children.length ? 'completed' : 'unknown';
    items.push({ ...history, itemType: 'lv2', sourceKey: `NOV26-HISTORY-${id}`, parentSourceKey: history.sourceKey,
      displayName: label, status: children.some(row => row.status === 'cancelled') ? 'history' : status, ...groupRange(children) }, ...children);
    children.filter(row => !row.isMeeting).forEach(row => addTaskLink(row.sourceKey));
  }
  Object.assign(history, groupRange(historicalRows), { status: historicalRows.some(row => row.status === 'in_progress') ? 'in_progress'
    : historicalRows.some(row => row.status === 'cancelled') ? 'history' : historicalRows.length ? 'completed' : 'unknown' });
  for (const stage of stages.filter(stage => stage.items.length)) {
    const parent = { sourceKey: `NOV26-${stage.code}`, stage: stage.code, itemType: 'lv1', parentSourceKey: null,
      displayName: `${stage.code} ${stage.title}`, leadLabel: 'TF 리드', categoryMain: stage.period,
      status: 'unknown', planningOnly: true, ...undatedRange };
    items.push(parent);
    const children = [];
    for (const planItem of stage.items) {
      const resolved = resolvePlanItem(planItem, workspace.tasks);
      const group = { ...parent, ...undatedRange, sourceKey: `NOV26-${planItem.id}`, parentSourceKey: parent.sourceKey, itemType: 'lv2',
        displayName: planItem.title, sourceText: planItem.description, categoryMain: planItem.period,
        status: statusMap[resolved.status] || 'unknown' };
      items.push(group);
      children.push(group);
      if (!planItem.taskKeys.length) {
        items.push({ ...group, itemType: 'task', sourceKey: `${group.sourceKey}-PLAN`, parentSourceKey: group.sourceKey,
          leadLabel: planItem.owner, categoryMain: planItem.statusSource });
      }
      for (const key of planItem.taskKeys) {
        const task = tasks.get(key);
        if (!task) continue;
        const row = rows.get(key);
        const persistedNovemberDates = row?.startDate >= '2026-11-30' && row?.startDate <= row?.endDate
          && row?.updatedAt >= '2026-12-02';
        const recorded = recordedDates(task);
        const activeStart = task.status === '진행중' && task.startedAt ? recorded.startDate : '';
        items.push({ ...group, ...row, ...undatedRange, ...recorded,
          ...(persistedNovemberDates ? { startDate: row.startDate, endDate: row.endDate } : {}),
          sourceKey: key, itemType: 'task', parentSourceKey: group.sourceKey, stage: stage.code,
          displayName: task.taskName, sourceText: task.taskPurpose || task.sourceText || planItem.description,
          leadLabel: task.leadDept, status: statusMap[task.status] || 'unknown',
          categoryMain: task.status === '완료' ? recorded.dateBasis : persistedNovemberDates ? '등록된 일정'
            : activeStart ? '착수 처리일 · 마감은 등록값 기준' : planItem.period, planningOnly: !row,
        });
        addTaskLink(key);
      }
      items.push(...upcomingMeetings.filter(event => event.planItem === planItem.planItemId
        && event.taskKeys.some(key => planItem.taskKeys.includes(key))
        && !items.some(row => row.sourceKey === `MEETING-${event.id}`))
        .map(event => eventRow(event, group.sourceKey, stage.code, true)));
      Object.assign(group, groupRange(items.filter(item => item.parentSourceKey === group.sourceKey)));
    }
    Object.assign(parent, groupRange(children));
    parent.status = children.every(child => child.status === 'completed') ? 'completed'
      : children.some(child => child.status === 'in_progress') ? 'in_progress'
        : children.some(child => child.status === 'unknown') ? 'unknown'
          : children.some(child => child.status === 'planned') ? 'planned' : 'not_started';
  }
  const placed = new Set(items.map(item => item.sourceKey));
  const manualRows = workspace.rows.filter(row => row.sourceKey.startsWith('SCHEDULE-') && !placed.has(row.sourceKey));
  if (manualRows.length) {
    items.push({ ...history, sourceKey: 'NOV26-MANUAL', displayName: '별도 등록 일정', status: 'unknown' });
    items.push(...manualRows.map(row => ({ ...row, itemType: 'task', parentSourceKey: 'NOV26-MANUAL' })));
  }
  return { ...workspace, items, links };
}
