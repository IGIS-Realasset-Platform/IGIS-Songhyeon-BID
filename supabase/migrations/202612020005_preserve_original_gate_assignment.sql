-- Preserve the user's pre-existing G2 assignment (source key predates that change).
begin;
set local lock_timeout = '5s';
lock table public.songhyeon_tasks in share row exclusive mode;
do $restore$
declare actor uuid; item record;
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  if not exists(select 1 from public.songhyeon_task_activity
    where task_source_key='G1-WS03-T02' and payload->>'revision'='tmo-private-first-20261202'
      and payload->'before'->'payload'->>'gateStage'='G2 서비스 가설') then
    raise exception 'Original G2 assignment not found';
  end if;
  for item in select * from public.songhyeon_tasks where source_key='G1-WS03-T02'
    and payload->>'gateStage' is distinct from 'G2 서비스 가설' for update loop
    update public.songhyeon_tasks set payload=payload||jsonb_build_object('gateStage','G2 서비스 가설','stage','G2 서비스 가설','updatedAt',now()),
      version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_updated',jsonb_build_object(
        'before',to_jsonb(item),'revision','preserve-user-gate-20261202',
        'changes',jsonb_build_array(jsonb_build_object('field','gateStage','oldValue',item.payload->>'gateStage','newValue','G2 서비스 가설')),
        'reason','계획 변경 이전 사용자가 지정한 G2 서비스 가설 단계 유지'),actor,'전기영');
  end loop;
  update public.songhyeon_schedule_rows set stage='G2',updated_by=actor,updated_at=now()
    where source_key='G1-WS03-T02' and stage is distinct from 'G2';
  for item in select source_key,display_order,row_number() over(order by
    substring(payload->>'gateStage' from '^G[0-6]'),
    case payload->>'status' when '진행중' then 0 when '완료' then 1 when '미착수' then 2 when '중단' then 3 else 4 end,
    display_order,source_key)::integer as new_order
    from public.songhyeon_tasks where archived_at is null loop
    if item.display_order=item.new_order then continue; end if;
    update public.songhyeon_tasks set display_order=item.new_order,version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_reordered',jsonb_build_object(
        'fromOrder',item.display_order,'toOrder',item.new_order,'revision','preserve-user-gate-20261202'),actor,'전기영');
  end loop;
end $restore$;
commit;
select substring(payload->>'gateStage' from '^G[0-6]') as gate,min(display_order) as first_row,max(display_order) as last_row,count(*)
from public.songhyeon_tasks where archived_at is null group by 1 order by 1;
