-- User-requested one-time board arrangement. Preserve manual ordering controls.
-- Within each status, retain the existing display order. Do not change task status.
begin;
set local lock_timeout = '5s';
lock table public.songhyeon_tasks in share row exclusive mode;
do $ordering$
declare
  actor uuid;
  item record;
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for item in
    select source_key, display_order,
      row_number() over (order by
        case payload->>'status' when '진행중' then 0 when '완료' then 1
          when '미착수' then 2 when '중단' then 3 else 4 end,
        display_order, source_key)::integer as new_order
    from public.songhyeon_tasks where archived_at is null
  loop
    if item.display_order = item.new_order then continue; end if;
    update public.songhyeon_tasks set display_order=item.new_order,version=version+1,
      updated_by=actor,updated_at=now() where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_reordered',
        jsonb_build_object('fromOrder',item.display_order,'toOrder',item.new_order,
          'reason','진행중 → 완료 → 미착수 → 중단으로 모아 배치. 각 상태 내 기존 순서 유지.',
          'revision','tmo-status-order-20261202'),actor,'전기영');
  end loop;
end $ordering$;
commit;
select payload->>'status' as status,min(display_order) as first_row,max(display_order) as last_row,count(*)
from public.songhyeon_tasks where archived_at is null group by 1 order by 2;
