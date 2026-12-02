import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { taskClassificationReview } from '../src/data/songhyeonTaskClassificationReview.js';
import { currentPlan } from '../src/data/songhyeonCurrentPlan.js';
import { SONGHYEON_GATE_STAGES, getExistingTaskGate } from '../src/data/songhyeonGateStages.js';
import { milestoneStages, buildNovemberSchedule } from '../src/data/songhyeonNovemberSchedule.js';
import { classificationChanges, buildClassificationSql } from '../scripts/build-task-classification-review.mjs';

test('current strategy is G2 priority zero; resources are G3 and tools are G5', () => {
  assert.equal(getExistingTaskGate('G1-WS03-T03'), 'G2 서비스 가설');
  assert.equal(taskClassificationReview.find(t => t.key==='G1-WS03-T03').rank, 0);
  assert.equal(getExistingTaskGate('G1-WS01-T06'), 'G3 실행조건');
  assert.equal(getExistingTaskGate('G4-WS02-T03'), 'G5 실행준비');
  assert.equal(getExistingTaskGate('G4-WS02-T04'), 'G5 실행준비');
  assert.ok(classificationChanges.every(t => SONGHYEON_GATE_STAGES.includes(t.patch.gateStage)));
});
test('masterplan feasibility and hypotheses precede approval, detailed PoC follows approval', () => {
  const before = currentPlan.stages.slice(0,4).flatMap(s=>s.items.flatMap(i=>i.taskKeys));
  assert.ok(before.includes('G2-WS03-T02'));
  assert.ok(before.includes('G3-WS01-T01'));
  assert.ok(before.includes('G3-WS04-T03'));
  const after = currentPlan.stages.slice(4).flatMap(s=>s.items.flatMap(i=>i.taskKeys));
  assert.ok(after.includes('G4-WS03-T01'));
  assert.ok(after.includes('G5-WS01-T03'));
  assert.ok(!after.includes('G3-WS04-T03'));
  const approval = taskClassificationReview.find(t=>t.key==='TMO-202612-MASTERPLAN-APPROVAL');
  assert.ok(approval.rank > taskClassificationReview.find(t=>t.key==='G3-WS04-T03').rank);
});
test('every planned task occurs once; milestone Gates match classifications', () => {
  const keys = currentPlan.stages.flatMap(s=>s.items.flatMap(i=>i.taskKeys));
  assert.equal(keys.length,new Set(keys).size);
  for (const stage of milestoneStages) for (const item of stage.items) for (const key of item.taskKeys)
    assert.equal(getExistingTaskGate(key).split(' ')[0],stage.code);
  const schedule=buildNovemberSchedule({tasks:classificationChanges.map(t=>({sourceKey:t.key,taskName:t.patch.taskName||t.key,status:'미착수'})),rows:[],links:[]});
  assert.equal(schedule.items.length,new Set(schedule.items.map(i=>i.sourceKey)).size);
});
test('review SQL preserves historical status and protects concurrent edits', () => {
  assert.ok(classificationChanges.every(t=>!('status' in t.patch)&&!('dueDate' in t.patch)));
  const sql=buildClassificationSql();
  assert.equal(sql,readFileSync('supabase/migrations/202612020006_task_content_classification.sql','utf8'));
  assert.match(sql,/original.version <>/);
  assert.match(sql,/'before',to_jsonb\(original\)/);
  assert.doesNotMatch(sql,/delete from|set archived_at|disable row level security/i);
});
