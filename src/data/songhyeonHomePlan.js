import { currentExecutionContext, currentExecutionStages } from './songhyeonCurrentPlan.js';

// Homepage summaries follow the agreed plan, never an elapsed-calendar estimate.
export const homeGateStages = currentExecutionStages.map(stage => ({
  ...stage, code: stage.title.split(' ')[0], shortTitle: stage.title.slice(3),
}));
export const HOME_WORK_STAGE_LINKS = ['G0', 'G1', 'G2', 'G3', 'G6'];

export function getHomePlanOverview(tasks = []) {
  const taskCounts = Object.fromEntries(['미착수', '진행중', '완료', '중단'].map(status => [status,
    tasks.filter(task => task.status === status).length,
  ]));
  return {
    currentStage: homeGateStages[currentExecutionContext.currentStage.id],
    currentWork: currentExecutionContext.currentStage.name,
    taskCounts, taskTotal: tasks.length,
  };
}
