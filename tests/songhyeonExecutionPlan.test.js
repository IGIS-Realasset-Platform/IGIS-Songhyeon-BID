import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SONGHYEON_GATE_STAGES } from '../src/data/songhyeonGateStages.js';
import { currentWorkPlanPhases, currentReportSummary, currentExecutionContext, currentOrganizationRoles } from '../src/data/songhyeonCurrentPlan.js';

test('lower plan uses the same seven Gates and identifies the actual current task', () => {
  assert.deepEqual(currentWorkPlanPhases.map(p=>p.stage),SONGHYEON_GATE_STAGES);
  assert.equal(currentWorkPlanPhases[0].stage,'G0 사전 리서치');
  assert.match(currentExecutionContext.currentStage.code,/G2.*BID-026/);
  assert.match(currentReportSummary,/BID-079.*완료.*BID-026.*진행중/);
  assert.equal(currentWorkPlanPhases[2].status,'진행');
});
test('masterplan approval comes before detailed PoC and separate execution approval', () => {
  assert.match(currentWorkPlanPhases[3].tasks.join(' '),/BID-051.*BID-083/);
  assert.match(currentWorkPlanPhases[4].objective,/마스터플랜 내부결재 완료 후/);
  assert.match(currentWorkPlanPhases[5].tasks.join(' '),/BID-065/);
  assert.match(currentWorkPlanPhases[6].tasks.join(' '),/BID-069/);
  assert.match(currentWorkPlanPhases[3].objective,/G2 기획과 병행/);
});
test('public cooperation is not an initial operating responsibility', () => {
  const role=currentOrganizationRoles.find(r=>r.organization==='기획추진실');
  assert.match(role.responsibilities.join(' '),/중단 유지.*성과 확보 후/);
  assert.doesNotMatch(role.responsibilities.join(' '),/서울시 및 공공부문 협의조건 정리와 협력관계 구축/);
  const component=readFileSync('src/components/iota-songhyeon/task-board/SonghyeonIntegratedExecutionPlan.jsx','utf8');
  assert.match(component,/currentOrganizationRoles as organizationRoles/);
  assert.match(component,/data-report-summary/);
  assert.match(component,/서울시 기존 협력 업무는 중단 상태/);
});
