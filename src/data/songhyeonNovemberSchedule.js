import { novemberPlan, resolvePlanItem, meetingHistory, upcomingMeetings } from './songhyeonNovemberPlan.js';
import { SONGHYEON_GATE_STAGES, getExistingTaskGate } from './songhyeonGateStages.js';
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
export const milestoneStages = SONGHYEON_GATE_STAGES.map((label, index) => {
  const code = label.split(' ')[0];
  const items = novemberPlan.stages.flatMap(phase => phase.items.flatMap(item => {
    const taskKeys = item.taskKeys.filter(key => getExistingTaskGate(key) === label);
    if (!taskKeys.length) return [];
    const split = new Set(item.taskKeys.map(getExistingTaskGate)).size > 1;
    return [{ ...item, id: split ? `${item.id}-${code}` : item.id, planItemId: item.id,
      taskKeys, period: phase.period, result: phase.result, decision: phase.decision,
      weeks: phase.weeks.map(week => week + 12) }];
  }));
  return { code, title: label.slice(3), shortTitle: label.slice(3), items,
    weeks: index < 2 ? historyStage.weeks : [...new Set(items.flatMap(item => item.weeks))],
    objective: currentExecutionStages[index].gate, decision: currentExecutionStages[index].gate,
    result: currentExecutionStages[index].short, period: index < 2 ? '기존 조사·협의 이력' : '일정은 과업·결재에 따라 확정',
    responsible: ['TF 리드', '기획추진센터', '공간솔루션센터'], accountable: '송현·인사 TMO TF' };
});
export const responsibilityMatrix = [{
  id: 'history', stage: 'G0', category: '조사·추진이력', task: '기존 조사·현장방문·문제정의 결과 취합',
  responsible: 'TF 공동', consulted: ['기획추진센터', '공간솔루션센터'], external: '자산 운영자·지역 상점',
  output: '사례조사·인구분석·현장기록·문제정의 초안', gatePoint: '완료된 조사결과를 전략안의 근거로 활용',
}, ...milestoneStages.flatMap(stage => stage.items.map(item => ({
  id: item.id, stage: stage.code, category: stage.title, task: item.title,
  responsible: item.owner?.split('·')[0] || (item.id === 'conditions' ? '기획추진센터' : 'TF 리드'),
  consulted: ['기획추진센터', '공간솔루션센터'], external: item.id === 'conditions' ? '자산 운영자·상점·운영파트너' : '협의 필요 시 확인',
  output: stage.result, gatePoint: stage.decision,
})))];

responsibilityMatrix.splice(1, 0, {
  id: 'public-history', stage: 'G0', category: '서울시 협의·보고', task: '9월 설명·미팅 및 10월 보고자료 제공',
  responsible: 'TF 리드', consulted: ['기획추진센터'], external: '서울시 관련 조직',
  output: '설명자료·미팅 기록·시장 보고용 자료', gatePoint: '기존 이력 보존. 초기 공동 추진은 제외하며 성과 확인 후 필요한 협력만 검토',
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
const rangeFor = stage => stage.weeks.length ? {
  startIndex: stage.weeks[0], endIndex: stage.weeks.at(-1),
  startDate: milestoneWeeks[stage.weeks[0]].startDate, endDate: milestoneWeeks[stage.weeks.at(-1)].endDate,
} : { startIndex: null, endIndex: null, startDate: '', endDate: '' };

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
  const currentKeys = new Set(novemberPlan.stages.flatMap(stage => stage.items.flatMap(item => item.taskKeys)));
  const historical = workspace.tasks.filter(task => !currentKeys.has(task.sourceKey) && ['완료', '진행중', '중단'].includes(task.status));
  const history = { sourceKey: 'NOV26-HISTORY', itemType: 'lv1', stage: '', parentSourceKey: null,
    displayName: '기존 조사·현장확인 및 추진이력', leadLabel: 'TF 공동', categoryMain: '8월부터 · 통합업무보드 기준', status: 'unknown', planningOnly: true };
  items.push(history);
  const historicalRows = historical.map(task => ({
    sourceKey: task.sourceKey, itemType: 'task', stage: getExistingTaskGate(task.sourceKey).split(' ')[0], parentSourceKey: `NOV26-HISTORY-${historyCategory(task)[0]}`,
    displayName: task.taskName, sourceText: [task.taskPurpose, task.completionSummary].filter(Boolean).join('\n'),
    leadLabel: task.leadDept, status: statusMap[task.status], planningOnly: true,
    ...recordedDates(task), categoryMain: recordedDates(task).dateBasis,
  }));
  historicalRows.push(...meetingHistory.map(event => eventRow(event, `NOV26-HISTORY-${event.topic}`, 'G0')));
  for (const [id, label] of [['cases', '국내외 사례조사·성과요인'], ['data', '권역·자산·인구조사 및 자료체계'], ['field', '현장확인·문제정의·적용방향'], ['public', '서울시 협의·보고 이력'], ['internal', '내부 협의·재원검토'], ['partner', '운영파트너·공예기관 접점']]) {
    const children = historicalRows.filter(row => row.parentSourceKey === `NOV26-HISTORY-${id}`);
    const status = children.some(row => row.status === 'in_progress') ? 'in_progress' : children.length ? 'completed' : 'unknown';
    items.push({ ...history, itemType: 'lv2', sourceKey: `NOV26-HISTORY-${id}`, parentSourceKey: history.sourceKey,
      displayName: label, status: children.some(row => row.status === 'cancelled') ? 'history' : status, ...groupRange(children) }, ...children);
    children.filter(row => !row.isMeeting).forEach(row => addTaskLink(row.sourceKey));
  }
  Object.assign(history, groupRange(historicalRows), { status: historicalRows.some(row => row.status === 'in_progress') ? 'in_progress'
    : historicalRows.some(row => row.status === 'cancelled') ? 'history' : historicalRows.length ? 'completed' : 'unknown' });
  for (const stage of milestoneStages.filter(stage => stage.items.length)) {
    const range = rangeFor(stage);
    const parent = { sourceKey: `NOV26-${stage.code}`, stage: stage.code, itemType: 'lv1', parentSourceKey: null,
      displayName: `${stage.code} ${stage.title}`, leadLabel: 'TF 리드', categoryMain: stage.period,
      status: 'unknown', planningOnly: true, ...range };
    items.push(parent);
    const children = [];
    for (const planItem of stage.items) {
      const resolved = resolvePlanItem(planItem, workspace.tasks);
      const itemRange = rangeFor(planItem);
      const group = { ...parent, ...itemRange, sourceKey: `NOV26-${planItem.id}`, parentSourceKey: parent.sourceKey, itemType: 'lv2',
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
        items.push({ ...group, ...row, ...itemRange,
          ...(activeStart && planItem.weeks.length ? { startDate: activeStart } : {}),
          ...(task.status === '완료' ? { ...recorded, startIndex: null, endIndex: null } : {}),
          ...(persistedNovemberDates ? { startDate: row.startDate, endDate: row.endDate } : {}),
          sourceKey: key, itemType: 'task', parentSourceKey: group.sourceKey, stage: stage.code,
          displayName: task.taskName, sourceText: task.taskPurpose || task.sourceText || planItem.description,
          leadLabel: task.leadDept, status: statusMap[task.status] || 'unknown',
          categoryMain: task.status === '완료' ? recorded.dateBasis : planItem.weeks.length
            ? activeStart ? '착수 처리일 · 추진방향 조정' : '추진방향 조정 · 검토기간' : planItem.period, planningOnly: !row,
        });
        addTaskLink(key);
      }
      items.push(...upcomingMeetings.filter(event => event.planItem === planItem.planItemId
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
