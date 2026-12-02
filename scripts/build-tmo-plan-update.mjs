import { currentPlan } from '../src/data/songhyeonCurrentPlan.js';
import { readFileSync } from 'node:fs';

export const revision = 'tmo-private-first-20261202';
export const stopReason = '2026년 11월 29일 대표님 내부 보고 및 후속 피드백에 따라, 초기에는 서울시 공동 추진 없이 이지스와 민간 파트너가 실행 가능한 사업기반을 먼저 구축하기로 했습니다. 공공 협력구도를 선행 확정하는 과업은 중단합니다. 기존 설명자료·미팅·협의 이력은 삭제하거나 보관하지 않고 이 업무에 유지합니다. 서울시와의 협력 가능성을 영구적으로 닫는 것은 아니며, 민간 운영성과와 지역 편익을 확인한 뒤 공공의 역할이 필요한 과제에 한해 목적·범위를 정해 재개 여부를 검토합니다.';
const versions = { 'G1-WS01-T05': 3, 'G1-WS01-T06': 2, 'G1-WS01-T07': 2, 'G1-WS02-T02': 2, 'G1-WS03-T01': 4, 'G1-WS03-T02': 3, 'G1-WS03-T03': 6 };
const newKeys = {
  'TMO-20261129-REPORT': ['대표님 TMO 전략 내부 보고', '완료', '2026-11-29', '2026-11-29', '11/29 내부 보고 완료. 보고 후 민간 기반 선행으로 방향 조정. 마스터플랜·PoC 승인과 구분.'],
  'TMO-20261130-DIRECTION': ['대표님 피드백 반영·민간 주도 추진방향 재정리', '진행중', '2026-11-30', '', '공공 공동 추진을 초기 전제에서 제외하고 민간 거점·참여자·운영여건 중심으로 전략 재정리.'],
  'TMO-202612-PLANNING-BRIEF': ['공동기획 과업·산출물·기획비 협의 및 착수 승인', '미착수', '', '', '전문 파트너 후보와 기획범위·기간·산출물·권리·기획 실비를 협의하고 내부 착수 승인. 후속 운영계약·PoC 예산과 분리.'],
  'TMO-202612-MASTERPLAN': ['초기 브랜드·서비스·파트너십 마스터플랜 공동기획', '미착수', '', '', '이지스가 사업목적·자산 조건·투자 기준을 제시하고 전문 파트너 역량을 활용해 마스터플랜과 성과측정계획을 공동 수립.'],
  'TMO-202612-MASTERPLAN-APPROVAL': ['마스터플랜 내부 보고 및 결재', '미착수', '', '', '마스터플랜·운영구조·성과측정·사업비 구상을 내부결재. 승인 이후에만 PoC 상세 실행계획을 수립하며 실행비는 별도 결재.'],
};
const custom = {
  'G1-WS01-T06': { taskName: '민간 거점·콘텐츠·인력·재원 조건 재정리' },
  'G1-WS03-T03': { taskName: '민간 주도 TMO 전략안 보완' },
  'G2-WS02-T01': { taskName: '서비스 가설·지역 편익 정합성 검토', taskPurpose: '민간 운영모델이 고객·상점·자산에 제공하는 편익을 정리. 초기 공공 공동추진은 전제하지 않음.' },
  'G2-WS02-T02': { taskName: '고객·상점·자산·입주사 가치 접점 설계' },
  'G3-WS04-T01': { taskName: '사전 기획비·PoC 실행비·반복운영 재원 구분', taskPurpose: '과업과 견적에 근거해 예산 재산출. 종전 5~10억·전체 약 15억은 확정액이 아닌 검토 가정. 기획비와 실행비를 별도 결재.' },
  'G3-WS04-T02': { taskName: '마스터플랜 성과측정·데이터 수집·중단기준 설계', deliverables: '고객 이용·구매·재방문, 상점 재참여, 자산 효과, 운영비 부담주체별 지표·기준선·수집방법·담당자·판단기준' },
  'G4-WS03-T01': { taskName: '마스터플랜 결재 후 PoC 1·2 실행범위 확정' },
  'G5-WS01-T03': { taskName: 'PoC 실행계획·집행예산 별도 결재' },
  'G6-WS01-T01': { taskName: '승인된 PoC 1·2 현장 실행' },
};
export const changes = [];
for (const stage of currentPlan.stages) {
  for (const item of stage.items) for (const key of item.taskKeys) {
    if (newKeys[key] || key === 'G3-WS03-T03') continue;
    changes.push({ key, version: versions[key] || 1, patch: {
      planPhase: stage.id, planRevision: revision, startDate: '', dueDate: '',
      nextAction: `${stage.period}. ${stage.decision}.`, ...custom[key],
    }, scheduleKey: `NOV26-${item.id}` });
  }
}
changes.push({ key: 'G1-WS01-T05', version: 3, patch: { status: '완료', planRevision: revision,
  completedAt: '2026-11-05T03:00:00+09:00', completionSummary: '11/5 어반플레이 사전 미팅 및 후속 자료로 운영 경험·협업 가능성·예산 시나리오 확인. 현 단계 사전조사 완료이며 운영사 선정이나 계약 체결을 뜻하지 않음.',
  dueDate: '2026-11-05', nextAction: '후속 공동기획 과업·기획비 협의 업무로 연결.' }, scheduleKey: 'NOV26-HISTORY-partner' });
for (const key of ['G3-WS03-T03', 'G3-WS03-T04', 'G4-WS02-T02']) changes.push({ key, version: 1,
  patch: { status: '중단', planRevision: revision, nextAction: '민간 운영성과 확인 후 필요한 공공 협력에 한해 재개 여부 검토.' },
  comment: stopReason, scheduleKey: 'NOV26-HISTORY-public' });
export const additions = Object.entries(newKeys).map(([key, [taskName, status, startDate, dueDate, taskPurpose]]) => {
  const stage = currentPlan.stages.find(s => s.items.some(i => i.taskKeys.includes(key)));
  const item = stage?.items.find(i => i.taskKeys.includes(key));
  return { key, scheduleKey: item ? `NOV26-${item.id}` : 'NOV26-HISTORY-internal', patch: {
    taskName, status, startDate, dueDate, taskPurpose, sourceText: taskPurpose,
    planRevision: revision, planPhase: stage?.id || 'history', sourceType: 'manual',
    gateStage: stage && ['masterplan', 'masterplan-approval'].includes(stage.id) ? 'G2' : 'G1',
    projectCode: 'SONGHYEON_BID', projectName: '송현·인사 TMO', categoryMain: '기획영역',
    leadDept: 'TF 리드', assignee: '미정', coopDepts: ['기획추진센터', '공간솔루션센터'], importanceLevel: '핵심',
    deliverables: stage?.result || '대표님 보고자료 및 피드백 기록', nextAction: stage?.decision || '민간 주도 전환 업무로 연결',
    needsDecision: key.includes('APPROVAL') || key.includes('BRIEF'),
    ...(status === '완료' ? { completedAt: '2026-11-29T12:00:00+09:00', completionSummary: taskPurpose } : {}),
    ...(status === '진행중' ? { startedAt: '2026-11-30T12:00:00+09:00' } : {}),
  } };
});

export function buildSql() {
  const scheduleSql = (taskRef, parentRef) => `
    insert into public.songhyeon_schedule_rows(source_key,parent_source_key,display_name,source_text,lead_label,category_main,stage,status,start_date,end_date,created_by,updated_by)
    values(${taskRef}.source_key,${parentRef},${taskRef}.payload->>'taskName',coalesce(${taskRef}.payload->>'taskPurpose',''),
      ${taskRef}.payload->>'leadDept','TMO 단계별 실행계획',
      case ${taskRef}.payload->>'planPhase' when 'direction' then 'G1' when 'brief' then 'G2' when 'masterplan' then 'G3'
        when 'masterplan-approval' then 'G4' when 'poc-plan' then 'G5' when 'poc' then 'G6' else 'G0' end,
      case ${taskRef}.payload->>'status' when '완료' then 'completed' when '중단' then 'cancelled' when '진행중' then 'in_progress' else 'not_started' end,
      nullif(${taskRef}.payload->>'startDate','')::date,nullif(${taskRef}.payload->>'dueDate','')::date,actor,actor)
    on conflict(source_key) do update set parent_source_key=excluded.parent_source_key,display_name=excluded.display_name,
      source_text=excluded.source_text,stage=excluded.stage,status=excluded.status,
      start_date=excluded.start_date,end_date=excluded.end_date,updated_by=actor,updated_at=now();
    insert into public.songhyeon_schedule_task_links(schedule_source_key,task_source_key,created_by)
      values(${taskRef}.source_key,${taskRef}.source_key,actor) on conflict(schedule_source_key,task_source_key) do nothing;`;
  return `-- Requested TF plan update. Exact version guards, atomic changes, original records in activity.
-- No deletes, archives, or permission changes. Undecided schedule dates may be null.
begin;
set local lock_timeout = '5s';
alter table public.songhyeon_schedule_rows alter column start_date drop not null, alter column end_date drop not null;
lock table public.songhyeon_tasks in share row exclusive mode;
do $plan$
declare
  actor uuid; actor_label text; actor_email text;
  entry jsonb; original public.songhyeon_tasks; changed public.songhyeon_tasks;
  patch jsonb; activity_changes jsonb; action_name text;
  counter integer; first_order integer; seq integer := 0;
begin
  select auth_id, staff_name, email into actor, actor_label, actor_email
    from public.songhyeon_members where lower(email)='jk.jeon@igisam.com' and staff_name='전기영' and is_active and auth_id is not null;
  if actor is null then raise exception 'Active task owner missing'; end if;
  for entry in select value from jsonb_array_elements($data$${JSON.stringify(changes)}$data$::jsonb) loop
    select * into original from public.songhyeon_tasks where source_key=entry->>'key' for update;
    if not found then raise exception 'Task missing: %', entry->>'key'; end if;
    if original.payload->>'planRevision'='${revision}' then continue; end if;
    if original.version <> (entry->>'version')::integer or original.archived_at is not null then
      raise exception 'Task changed since review: %', entry->>'key';
    end if;
    patch := entry->'patch';
    select coalesce(jsonb_agg(jsonb_build_object('field', key, 'oldValue', original.payload->key, 'newValue', value)), '[]'::jsonb)
      into activity_changes from jsonb_each(patch) where original.payload->key is distinct from value;
    update public.songhyeon_tasks set payload=original.payload || patch || jsonb_build_object('updatedAt', now()),
      version=version+1, updated_by=actor, updated_at=now(),
      completed_at=case when patch->>'status'='완료' then (patch->>'completedAt')::timestamptz else completed_at end,
      completed_by=case when patch->>'status'='완료' then actor else completed_by end,
      completion_summary=case when patch->>'status'='완료' then patch->>'completionSummary' else completion_summary end
      where source_key=entry->>'key' returning * into changed;
    action_name := case patch->>'status' when '중단' then 'task_stopped' when '완료' then 'task_completed' else 'task_updated' end;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(), changed.source_key, action_name,
        jsonb_build_object('changes',activity_changes,'before',to_jsonb(original),
          'scheduleBefore',(select to_jsonb(s) from public.songhyeon_schedule_rows s where s.source_key=original.source_key),'revision','${revision}',
          'fromStatus',original.payload->>'status','toStatus',changed.payload->>'status',
          'reason',coalesce(entry->>'comment','11/29 보고 및 TF 리드 지시에 따른 계획 재정리'),
          'summary',patch->>'completionSummary'),actor,actor_label);
    if entry ? 'comment' then
      insert into public.songhyeon_task_comments(id,task_source_key,body,author_id,author_name,author_email)
      values('comment-${revision}-'||changed.source_key,changed.source_key,entry->>'comment',actor,actor_label,actor_email);
    end if;
    ${scheduleSql('changed', "entry->>'scheduleKey'")}
  end loop;
  select coalesce(max((substring(payload->>'displayId' from '^BID-([0-9]+)$'))::integer),0), coalesce(min(display_order),0)
    into counter,first_order from public.songhyeon_tasks;
  for entry in select value from jsonb_array_elements($data$${JSON.stringify(additions)}$data$::jsonb) loop
    if exists(select 1 from public.songhyeon_tasks where source_key=entry->>'key') then
      if not exists(select 1 from public.songhyeon_tasks where source_key=entry->>'key' and payload->>'planRevision'='${revision}') then
        raise exception 'New task key conflict: %',entry->>'key';
      end if;
      continue;
    end if;
    counter:=counter+1; seq:=seq+1;
    patch:=entry->'patch' || jsonb_build_object('id','songhyeon-'||lower(entry->>'key'),'sourceKey',entry->>'key',
      'displayId','BID-'||lpad(counter::text,greatest(3,length(counter::text)),'0'),'createdAt',now(),'updatedAt',now());
    insert into public.songhyeon_tasks(id,source_key,display_order,payload,updated_by,started_at,started_by,completed_at,completed_by,completion_summary)
    values(patch->>'id',entry->>'key',first_order-${additions.length}+seq-1,patch,actor,
      (patch->>'startedAt')::timestamptz,case when patch ? 'startedAt' then actor end,
      (patch->>'completedAt')::timestamptz,case when patch ? 'completedAt' then actor end,patch->>'completionSummary') returning * into changed;
    insert into public.songhyeon_task_activity(id,task_source_key,action,payload,actor_id,actor_name)
      values('activity-'||gen_random_uuid(),entry->>'key','task_seeded',jsonb_build_object('revision','${revision}','task',patch),actor,actor_label);
    ${scheduleSql('changed', "entry->>'scheduleKey'")}
  end loop;
end $plan$;
commit;
select payload->>'status' as status,count(*) from public.songhyeon_tasks
where payload->>'planRevision'='${revision}' group by 1;
`;
}
// This migration has already been applied. Never regenerate its historic data
// from a subsequently revised plan; later reviews have separate migrations.
if (process.argv.includes('--sql')) process.stdout.write(readFileSync(new URL('../supabase/migrations/202612020001_songhyeon_private_first_plan.sql', import.meta.url), 'utf8'));
