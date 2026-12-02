import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { additions, changes, stopReason } from '../scripts/build-tmo-plan-update.mjs';
import { currentPlan, currentExecutionStages } from '../src/data/songhyeonCurrentPlan.js';
import { buildNovemberSchedule } from '../src/data/songhyeonNovemberSchedule.js';
import { TMO_ADDITIONAL_TASK_GATES, getExistingTaskGate, normalizeSonghyeonGateStage, SONGHYEON_TASK_GATE_OPTIONS, SONGHYEON_GATE_STAGES } from '../src/data/songhyeonGateStages.js';
import { milestoneStages } from '../src/data/songhyeonNovemberSchedule.js';

test('기존 7개 GATE만 사용하고 추가 업무는 서비스 가설·실행조건에 배치한다', () => {
  assert.deepEqual(SONGHYEON_TASK_GATE_OPTIONS, SONGHYEON_GATE_STAGES);
  assert.equal(new Set(SONGHYEON_TASK_GATE_OPTIONS.map(gate => gate.split(' ')[0])).size, 7);
  for (const gate of Object.values(TMO_ADDITIONAL_TASK_GATES)) {
    assert.equal(normalizeSonghyeonGateStage(gate, 'G2-WS01-T01'), gate);
    assert.ok(SONGHYEON_TASK_GATE_OPTIONS.includes(gate));
  }
  assert.equal(normalizeSonghyeonGateStage('G0 기준선'), 'G0 사전 리서치');
  assert.equal(getExistingTaskGate('TMO-202612-MASTERPLAN'), 'G2 서비스 가설');
  assert.equal(getExistingTaskGate('TMO-202612-MASTERPLAN-APPROVAL'), 'G3 실행조건');
  assert.equal(getExistingTaskGate('G3-WS04-T02'), 'G3 실행조건');
  assert.equal(getExistingTaskGate('G1-WS03-T02'), 'G2 서비스 가설');
  assert.deepEqual(milestoneStages.map(stage => `${stage.code} ${stage.title}`), SONGHYEON_GATE_STAGES);
  assert.deepEqual(currentExecutionStages.map(stage => stage.title), SONGHYEON_GATE_STAGES);
});

test('마스터플랜 결재가 PoC 실행범위와 실행비 결재보다 앞선다', () => {
  const ids = currentPlan.stages.map(stage => stage.id);
  assert.ok(ids.indexOf('masterplan-approval') < ids.indexOf('poc-plan'));
  assert.equal(currentExecutionStages.length, 7);
  assert.match(currentPlan.stages.find(stage => stage.id === 'brief').decision, /기획비.*별도.*승인/);
});
test('신규 5건·중단 3건은 중복 없이 원장 변경과 연결한다', () => {
  assert.equal(additions.length, 5);
  assert.equal(new Set([...changes, ...additions].map(row => row.key)).size, changes.length + additions.length);
  const stopped = changes.filter(row => row.patch.status === '중단');
  assert.equal(stopped.length, 3);
  assert.ok(stopped.every(row => row.comment === stopReason));
  assert.match(stopReason, /삭제하거나 보관하지 않고/);
  assert.ok(changes.filter(row => row.patch.planPhase).every(row => row.patch.dueDate === ''));
});
test('운영 반영 SQL은 버전 충돌·재실행 방지와 변경 전 원장을 보존한다', () => {
  // Applied migrations are immutable history; follow-up corrections use new migrations.
  const sql = readFileSync('supabase/migrations/202612020001_songhyeon_private_first_plan.sql','utf8');
  assert.match(sql, /original.version <>/);
  assert.match(sql, /'before',to_jsonb\(original\)/);
  assert.match(sql, /'scheduleBefore'/);
  assert.match(sql, /insert into public.songhyeon_task_comments/);
  assert.doesNotMatch(sql, /delete from|set archived_at|disable row level security|grant /i);
});
test('기존 중단·완료 이력 및 수동 등록 일정을 보존한다', () => {
  const result = buildNovemberSchedule({ tasks: [
    {sourceKey:'G3-WS03-T04',taskName:'서울시 협업',status:'중단'},
    {sourceKey:'TMO-20261129-REPORT',taskName:'내부 보고',status:'완료'},
  ], rows:[{sourceKey:'SCHEDULE-manual',displayName:'별도 일정'}],links:[] });
  assert.equal(result.items.find(row => row.sourceKey==='G3-WS03-T04').parentSourceKey,'NOV26-HISTORY-public');
  assert.equal(result.items.find(row => row.sourceKey==='TMO-20261129-REPORT').parentSourceKey,'NOV26-HISTORY-internal');
  assert.ok(result.items.some(row => row.sourceKey==='SCHEDULE-manual'));
});
