import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { novemberPlan, resolvePlanItem, planTaskGroups, meetingHistory } from '../src/data/songhyeonNovemberPlan.js';

const items = novemberPlan.stages.flatMap(stage => stage.items);
const page = readFileSync(new URL('../src/components/iota-songhyeon/pmo/SonghyeonScheduleGate.jsx', import.meta.url), 'utf8');
const detail = readFileSync(new URL('../src/components/iota-songhyeon/pmo/SonghyeonDetailedSchedule.jsx', import.meta.url), 'utf8');

test('milestones expand within 100px side margins and keep timeline geometry proportional', () => {
  assert.match(page, /<WorkspacePageFrame fluidContent className="[^"]*px-\[100px\]/);
  assert.match(page, /<WorkspacePageHeader\s+className="!w-full"/);
  assert.match(page, /<table className="w-full min-w-\[1198px\] table-fixed/);
  assert.match(detail, /<section className="relative w-full min-w-0/);
  assert.match(detail, /<col style=\{\{ width: SCHEDULE_LABEL_COLUMN_WIDTH \}\}/);
  assert.match(detail, /startOffset: startFraction \* 100/);
  assert.match(detail, /\$\{bar.startOffset\}%/);
  assert.match(detail, /left: todayLeft/);
  assert.doesNotMatch(detail, /todayMarker.left/);
});

test('milestone header keeps controls without unsolicited explanatory banners', () => {
  const header = page.match(/<WorkspacePageHeader[\s\S]*?\n\s*\/>/)?.[0];
  assert.ok(header);
  assert.match(header, /controls=/);
  assert.doesNotMatch(header, /actions=/);
  assert.doesNotMatch(detail, /과거 이력은 보존합니다|12월은 추진방향 조정 검토기간/);
});

test('revised plan places masterplan approval before PoC scope and leaves future dates undecided', () => {
  assert.equal(novemberPlan.reviewedAt, '2026-12-02');
  assert.deepEqual(novemberPlan.stages.map(stage => stage.id), ['direction', 'brief', 'masterplan', 'masterplan-approval', 'poc-plan', 'poc']);
  assert.ok(novemberPlan.stages.slice(1).every(stage => stage.weeks.length === 0));
  assert.deepEqual(novemberPlan.stages.at(-1).weeks, []);
  assert.match(novemberPlan.stages.at(-1).period, /일정 미정/);
  assert.doesNotMatch(page, /표준 실행기간 16주|TF 착수 승인 후/);
  assert.match(page, /<SonghyeonDetailedSchedule/);
  assert.match(page, /Gate 요약/);
  assert.match(page, /R&R 및 필요산출물/);
});

test('original in-progress tasks remain linked including completed partner meeting history', () => {
  const keys = [...items.flatMap(item => item.taskKeys), ...meetingHistory.flatMap(event => event.taskKeys)];
  for (const key of ['G1-WS03-T01', 'G1-WS03-T02', 'G1-WS03-T03', 'G1-WS01-T05', 'G1-WS01-T06', 'G1-WS01-T07', 'G1-WS02-T02']) {
    assert.ok(keys.includes(key), key);
  }
  const activeKeys = items.flatMap(item => item.taskKeys);
  assert.equal(new Set(activeKeys).size, activeKeys.length);
});

test('linked status and names come from the current board, not the old seed', () => {
  const item = items.find(item => item.id === 'conditions');
  const rows = item.taskKeys.map(sourceKey => ({ sourceKey, taskName: '최신 제목', status: '완료' }));
  assert.equal(resolvePlanItem(item, rows).status, '완료');
  rows[0].status = '진행중';
  assert.equal(resolvePlanItem(item, rows).status, '진행중');
  assert.equal(resolvePlanItem(item, rows).linkedTasks[0].taskName, '최신 제목');
  rows[0].status = '미착수';
  assert.equal(resolvePlanItem(item, rows).status, '일부 완료');
  assert.equal(resolvePlanItem(item, rows.slice(1)).status, '연결 확인 필요');
  assert.equal(resolvePlanItem(item, []).status, '연결 확인 필요');
});

test('reporting is historical while masterplan approval is a separate linked task', () => {
  assert.ok(meetingHistory.some(event => event.date === '2026-11-29' && event.taskKeys.includes('TMO-20261129-REPORT')));
  assert.deepEqual(items.find(item => item.id === 'masterplan-approval').taskKeys, ['TMO-202612-MASTERPLAN-APPROVAL']);
  assert.equal(resolvePlanItem(items.find(item => item.id === 'masterplan-approval'), []).status, '연결 확인 필요');
});

test('completed, cancelled and deferred work stays recoverable without database mutation', () => {
  const tasks = [
    { sourceKey: 'G0-WS01-T01', status: '완료' },
    { sourceKey: 'G0-WS02-T05', status: '중단' },
    { sourceKey: 'G6-WS01-T01', status: '미착수' },
    { sourceKey: 'G1-WS03-T01', status: '진행중' },
  ];
  const before = JSON.stringify(tasks);
  const groups = planTaskGroups(tasks);
  assert.equal(groups.completed.length, 1);
  assert.equal(groups.remaining.length, 1);
  assert.equal(JSON.stringify(tasks), before);
  assert.match(detail, /loadScheduleWorkspace\(songhyeonDetailedScheduleItems\)/);
  assert.match(detail, /buildNovemberSchedule\(workspace\)/);
  assert.match(detail, /SonghyeonTaskDetailDrawer/);
  assert.doesNotMatch(page, /updateSchedule|deleteSchedule|updateTask|initialSonghyeonTasks/);
});

test('read errors are explicit and cannot silently display invented task completion', () => {
  assert.match(detail, /role="alert"/);
  assert.match(detail, /확인 필요/);
  assert.match(detail, /if \(!active\) return/);
});
