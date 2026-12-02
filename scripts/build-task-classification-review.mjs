import { currentPlan } from '../src/data/songhyeonCurrentPlan.js';
import { taskClassificationReview } from '../src/data/songhyeonTaskClassificationReview.js';
import { getExistingTaskGate } from '../src/data/songhyeonGateStages.js';

export const classificationRevision = 'task-content-review-20261202';
export const classificationChanges = taskClassificationReview.map(({ key, version, gate, rank, ...fields }) => {
  const phase = currentPlan.stages.find(p => p.items.some(i => i.taskKeys.includes(key)));
  const item = phase.items.find(i => i.taskKeys.includes(key));
  const split = new Set(item.taskKeys.map(getExistingTaskGate)).size > 1;
  return { key, version, rank: rank ?? 50,
    parent: `NOV26-${item.id}${split ? `-${gate.split(' ')[0]}` : ''}`,
    patch: { gateStage: gate, stage: gate, planPhase: phase.id,
      nextAction: `${phase.period}. ${phase.decision}.`, ...fields,
      classificationRevision } };
});

export function buildClassificationSql() {
  return `-- Content-based classification within the existing G0–G6 framework.
-- No task/status/date/comment deletion or replacement. Version-guarded, atomic.
begin;
set local lock_timeout = '5s';
lock table public.songhyeon_tasks in share row exclusive mode;
do $review$
declare actor uuid; entry jsonb; original public.songhyeon_tasks; item record;
  changes jsonb := $data$${JSON.stringify(classificationChanges)}$data$::jsonb;
begin
  select auth_id into actor from public.songhyeon_members where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for entry in select value from jsonb_array_elements(changes) loop
    select * into original from public.songhyeon_tasks where source_key=entry->>'key' for update;
    if not found then raise exception 'Missing task: %',entry->>'key'; end if;
    if original.payload->>'classificationRevision'='${classificationRevision}' then continue; end if;
    if original.version <> (entry->>'version')::integer or original.archived_at is not null
      or original.payload->>'status' in ('완료','중단') then raise exception 'Task changed: %',entry->>'key'; end if;
    update public.songhyeon_tasks set payload=payload||(entry->'patch')||jsonb_build_object('updatedAt',now()),
      version=version+1,updated_by=actor,updated_at=now() where source_key=original.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),original.source_key,'task_updated',jsonb_build_object(
        'before',to_jsonb(original),'revision','${classificationRevision}',
        'changes',(select jsonb_agg(jsonb_build_object('field',key,'oldValue',original.payload->key,'newValue',value))
          from jsonb_each(entry->'patch') where original.payload->key is distinct from value),
        'reason','기존 GATE 유지. 현 전략 보완은 G2, 실행조건·성과측정·마스터플랜 결재는 G3, 결재 후 PoC 상세계획·준비는 G4·G5로 분류.'),actor,'전기영');
    update public.songhyeon_schedule_rows set stage=split_part(entry->'patch'->>'gateStage',' ',1),
      parent_source_key=entry->>'parent',display_name=coalesce(entry->'patch'->>'taskName',display_name),
      source_text=coalesce(entry->'patch'->>'taskPurpose',source_text),updated_by=actor,updated_at=now()
      where source_key=original.source_key;
  end loop;
  for item in select t.source_key,t.display_order,row_number() over(order by
    substring(t.payload->>'gateStage' from '^G[0-6]'),
    case t.payload->>'status' when '진행중' then 0 when '완료' then 1 when '미착수' then 2 when '중단' then 3 else 4 end,
    coalesce((r.value->>'rank')::integer,50),t.display_order,t.source_key)::integer as new_order
    from public.songhyeon_tasks t left join jsonb_array_elements(changes) r on r.value->>'key'=t.source_key
    where t.archived_at is null loop
    if item.display_order=item.new_order then continue; end if;
    update public.songhyeon_tasks set display_order=item.new_order,version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_reordered',jsonb_build_object(
        'fromOrder',item.display_order,'toOrder',item.new_order,'revision','${classificationRevision}'),actor,'전기영');
  end loop;
end $review$;
commit;
select jsonb_agg(jsonb_build_object('id',payload->>'displayId','gate',payload->>'gateStage',
  'name',payload->>'taskName','status',payload->>'status','order',display_order) order by display_order) as reviewed_tasks
from public.songhyeon_tasks where payload->>'classificationRevision'='${classificationRevision}';
`;
}
if (process.argv.includes('--sql')) process.stdout.write(buildClassificationSql());
