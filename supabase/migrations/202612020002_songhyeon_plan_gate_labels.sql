-- Align revised task Gate labels with the milestone sequence; retain old historical labels.
begin;
set local lock_timeout = '5s';
do $labels$
declare
  item record;
  actor uuid;
  labels jsonb := '{"direction":"G1 민간 추진방향","brief":"G2 공동기획 협의","masterplan":"G3 마스터플랜 수립","masterplan-approval":"G4 마스터플랜 결재","poc-plan":"G5 PoC 계획·결재","poc":"G6 PoC 실행·평가"}';
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for item in select * from public.songhyeon_tasks
    where payload->>'planRevision'='tmo-private-first-20261202'
      and labels ? (payload->>'planPhase')
      and payload->>'gateStage' is distinct from labels->>(payload->>'planPhase') for update
  loop
    update public.songhyeon_tasks set payload=payload || jsonb_build_object(
      'stage',labels->>(payload->>'planPhase'),'gateStage',labels->>(payload->>'planPhase'),'updatedAt',now()),
      version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_updated',jsonb_build_object(
        'before',to_jsonb(item),'changes',jsonb_build_array(jsonb_build_object('field','gateStage',
          'oldValue',item.payload->>'gateStage','newValue',labels->>(item.payload->>'planPhase')))),actor,'전기영');
  end loop;
end $labels$;
commit;
select payload->>'gateStage' as gate,count(*) from public.songhyeon_tasks
where payload->>'planRevision'='tmo-private-first-20261202' group by 1 order by 1;
