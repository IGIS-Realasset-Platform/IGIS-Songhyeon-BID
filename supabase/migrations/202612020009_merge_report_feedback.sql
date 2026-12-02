-- Merge BID-080 into BID-079. Keep the duplicate recoverable, never delete it.
begin;
set local lock_timeout = '5s';
do $merge$
declare actor uuid; report public.songhyeon_tasks; feedback public.songhyeon_tasks;
  summary text := '11/29 대표님 TMO 전략 보고 완료. 보고 및 후속 피드백에 따라 초기에는 서울시 공동 추진을 전제하지 않고 민간 운영기반을 먼저 갖추는 방향으로 조정. 공공 협력은 운영성과 확인 후 필요한 부분에 한해 검토. 마스터플랜 내부결재 후 PoC 상세 실행계획·예산을 별도 승인하는 순서로 정리.';
begin
  select auth_id into actor from public.songhyeon_members where email='jk.jeon@igisam.com' and staff_name='전기영' and is_active;
  if actor is null then raise exception 'Active task owner missing'; end if;
  select * into strict report from public.songhyeon_tasks where source_key='TMO-20261129-REPORT' for update;
  select * into strict feedback from public.songhyeon_tasks where source_key='TMO-20261130-DIRECTION' for update;
  if report.payload->>'mergeRevision'='merge-report-feedback-20261202' then return; end if;
  if report.version<>8 or feedback.version<>9 or report.archived_at is not null or feedback.archived_at is not null then
    raise exception 'Report or feedback changed since review'; end if;
  update public.songhyeon_tasks set payload=payload||jsonb_build_object(
    'taskName','대표님 TMO 전략 보고 및 피드백 정리','taskPurpose',summary,'sourceText',summary,
    'deliverables','11/29 대표님 보고자료·후속 피드백·추진 전제 변경사항',
    'nextAction','피드백에 따른 전략안 수정은 BID-026 민간 주도 TMO 전략안 보완에서 진행. 마스터플랜 및 PoC 결재는 별도 업무.',
    'mergedFrom','BID-080','mergeRevision','merge-report-feedback-20261202','updatedAt',now()),
    version=version+1,updated_by=actor,updated_at=now() where source_key=report.source_key;
  insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
    values('activity-'||gen_random_uuid(),report.source_key,'task_updated',jsonb_build_object(
      'before',to_jsonb(report),'mergedTaskBefore',to_jsonb(feedback),'revision','merge-report-feedback-20261202',
      'reason','사용자 요청으로 BID-079 보고와 BID-080 피드백 정리를 통합. 전략 수정 실행은 BID-026에서 관리.'),actor,'전기영');
  -- Preserve comment IDs, authors, timestamps and replies; existing report link stays intact.
  update public.songhyeon_task_comments set task_source_key=report.source_key where task_source_key=feedback.source_key;
  insert into public.songhyeon_task_comments(id,task_source_key,body,author_id,author_name,author_email)
    values('comment-merge-report-feedback-20261202',report.source_key,
      'BID-080 피드백 정리 업무를 이 보고 업무에 통합했습니다. '||summary||E'\n후속 전략 수정은 BID-026에서 진행합니다. BID-080 원본과 변경이력은 보관하여 유지합니다.',
      actor,'전기영','jk.jeon@igisam.com');
  -- Keep old links for recovery and add their surviving task destination.
  insert into public.songhyeon_schedule_task_links(schedule_source_key,task_source_key,created_by)
    select schedule_source_key,report.source_key,actor from public.songhyeon_schedule_task_links where task_source_key=feedback.source_key
    on conflict(schedule_source_key,task_source_key) do nothing;
  update public.songhyeon_schedule_rows set display_name='대표님 TMO 전략 보고 및 피드백 정리',source_text=summary,
    updated_by=actor,updated_at=now() where source_key=report.source_key;
  update public.songhyeon_tasks set archived_at=now(),archived_by=actor,
    archive_reason='BID-079 대표님 TMO 전략 보고 및 피드백 정리에 통합. 후속 전략 수정은 BID-026에서 진행.',
    payload=payload||jsonb_build_object('mergedInto','BID-079','updatedAt',now()),
    version=version+1,updated_by=actor,updated_at=now() where source_key=feedback.source_key;
  insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
    values('activity-'||gen_random_uuid(),feedback.source_key,'task_archived',jsonb_build_object(
      'before',to_jsonb(feedback),'reason','BID-079에 통합','revision','merge-report-feedback-20261202'),actor,'전기영');
end $merge$;
commit;
select payload->>'displayId' as id,payload->>'taskName' as name,payload->>'status' as status,
  archived_at is not null as archived,(select count(*) from public.songhyeon_task_comments c where c.task_source_key=t.source_key) as comments
from public.songhyeon_tasks t where payload->>'displayId' in ('BID-079','BID-080') order by 1;
