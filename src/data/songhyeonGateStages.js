import { reviewedTaskGates } from './songhyeonTaskClassificationReview.js';

export const SONGHYEON_GATE_STAGES = [
  'G0 사전 리서치',
  'G1 기회·인터뷰',
  'G2 서비스 가설',
  'G3 실행조건',
  'G4 MVP·협력',
  'G5 실행준비',
  'G6 실증·학습',
];

const byCode = Object.fromEntries(SONGHYEON_GATE_STAGES.map((stage) => [stage.split(' ')[0], stage]));

// New work belongs to the existing Gates; it does not define another Gate system.
export const TMO_ADDITIONAL_TASK_GATES = {
  'TMO-20261129-REPORT': 'G2 서비스 가설',
  'TMO-20261130-DIRECTION': 'G2 서비스 가설',
  'TMO-202612-PLANNING-BRIEF': 'G2 서비스 가설',
  'TMO-202612-MASTERPLAN': 'G2 서비스 가설',
  'TMO-202612-MASTERPLAN-APPROVAL': 'G3 실행조건',
};
export const SONGHYEON_TASK_GATE_OPTIONS = SONGHYEON_GATE_STAGES;

export const getExistingTaskGate = sourceKey => reviewedTaskGates[sourceKey] || TMO_ADDITIONAL_TASK_GATES[sourceKey]
  // This task was already reassigned by the user before the plan revision.
  || (sourceKey === 'G1-WS03-T02' ? 'G2 서비스 가설' : '')
  || byCode[String(sourceKey || '').match(/^G\d+/)?.[0]] || '';

export const normalizeSonghyeonGateStage = (value, sourceKey = '') => {
  const raw = String(value || '').trim();
  const sourceCode = String(sourceKey || '').match(/^G\d+/)?.[0];
  if (!raw) return byCode[sourceCode] || '';
  return byCode[raw] || byCode[raw.match(/^G\d+/)?.[0]] || byCode[sourceCode] || raw;
};
