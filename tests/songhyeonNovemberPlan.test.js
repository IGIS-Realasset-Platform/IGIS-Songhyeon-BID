import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { novemberPlan, resolvePlanItem, planTaskGroups } from '../src/data/songhyeonNovemberPlan.js';

const items = novemberPlan.stages.flatMap(stage => stage.items);
const page = readFileSync(new URL('../src/components/iota-songhyeon/pmo/SonghyeonScheduleGate.jsx', import.meta.url), 'utf8');
const detail = readFileSync(new URL('../src/components/iota-songhyeon/pmo/SonghyeonDetailedSchedule.jsx', import.meta.url), 'utf8');

test('November plan focuses on strategy, internal review and reporting, with no fixed pilot date', () => {
  assert.equal(novemberPlan.reviewedAt, '2026-11-02');
  assert.deepEqual(novemberPlan.stages.map(stage => stage.title), ['전략안 구체화', '내부 검토·보완', '보고자료 정리', '보고 후 실행범위 결정']);
  assert.ok(novemberPlan.weeks.every(week => week.startsWith('11.')));
  assert.ok(novemberPlan.stages.slice(0, 3).every(stage => stage.period.includes('검토안')));
  assert.deepEqual(novemberPlan.stages.at(-1).weeks, []);
  assert.match(novemberPlan.stages.at(-1).period, /일정 미정/);
  assert.doesNotMatch(page, /표준 실행기간 16주|TF 착수 승인 후/);
  assert.match(page, /<SonghyeonDetailedSchedule/);
  assert.match(page, /Gate 요약/);
  assert.match(page, /R&R 및 필요산출물/);
});

test('all seven in-progress tasks verified on November 2 remain linked', () => {
  const keys = items.flatMap(item => item.taskKeys);
  for (const key of ['G1-WS03-T01', 'G1-WS03-T02', 'G1-WS03-T03', 'G1-WS01-T05', 'G1-WS01-T06', 'G1-WS01-T07', 'G1-WS02-T02']) {
    assert.ok(keys.includes(key), key);
  }
  assert.equal(new Set(keys).size, keys.length);
});

test('linked status and names come from the current board, not the old seed', () => {
  const item = items[0];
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

test('internal review from user update is distinguished from upcoming reporting work', () => {
  const review = items.find(item => item.id === 'feedback');
  assert.equal(resolvePlanItem(review, []).status, '진행중');
  assert.match(review.statusSource, /리드 공유 기준/);
  assert.equal(resolvePlanItem(items.find(item => item.id === 'deck'), []).status, '예정');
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
  assert.equal(groups.remaining.length, 2);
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
