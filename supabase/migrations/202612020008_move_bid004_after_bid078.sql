-- User-requested move only: BID-004 immediately after BID-078.
begin;
set local lock_timeout = '5s';
lock table public.songhyeon_tasks in share row exclusive mode;
do $move$
declare actor uuid; moving public.songhyeon_tasks; anchor public.songhyeon_tasks;
  destination integer; item record;
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  select * into strict moving from public.songhyeon_tasks
    where source_key='G0-WS01-T04' and payload->>'displayId'='BID-004' and archived_at is null;
  select * into strict anchor from public.songhyeon_tasks
    where source_key='MANUAL-8D493D1C-B4E9-4F8B-B052-5A79DA14630C'
      and payload->>'displayId'='BID-078' and archived_at is null;
  if moving.display_order=anchor.display_order+1 then return; end if;
  destination := case when moving.display_order<anchor.display_order
    then anchor.display_order else anchor.display_order+1 end;
  for item in select source_key,display_order,
    case when source_key=moving.source_key then destination
      when moving.display_order<destination then display_order-1 else display_order+1 end as new_order
    from public.songhyeon_tasks where archived_at is null
      and display_order between least(moving.display_order,destination) and greatest(moving.display_order,destination)
  loop
    update public.songhyeon_tasks set display_order=item.new_order,version=version+1,updated_by=actor,updated_at=now()
      where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_reordered',jsonb_build_object(
        'fromOrder',item.display_order,'toOrder',item.new_order,'revision','move-bid004-after-bid078-20261202',
        'reason','사용자 요청: BID-004를 BID-078 바로 아래로 이동. 다른 업무 간 상대 순서 유지.'),actor,'전기영');
  end loop;
end $move$;
commit;
select payload->>'displayId' as id,display_order from public.songhyeon_tasks
where payload->>'displayId' in ('BID-004','BID-078') and archived_at is null order by display_order;
