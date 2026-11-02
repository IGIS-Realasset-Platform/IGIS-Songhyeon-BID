import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { WorkspacePageFrame, WorkspacePageHeader } from '../../workspace/WorkspacePageLayout';
import { useSonghyeonAuth } from '../../../context/SonghyeonAuthContext';
import { loadTasks, subscribeToTasks } from '../../../lib/songhyeonTaskRepository';
import { novemberPlan, planTaskGroups, resolvePlanItem } from '../../../data/songhyeonNovemberPlan';

const statusColors = {
  완료: 'text-[#8bbda1] bg-[#29382e]', 진행중: 'text-[#92bfdf] bg-[#293642]',
  미착수: 'text-[#b1b1b8] bg-[#333334]', 예정: 'text-[#b1b1b8] bg-[#333334]',
};
const Status = ({ value }) => <span className={`shrink-0 rounded px-2 py-1 text-[12px] font-bold ${statusColors[value] || 'text-[#cbb88c] bg-[#38352d]'}`}>{value}</span>;
const taskUrl = task => `/tasks?task=${encodeURIComponent(task.sourceKey)}`;

function TaskLinks({ tasks }) {
  return <div className="mt-3 flex flex-wrap gap-2">{tasks.map(task => (
    <Link key={task.sourceKey} to={taskUrl(task)} className="cursor-pointer rounded border border-[#424242] px-2.5 py-1.5 text-[13px] text-[#b7cbd9] transition-colors hover:bg-[#353535]">
      {task.displayId || task.sourceKey} · {task.taskName} <span className="ml-1 text-[#A1A1AA]">({task.status})</span>
    </Link>
  ))}</div>;
}

function NovemberSchedule({ userId }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let unsubscribe;
    loadTasks().then(rows => {
      if (!active) return;
      setTasks(rows);
      if (userId) unsubscribe = subscribeToTasks(userId, change => {
        if (!active) return;
        setTasks(current => change.type === 'remove'
          ? current.filter(task => task.sourceKey !== change.sourceKey)
          : [...current.filter(task => task.sourceKey !== change.task.sourceKey), change.task]
            .sort((a, b) => a.displayOrder - b.displayOrder));
      });
    }).catch(cause => { if (active) setError(cause.message || '통합업무보드를 불러오지 못했습니다.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; unsubscribe?.(); };
  }, [userId, attempt]);
  const ready = !loading && !error;
  const { completed, remaining } = planTaskGroups(tasks);

  return (
    <WorkspacePageFrame className="select-text bg-transparent text-left">
      <WorkspacePageHeader title="마일스톤" description="2026년 11월 추진계획"
        actions={<Link to="/tasks" className="cursor-pointer text-[13px] text-[#b7cbd9] transition-colors hover:text-white">통합업무보드 →</Link>} />

      <section className="mb-5 rounded-[20px] border border-[#3c3c3c] bg-[#272726] p-5">
        <div className="flex items-start justify-between gap-6">
          <div><p className="text-[13px] font-bold text-[#92bfdf]">현재 중점업무</p>
            <h2 className="mt-2 text-[23px] font-bold text-white">{novemberPlan.title}</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#A1A1AA]">기존 조사결과를 전략안으로 구체화하고, 내부 검토를 거쳐 보고자료로 정리.</p>
          </div>
          <span className="shrink-0 text-[12px] text-[#A1A1AA]">계획 기준 {novemberPlan.reviewedAt}</span>
        </div>
        <p className="mt-4 text-[13px] leading-6 text-[#b8b8be]">주차별 일정은 검토안이며 보고일은 미정. 연결 업무의 제목·상태는 통합업무보드 최신값을 표시하며, 기존 업무의 마감일은 변경하지 않음.</p>
      </section>

      <section aria-label="11월 추진일정" className="mb-6 overflow-x-auto rounded-[20px] border border-[#3c3c3c] bg-[#272726]">
        <table className="w-[1198px] min-w-[1198px] max-w-[1198px] table-fixed text-left text-[14px]">
          <thead className="text-[13px] text-[#A1A1AA]"><tr className="h-12 border-b border-[#3c3c3c]">
            <th className="w-[330px] px-5">추진단계</th>
            {novemberPlan.weeks.map((week, index) => <th key={week} className="text-center font-medium">{index + 1}주 <span className="ml-1 text-[12px]">{week}</span></th>)}
            <th className="w-[190px] text-center">보고 후</th>
          </tr></thead>
          <tbody>{novemberPlan.stages.map((stage, index) => <tr key={stage.id} className="h-[62px] border-b border-[#373737] last:border-0">
            <th className="px-5 font-semibold"><span className="mr-3 text-[#92bfdf]">0{index + 1}</span>{stage.title}</th>
            {novemberPlan.weeks.map((week, i) => <td key={week} className="px-1.5 text-center">
              {stage.weeks.includes(i) ? <span className="block rounded bg-[#344b5d] py-2 text-[12px] text-[#cfdeea]">{stage.id === 'report' ? '준비 예정' : '추진 구간'}</span> : <span className="text-[#555]">—</span>}
            </td>)}
            <td className="text-center text-[13px] text-[#A1A1AA]">{stage.id === 'next' ? '범위·일정 별도 결정' : '—'}</td>
          </tr>)}</tbody>
        </table>
      </section>

      {loading && <p role="status" className="mb-4 text-[14px] text-[#A1A1AA]">통합업무보드 최신 진행상황을 불러오는 중입니다.</p>}
      {error && <div role="alert" className="mb-4 rounded-lg border border-[#665645] p-4 text-[14px] text-[#d3c2a6]">{error} 연결 업무의 상태는 확인할 수 없습니다.
        <button type="button" onClick={() => { setLoading(true); setError(''); setTasks([]); setAttempt(value => value + 1); }} className="ml-3 cursor-pointer rounded border border-[#665645] px-3 py-1 transition-colors hover:bg-[#353535]">다시 확인</button>
      </div>}

      {novemberPlan.stages.map((stage, index) => <section key={stage.id} className="mb-4 rounded-[20px] border border-[#3c3c3c] bg-[#272726] p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-[20px] font-bold text-white"><span className="mr-3 text-[#92bfdf]">0{index + 1}</span>{stage.title}</h2>
          <span className="text-[13px] text-[#A1A1AA]">{stage.period}</span>
        </div>
        <div className="space-y-3">{stage.items.map(item => {
          const resolved = resolvePlanItem(item, tasks);
          const status = item.taskKeys.length && !ready ? (error ? '확인 불가' : '확인 중') : resolved.status;
          const owners = item.owner || [...new Set(resolved.linkedTasks.map(task => task.leadDept))].join(' · ');
          return <article key={item.id} className="rounded-xl bg-[#222221] p-4">
            <div className="flex items-center justify-between gap-4"><h3 className="text-[16px] font-bold">{item.title}</h3><Status value={status} /></div>
            <p className="mt-2 text-[14px] leading-6 text-[#b8b8be]">{item.description}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-[#929299]">
              <span>주관 {owners || '업무보드 확인 필요'}</span>
              <span>{item.statusSource || '상태: 연결 업무 기준'}</span>
              {item.resource && <Link to={item.resource.to} className="cursor-pointer text-[#b7cbd9] transition-colors hover:text-white">{item.resource.label} →</Link>}
            </div>
            {ready && <TaskLinks tasks={resolved.linkedTasks} />}
          </article>;
        })}</div>
        <div className="mt-4 text-[14px] leading-6"><p><span className="mr-3 font-bold text-[#92bfdf]">산출물</span>{stage.result}</p>
          <p className="mt-1 text-[#b8b8be]"><span className="mr-3 font-bold text-[#c3c3c8]">확인사항</span>{stage.decision}</p></div>
      </section>)}

      {ready && <>
        <details className="mt-5 rounded-xl border border-[#3c3c3c] bg-[#272726] p-5">
          <summary className="cursor-pointer text-[16px] font-bold text-[#c8c8cd]">완료된 조사·기반업무 ({completed.length}건)</summary>
          <p className="mt-3 text-[13px] text-[#A1A1AA]">완료 업무는 다시 착수시키지 않고 전략안의 근거로 활용. 제목과 완료 여부는 통합업무보드 기준.</p>
          <TaskLinks tasks={completed} />
        </details>
        <details className="mt-3 rounded-xl border border-[#3c3c3c] bg-[#272726] p-5">
          <summary className="cursor-pointer text-[16px] font-bold text-[#c8c8cd]">현재 계획에서 제외한 기존 업무 ({remaining.length}건)</summary>
          <p className="mt-3 text-[13px] leading-6 text-[#A1A1AA]">계약·보험·현장준비·실증·평가 등 세부 항목은 현재 일정에서 제외. 원본 업무·기존 일정 원장·연결 이력은 삭제하지 않고 보존하며, 보고 후 필요한 항목만 재편성.</p>
          <TaskLinks tasks={remaining} />
        </details>
      </>}
    </WorkspacePageFrame>
  );
}

export default function SonghyeonScheduleGate() {
  const { user } = useSonghyeonAuth();
  return <NovemberSchedule key={user?.id || 'guest'} userId={user?.id} />;
}
