-- Restore the established G0–G6 taxonomy and sort by Gate first.
-- Preserve tasks, statuses, comments, links and historical activity.
begin;
set local lock_timeout = '5s';
lock table public.songhyeon_tasks in share row exclusive mode;
do $restore$
declare
  actor uuid;
  item record;
  target_gate text;
  labels jsonb := '{"G0":"G0 기준선","G1":"G1 기회·인터뷰","G2":"G2 서비스 가설","G3":"G3 실행조건","G4":"G4 MVP·협력","G5":"G5 실행준비","G6":"G6 실증·학습"}';
  additions jsonb := '{"TMO-20261129-REPORT":"G2","TMO-20261130-DIRECTION":"G2","TMO-202612-PLANNING-BRIEF":"G2","TMO-202612-MASTERPLAN":"G2","TMO-202612-MASTERPLAN-APPROVAL":"G3"}';
begin
  select auth_id into actor from public.songhyeon_members
    where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for item in select * from public.songhyeon_tasks
    where archived_at is null and payload->>'planRevision'='tmo-private-first-20261202' for update
  loop
    target_gate := labels->>coalesce(additions->>item.source_key,substring(item.source_key from '^G[0-6]'));
    if target_gate is null then raise exception 'Unmapped task: %',item.source_key; end if;
    if item.payload->>'gateStage' is distinct from target_gate or item.payload->>'stage' is distinct from target_gate then
      update public.songhyeon_tasks set payload=payload||jsonb_build_object('gateStage',target_gate,'stage',target_gate,'updatedAt',now()),
        version=version+1,updated_by=actor,updated_at=now() where source_key=item.source_key;
      insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
        values('activity-'||gen_random_uuid(),item.source_key,'task_updated',jsonb_build_object(
          'before',to_jsonb(item),'revision','restore-existing-gates-20261202',
          'changes',jsonb_build_array(jsonb_build_object('field','gateStage','oldValue',item.payload->>'gateStage','newValue',target_gate)),
          'reason','기존 GATE 복원. 추가 공동기획·마스터플랜은 G2 서비스 가설, 마스터플랜 내부결재는 G3 실행조건에 배치.'),actor,'전기영');
    end if;
    update public.songhyeon_schedule_rows set stage=split_part(target_gate,' ',1),updated_by=actor,updated_at=now()
      where source_key=item.source_key and stage is distinct from split_part(target_gate,' ',1);
  end loop;
  if exists(select 1 from public.songhyeon_tasks where archived_at is null
    and not labels ? substring(payload->>'gateStage' from '^G[0-6]')) then
    raise exception 'Unknown gate; ordering cancelled';
  end if;
  for item in
    select source_key,display_order,row_number() over(order by
      substring(payload->>'gateStage' from '^G[0-6]'),
      case payload->>'status' when '진행중' then 0 when '완료' then 1 when '미착수' then 2 when '중단' then 3 else 4 end,
      display_order,source_key)::integer as new_order
    from public.songhyeon_tasks where archived_at is null
  loop
    if item.display_order=item.new_order then continue; end if;
    update public.songhyeon_tasks set display_order=item.new_order,version=version+1,updated_by=actor,updated_at=now()
      where source_key=item.source_key;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),item.source_key,'task_reordered',jsonb_build_object(
        'fromOrder',item.display_order,'toOrder',item.new_order,'revision','restore-existing-gates-20261202',
        'reason','기존 G0→G6 순서 우선. 동일 GATE 내 진행중·완료·미착수·중단 순서.'),actor,'전기영');
  end loop;
end $restore$;
commit;
select payload->>'gateStage' as gate,min(display_order) as first_row,max(display_order) as last_row,count(*)
from public.songhyeon_tasks where archived_at is null group by 1 order by 2;
