-- Label-only change requested by the user. Preserve order, status and content.
begin;
set local lock_timeout = '5s';
do $rename$
declare actor uuid; item record;
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for item in select * from public.songhyeon_tasks
    where payload->>'gateStage' in ('G0','G0 기준선') for update loop
    update public.songhyeon_tasks set payload=payload||jsonb_build_object(
      'gateStage','G0 사전 리서치','stage','G0 사전 리서치','updatedAt',now()),
      version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_updated',jsonb_build_object(
        'before',to_jsonb(item),'revision','rename-g0-research-20261202',
        'changes',jsonb_build_array(jsonb_build_object('field','gateStage','oldValue',item.payload->>'gateStage','newValue','G0 사전 리서치')),
        'reason','사용자 요청에 따라 G0 명칭만 사전 리서치로 변경. 업무 내용·상태·순서 유지.'),actor,'전기영');
  end loop;
end $rename$;
commit;
select payload->>'gateStage' as gate,count(*) from public.songhyeon_tasks
where payload->>'gateStage' like 'G0%' group by 1;
