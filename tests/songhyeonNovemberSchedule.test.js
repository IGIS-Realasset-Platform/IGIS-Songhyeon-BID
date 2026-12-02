import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNovemberSchedule, milestoneStages, responsibilityMatrix, milestoneWeeks, SCHEDULE_PERIOD_WIDTH, getSonghyeonTodayMarker } from '../src/data/songhyeonNovemberSchedule.js';

test('shared meetings are grouped by topic with planned and uncertain dates kept distinct', () => {
  const tasks = [{ sourceKey: 'G1-WS01-T05', taskName: '파트너 협의', status: '진행중' }];
  const result = buildNovemberSchedule({ tasks, rows: [], links: [] });
  const events = result.items.filter(item => item.isMeeting);
  assert.equal(events.length, 18);
  assert.equal(events.filter(item => item.status === 'completed').length, 13);
  const upcoming = events.find(item => item.sourceKey === 'MEETING-20261105-urbanplay');
  assert.equal(upcoming.status, 'completed');
  assert.equal(upcoming.startDate, '2026-11-05');
  assert.equal(upcoming.parentSourceKey, 'NOV26-HISTORY-partner');
  assert.ok(result.links.some(link => link.scheduleSourceKey === upcoming.sourceKey && link.taskSourceKey === tasks[0].sourceKey));
  assert.equal(tasks[0].status, '진행중');
  const undated = events.filter(item => item.status === 'planned' && !item.startDate);
  assert.equal(undated.length, 5);
  for (const item of undated) {
    assert.equal(item.endDate, '');
    assert.equal(item.startIndex, undefined);
    assert.match(item.categoryMain, /일정 미정/);
  }
  const tour = events.find(item => item.sourceKey === 'MEETING-20260922-field');
  assert.equal(tour.parentSourceKey, 'NOV26-HISTORY-field');
  assert.match(tour.categoryMain, /날짜 확인 필요/);
  assert.match(tour.sourceText, /9\/22.*9\/21/);
  const report = events.find(item => item.sourceKey === 'MEETING-20261007-report');
  assert.equal(report.parentSourceKey, 'NOV26-HISTORY-public');
  assert.match(report.sourceText, /보고 완료 여부와는 구분/);
  assert.equal(events.find(item => item.sourceKey === 'MEETING-20260728-field').startDate, '2026-07-28');
});

test('August to December retains the original 430px label and 48px period layout', () => {
  assert.equal(milestoneWeeks.length, 20);
  assert.equal(430 + milestoneWeeks.length * SCHEDULE_PERIOD_WIDTH, 1390);
  assert.equal(milestoneWeeks[0].startDate, '2026-08-01');
  assert.equal(milestoneWeeks.at(-1).endDate, '2026-12-31');
  assert.equal(getSonghyeonTodayMarker(new Date('2026-11-01T16:00:00Z')).isoDate, '2026-11-02');
  assert.equal(getSonghyeonTodayMarker(new Date('2026-11-01T16:00:00Z')).periodIndex, 12);
  assert.equal(getSonghyeonTodayMarker(new Date('2026-12-01T00:00:00Z')).periodIndex, 16);
  assert.equal(getSonghyeonTodayMarker(new Date('2027-01-01T00:00:00Z')), null);
});

test('every completed, in-progress and cancelled board task is included once with its original name', () => {
  const tasks = [
    { sourceKey: 'G0-WS01-T01', taskName: '사례 조사 최신명', status: '완료', startDate: '2026-08-08', dueDate: '2026-08-25' },
    { sourceKey: 'MANUAL-POPULATION-ANALYSIS-20260907', taskName: '인구 데이터 분석', status: '완료', startDate: '2026-09-01', dueDate: '2026-09-07' },
    { sourceKey: 'G0-WS02-T05', taskName: '공간사용 조건 확인', status: '중단', startDate: '2026-08-22', dueDate: '2026-08-31' },
    { sourceKey: 'G1-WS03-T03', taskName: '근거를 통한 전략 제안 초안 작성', status: '진행중', startedAt: '2026-10-06T02:00:00Z' },
    { sourceKey: 'NEW-ACTIVE', taskName: '추가 진행 업무', status: '진행중', startDate: '2026-10-01', dueDate: '2026-11-12' },
    { sourceKey: 'G6-WS01-T01', taskName: '미착수 실증', status: '미착수' },
  ];
  const workspace = { tasks, rows: [], links: [] };
  const before = JSON.stringify(workspace);
  const result = buildNovemberSchedule(workspace);
  const taskRows = result.items.filter(item => item.itemType === 'task');
  for (const task of tasks.slice(0, -1)) {
    assert.equal(taskRows.filter(item => item.sourceKey === task.sourceKey).length, 1);
    assert.equal(taskRows.find(item => item.sourceKey === task.sourceKey).displayName, task.taskName);
    assert.ok(result.links.some(link => link.scheduleSourceKey === task.sourceKey && link.taskSourceKey === task.sourceKey));
  }
  assert.equal(taskRows.some(item => item.sourceKey === 'G6-WS01-T01'), true);
  assert.equal(taskRows.find(item => item.sourceKey === 'G6-WS01-T01').startDate, '');
  assert.equal(JSON.stringify(workspace), before);
  const active = taskRows.find(item => item.sourceKey === 'G1-WS03-T03');
  assert.equal(active.startDate, '2026-10-06');
  assert.equal(active.endDate, '');
  assert.match(active.categoryMain, /착수 처리일/);
  assert.equal(new Set(result.items.map(item => item.sourceKey)).size, result.items.length);
  for (const row of taskRows) assert.ok(result.items.some(item => item.sourceKey === row.parentSourceKey));
});

test('current gate and merged report are preserved; stopped public work remains history', () => {
  const tasks = [
    { sourceKey: 'TMO-20261129-REPORT', gateStage: 'G2 서비스 가설', taskName: '대표님 TMO 전략 보고 및 피드백 정리', status: '완료' },
    { sourceKey: 'G3-WS03-T03', gateStage: 'G3 실행조건', taskName: '공공 협의', status: '중단', taskPurpose: '민간 성과 확보 전 공동 추진 중단' },
    { sourceKey: 'G1-WS01-T06', gateStage: 'G3 실행조건', taskName: '참여조건 확인', status: '진행중' },
    { sourceKey: 'G1-WS01-T05', gateStage: 'G1 기회·인터뷰', taskName: '운영파트너 사전 미팅', status: '완료' },
    { sourceKey: 'G1-WS03-T03', gateStage: 'G2 서비스 가설', taskName: '민간 전략 보완', status: '진행중' },
    { sourceKey: 'MANUAL-POPULATION-ANALYSIS-20260907', gateStage: 'G0 사전 리서치', taskName: '인구 분석', status: '완료' },
  ];
  const result = buildNovemberSchedule({ tasks, rows: [], links: [] });
  const row = key => result.items.find(item => item.sourceKey === key);
  assert.equal(row('MEETING-20261129-report').stage, 'G2');
  assert.equal(row('G3-WS03-T03').parentSourceKey, 'NOV26-HISTORY-public');
  assert.equal(row('G3-WS03-T03').status, 'cancelled');
  assert.match(row('G3-WS03-T03').sourceText, /중단/);
  assert.equal(row('MANUAL-POPULATION-ANALYSIS-20260907').stage, 'G0');
  assert.equal(row('TMO-20261130-DIRECTION'), undefined);
  assert.equal(row('NOV26-public-later'), undefined);
  for (const id of ['gs-parnas', 'insa-association', 'insa-shops', 'kcdf']) {
    const event = row(`MEETING-${id}`);
    assert.equal(event.stage, 'G3');
    assert.equal(event.parentSourceKey, row('G1-WS01-T06').parentSourceKey);
    assert.ok(result.links.some(link => link.scheduleSourceKey === event.sourceKey && link.taskSourceKey === 'G1-WS01-T06'));
    assert.equal(result.links.some(link => link.scheduleSourceKey === event.sourceKey && link.taskSourceKey === 'G1-WS01-T05'), false);
  }
  assert.equal(row('G1-WS03-T03').stage, 'G2');
  assert.equal(row('G1-WS03-T03').startDate, '');
  assert.equal(row('NOV26-G2').endDate, '');
  assert.equal(row('NOV26-G2').endIndex, null);
});

test('live gate assignment takes precedence over original source key', () => {
  const sourceKey = 'G1-WS03-T03';
  const result = buildNovemberSchedule({ tasks: [{ sourceKey, taskName: '전략 검토', gateStage: 'G3 실행조건', status: '진행중' }], rows: [], links: [] });
  const row = result.items.find(item => item.sourceKey === sourceKey);
  assert.equal(row.stage, 'G3');
  assert.equal(result.items.find(item => item.sourceKey === row.parentSourceKey).parentSourceKey, 'NOV26-G3');
});

test('R&R separates masterplan approval, PoC scope and execution budget approval', () => {
  const approval = responsibilityMatrix.findIndex(item => item.id === 'masterplan-approval');
  const scope = responsibilityMatrix.findIndex(item => item.id === 'poc-scope');
  const execution = responsibilityMatrix.findIndex(item => item.id === 'poc-approval');
  assert.ok(approval >= 0 && approval < scope && scope < execution);
  assert.equal(responsibilityMatrix[approval].stage, 'G3');
  assert.match(responsibilityMatrix[approval].output, /마스터플랜 내부결재/);
  assert.match(responsibilityMatrix[scope].output, /결재 후 PoC/);
  assert.match(responsibilityMatrix[execution].output, /집행예산 별도 결재/);
  assert.match(responsibilityMatrix.find(item => item.id === 'public-history').task, /중단/);
  assert.equal(responsibilityMatrix.some(item => item.id === 'public-later'), false);
  assert.ok(milestoneStages.slice(3).every(stage => stage.weeks.length === 0));
});

test('completion processing date is distinguished from registered dates; missing dates remain empty', () => {
  const result = buildNovemberSchedule({ rows: [], links: [], tasks: [
    { sourceKey: 'DONE', taskName: '완료 업무', status: '완료', startDate: '2026-08-22', dueDate: '2026-08-31', completedAt: '2026-11-01T16:00:00Z' },
    { sourceKey: 'NO-DATE', taskName: '기록 미정', status: '완료' },
  ] });
  const done = result.items.find(item => item.sourceKey === 'DONE');
  assert.equal(done.endDate, '2026-11-02');
  assert.match(done.dateBasis, /완료 처리일/);
  const unknown = result.items.find(item => item.sourceKey === 'NO-DATE');
  assert.equal(unknown.startDate, '');
  assert.equal(unknown.endDate, '');
  const future = result.items.find(item => item.sourceKey === 'NOV26-G4');
  assert.equal(future.startIndex, null);
  assert.equal(future.startDate, '');
});

test('existing explicit links and original row IDs are preserved for management', () => {
  const key = 'G1-WS03-T03';
  const result = buildNovemberSchedule({
    tasks: [{ sourceKey: key, taskName: '현재 제목', status: '진행중' }],
    rows: [{ id: 'db-row', sourceKey: key, startDate: '2026-12-04', endDate: '2026-12-18', updatedAt: '2026-12-02T10:00:00Z' }],
    links: [{ id: 'db-link', scheduleSourceKey: key, taskSourceKey: key }],
  });
  assert.equal(result.links.length, 1);
  const row = result.items.find(item => item.sourceKey === key);
  assert.equal(row.id, 'db-row');
  assert.equal(row.planningOnly, false);
  assert.equal(row.startDate, '2026-12-04');
  assert.equal(row.endDate, '2026-12-18');
});
