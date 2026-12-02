import { ArrowDown, ArrowRight, Check, CircleDot, Route, Users } from 'lucide-react';
import {
  currentOrganizationRoles as organizationRoles,
  currentReportSummary,
  currentExecutionContext as projectContext,
  currentExecutionStages as stages,
  currentWorkPlanPhases as workPlanPhases,
  currentDecisionBoundaries as decisionBoundaries,
} from '../../../data/songhyeonCurrentPlan';

const stageZeroExitCriteria = [
  '초기 공공 예산·공간·후원을 사업 성립의 전제에서 제외합니다.',
  '확보 가능한 거점·상점·파트너와 미확인 사용조건을 구분합니다.',
  '사전 공동기획의 과업·산출물·기간·기획비를 별도 검토합니다.',
  '마스터플랜 내부결재 이후에 PoC 실행계획을 구체화합니다.',
];

const sharedPhases = workPlanPhases.filter((phase) => phase.track !== '기획추진 전담');
const planningTrack = {
  id: 'SUPPORT', stage: '후속 지원', title: '민간 실행조건·후속 공공협력', owner: '기획추진센터',
  objective: '자산 사용조건과 사전 기획비를 확인하고, 민간 운영성과가 확보된 뒤 필요한 공공협력을 검토합니다.',
  tasks: ['거점 사용·계약·필수 인허가 확인', '사전 기획비와 PoC 실행비 구분', '지역 편익·민간 한계 확인 후 공공협력 검토'],
  gate: '민간 실행을 우선하며 공공 공동 추진을 선행조건으로 두지 않음',
};
const currentStage = stages.find((stage) => stage.id === projectContext.currentStage.id);
const nextStage = stages.find((stage) => stage.id === projectContext.currentStage.id + 1);
const summaryPanelLayout = 'row-span-5 grid grid-rows-subgrid gap-y-3 p-6';

const stageQuestions = Object.fromEntries(workPlanPhases.map(phase => [phase.id, phase.question]));

const roleStageMatrix = [
  ['민간 추진방향 정리', '공동', '지원', '공동', '공동'],
  ['공동기획 과업 협의', '주도', '공동', '조정', '지원'],
  ['마스터플랜 공동기획', '주도', '공동', '조정', '검토'],
  ['성과측정계획 수립', '주도', '공동', '검토', '공동'],
  ['마스터플랜 내부결재', '공동', '공동', '공동', '검토'],
  ['PoC 계획·별도 결재', '공동', '지원', '공동', '공동'],
  ['실증·학습', '공동', '공동', '종합', '공동'],
];

const roleColumnOrder = ['공간솔루션센터', '기업마케팅센터', '기획추진실', '자산·운영 담당조직'];
const roleTone = {
  주도: 'border-[#2997FF]/35 bg-[#2997FF]/12 text-[#67b7ff]',
  공동: 'border-[#bdbba7]/25 bg-[#bdbba7]/10 text-[#d4d2c3]',
  조정: 'border-[#8e8e93]/30 bg-[#8e8e93]/10 text-[#b9b9bd]',
  지원: 'border-[#686868] bg-[#30302F] text-[#9a9a9f]',
  검토: 'border-[#686868] bg-transparent text-[#86868B]',
  종합: 'border-[#FF9F0A]/30 bg-[#FF9F0A]/10 text-[#ffb340]',
};

function SectionHeading({ title, description }) {
  return (
    <div className="mb-[10px] flex items-end justify-between gap-8">
      <h2 className="text-[20px] font-bold text-[#E5E5E5]">{title}</h2>
      {description && <p className="max-w-[660px] text-right text-[12px] leading-5 text-[#86868B]">{description}</p>}
    </div>
  );
}

export default function SonghyeonIntegratedExecutionPlan() {
  return (
    <section id="execution-framework" className="mx-auto w-[1200px] max-w-full bg-[#1F1F1E] pb-[20px] pt-[38px] text-[#E5E5E5]">
      <div className="mb-[32px]">
        <div>
          <h1 className="text-[28px] font-bold leading-tight">송현·인사 TMO 종합실행계획</h1>
          <p className="mt-3 max-w-[780px] text-[14px] leading-6 text-[#bbb9af]">
            통합업무보드의 개별 업무가 어떤 목적과 순서 안에서 움직이는지 설명합니다.<br />
            위에서 업무를 수행하고, 아래에서 현재 단계의 질문·수행업무·결과물·단계전환 기준을 함께 확인합니다.
          </p>
          <p data-report-summary className="mt-3 text-[12px] leading-6 text-[#86868B]">{currentReportSummary}</p>
        </div>
      </div>

      <section className="mb-[44px]">
        <SectionHeading title="현재 위치와 공동 목표" description="11/29 내부 보고 피드백 반영 · 민간 운영기반 선행, 공공협력 후속 검토" />
        <div data-current-goal-row className="grid grid-cols-[0.65fr_0.65fr_1fr] grid-rows-[auto_auto_auto_auto_auto] items-stretch overflow-hidden rounded-[18px] border border-[#3c3c3c] bg-[#272726]">
          <div data-current-stage className={`${summaryPanelLayout} bg-[#202a36]`}>
            <div data-summary-label className="flex items-center gap-2 text-[#2997FF]"><CircleDot size={16} /><span className="text-[12px] font-bold">현재</span></div>
            <p data-summary-step className="text-[13px] font-bold text-[#86868B]">{projectContext.currentStage.code}</p>
            <h3 data-summary-title className="text-[22px] font-bold">{projectContext.currentStage.name}</h3>
            <p data-summary-description className="text-[14px] leading-6 text-[#bbb9af]">{projectContext.currentStage.objective}</p>
            <p data-summary-gate className="text-[12px] font-bold text-[#86868B]">단계전환 기준 · {currentStage.gate}</p>
          </div>
          <div data-next-stage className={`${summaryPanelLayout} border-x border-[#3c3c3c] bg-[#242423]`}>
            <div data-summary-label className="flex items-center gap-2 text-[#a9c8e5]"><ArrowRight size={16} /><span className="text-[12px] font-bold">조건 확인 병행 · 다음 결재</span></div>
            <p data-summary-step className="text-[13px] font-bold text-[#86868B]">G{nextStage.id} · 마스터플랜 내부결재 전</p>
            <h3 data-summary-title className="text-[22px] font-bold">{nextStage.title}</h3>
            <p data-summary-description className="text-[14px] leading-6 text-[#bbb9af]">{nextStage.short}</p>
            <p data-summary-gate className="text-[12px] font-bold text-[#86868B]">단계전환 기준 · {nextStage.gate}</p>
          </div>
          <div data-common-goal className={summaryPanelLayout}>
            <div data-summary-label className="flex items-center gap-2 text-[#bdbba7]"><Route size={16} /><span className="text-[12px] font-bold">공동 목표</span></div>
            <span data-summary-spacer aria-hidden="true" />
            <h3 data-summary-title className="max-w-[620px] whitespace-pre-line text-[22px] font-bold leading-8">{projectContext.coreValue}</h3>
            <p data-summary-description className="text-[14px] leading-6 text-[#bbb9af]">{projectContext.definition}</p>
            <span data-summary-spacer aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="mb-[44px]" data-execution-flow>
        <SectionHeading title="전체 실행 흐름" description="조사·보고 이력을 보존하고, 마스터플랜 내부결재 이후 PoC 실행계획으로 넘어갑니다." />
        <div className="grid grid-cols-7 overflow-hidden rounded-[18px] border border-[#3c3c3c] bg-[#272726]">
          {stages.map((stage, index) => (
            <article key={stage.id} className={`relative min-h-[300px] p-4 ${index < stages.length - 1 ? 'border-r border-[#3c3c3c]' : ''} ${stage.status === '현재' ? 'bg-[#202a36]' : ''}`}>
              <div className="flex items-start justify-between">
                <span className={`font-mono text-[11px] font-bold ${stage.status === '현재' ? 'text-[#67b7ff]' : 'text-[#686868]'}`}>G{stage.id}</span>
                {stage.status === '현재' && <span className="rounded-[6px] border border-[#2997FF]/35 bg-[#2997FF]/10 px-2 py-0.5 text-[10px] font-bold text-[#67b7ff]">현재</span>}
              </div>
              <h3 className="mt-5 break-keep text-[15px] font-bold leading-6">{stage.title}</h3>
              <p className="mt-3 break-keep text-[12px] leading-5 text-[#86868B]">{stage.short}</p>
              <div className="absolute bottom-4 left-4 right-4 border-t border-[#3c3c3c] pt-3">
                <p className="text-[10px] font-bold text-[#686868]">GATE</p>
                <p className="mt-1 text-[11px] leading-4 text-[#bbb9af]">{stage.gate}</p>
              </div>
              {index < stages.length - 1 && <ArrowRight size={14} className="absolute -right-[7px] top-[28px] z-10 text-[#86868B]" />}
            </article>
          ))}
        </div>
      </section>

      <section className="mb-[44px]" data-stage-detail>
        <SectionHeading title="단계별 상세 실행계획" description="각 단계에서 답할 질문, 수행할 일, 책임주체, 완료기준을 같은 순서로 읽습니다." />
        <div className="space-y-3">
          {sharedPhases.map((phase, index) => (
            <article key={phase.id} className="grid grid-cols-[156px_1fr_280px] overflow-hidden rounded-[16px] border border-[#3c3c3c] bg-[#272726]">
              <div className={`relative p-5 ${phase.status === '진행' ? 'bg-[#202a36]' : 'bg-[#242423]'}`}>
                <p className={`font-mono text-[11px] font-bold ${phase.status === '진행' ? 'text-[#67b7ff]' : 'text-[#686868]'}`}>{phase.id}</p>
                <p className="mt-3 text-[13px] font-bold text-[#bbb9af]">{phase.stage}</p>
                <h3 className="mt-2 break-keep text-[17px] font-bold leading-6">{phase.title}</h3>
                <span className={`absolute bottom-5 left-5 rounded-[6px] border px-2 py-1 text-[10px] font-bold ${phase.status === '진행' ? 'border-[#2997FF]/35 text-[#67b7ff]' : 'border-[#3c3c3c] text-[#86868B]'}`}>{phase.status}</span>
              </div>
              <div className="border-x border-[#3c3c3c] p-5">
                <p className="text-[11px] font-bold text-[#686868]">이 단계에서 답할 질문</p>
                <p className="mt-2 text-[15px] font-bold leading-6 text-[#E5E5E5]">{stageQuestions[phase.id]}</p>
                <p className="mt-4 text-[13px] leading-6 text-[#bbb9af]">{phase.objective}</p>
                <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-[10px] border border-[#3c3c3c]">
                  {phase.tasks.map((task, taskIndex) => (
                    <div key={task} className={`min-h-[104px] bg-[#2c2c2b] p-3 ${taskIndex < phase.tasks.length - 1 ? 'border-r border-[#3c3c3c]' : ''}`}>
                      <p className="font-mono text-[10px] font-bold text-[#686868]">TASK {taskIndex + 1}</p>
                      <p className="mt-2 text-[12px] leading-5 text-[#bbb9af]">{task}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-between p-5">
                <div>
                  <p className="text-[11px] font-bold text-[#686868]">실행 책임</p>
                  <p className="mt-2 text-[13px] font-bold leading-5 text-[#bdbba7]">{phase.owner}</p>
                  <p className="mt-6 text-[11px] font-bold text-[#686868]">단계전환 기준</p>
                  <p className="mt-2 text-[14px] font-bold leading-6 text-[#E5E5E5]">{phase.gate}</p>
                </div>
                {index < sharedPhases.length - 1 && <div className="mt-6 flex items-center gap-2 border-t border-[#3c3c3c] pt-4 text-[11px] font-bold text-[#86868B]">다음 단계로 연결 <ArrowDown size={14} /></div>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-[44px]" data-role-map>
        <SectionHeading title="조직별 역할 연결" description="조직별 고유 역량과 단계별 참여방식을 함께 보아 업무의 주도·공동·지원 경계를 이해합니다." />
        <div className="grid grid-cols-4 overflow-hidden rounded-t-[16px] border border-[#3c3c3c] bg-[#272726]">
          {roleColumnOrder.map((organization, index) => {
            const role = organizationRoles.find((item) => item.organization === organization);
            return (
              <article key={organization} className={`p-5 ${index < roleColumnOrder.length - 1 ? 'border-r border-[#3c3c3c]' : ''}`}>
                <div className="mb-4 flex items-center gap-2"><Users size={14} className="text-[#86868B]" /><h3 className="text-[15px] font-bold">{role.organization}</h3></div>
                <p className="min-h-[44px] border-l-2 border-[#2997FF] pl-3 text-[12px] font-bold leading-5 text-[#67b7ff]">{role.sharedContribution}</p>
                <ul className="mt-4 space-y-2.5">
                  {role.responsibilities.map((responsibility) => <li key={responsibility} className="flex gap-2 text-[12px] leading-5 text-[#bbb9af]"><Check size={13} className="mt-1 shrink-0 text-[#686868]" />{responsibility}</li>)}
                </ul>
              </article>
            );
          })}
        </div>
        <div className="overflow-hidden rounded-b-[16px] border-x border-b border-[#3c3c3c] bg-[#272726]">
          <div className="grid grid-cols-[210px_repeat(4,1fr)] border-b border-[#3c3c3c] bg-[#242423] text-[11px] font-bold text-[#86868B]">
            <div className="p-3">실행 단계</div>{roleColumnOrder.map((role) => <div key={role} className="border-l border-[#3c3c3c] p-3 text-center">{role.replace(' 담당조직', '')}</div>)}
          </div>
          {roleStageMatrix.map(([stage, ...roles], rowIndex) => (
            <div key={stage} className={`grid grid-cols-[210px_repeat(4,1fr)] ${rowIndex < roleStageMatrix.length - 1 ? 'border-b border-[#3c3c3c]' : ''}`}>
              <div className="px-3 py-2.5 text-[12px] font-bold text-[#bbb9af]">{stage}</div>
              {roles.map((role, roleIndex) => <div key={`${stage}-${roleIndex}`} className="flex items-center justify-center border-l border-[#3c3c3c] px-3 py-2"><span className={`min-w-[52px] rounded-[6px] border px-2 py-1 text-center text-[10px] font-bold ${roleTone[role]}`}>{role}</span></div>)}
            </div>
          ))}
        </div>
      </section>

      <section className="mb-[44px]">
        <SectionHeading title="기획추진 전담 지원축" description="민간 실행조건을 우선 확인하고, 공공협력은 성과 확보 후 필요한 범위에 한해 검토합니다." />
        <div className="grid grid-cols-[230px_1fr_300px] overflow-hidden rounded-[16px] border border-[#3c3c3c] bg-[#272726]">
          <div className="bg-[#202a36] p-5">
            <p className="font-mono text-[11px] font-bold text-[#86868B]">{planningTrack.id} · {planningTrack.stage}</p>
            <h3 className="mt-3 text-[19px] font-bold leading-7">{planningTrack.title}</h3>
            <p className="mt-4 text-[12px] font-bold text-[#bdbba7]">{planningTrack.owner}</p>
          </div>
          <div className="border-x border-[#3c3c3c] p-5">
            <p className="text-[14px] leading-6 text-[#bbb9af]">{planningTrack.objective}</p>
            <div className="mt-4 grid grid-cols-3 overflow-hidden rounded-[10px] border border-[#3c3c3c]">
              {planningTrack.tasks.map((task, index) => <div key={task} className={`bg-[#272726] p-3 text-[12px] leading-5 text-[#bbb9af] ${index < planningTrack.tasks.length - 1 ? 'border-r border-[#3c3c3c]' : ''}`}>{task}</div>)}
            </div>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-bold text-[#686868]">공동 실행 안에서의 역할</p>
            <p className="mt-3 text-[14px] font-bold leading-6">TF가 설계한 장소·운영 실증의 실행조건을 정합화하며, TF의 공동 실행순서를 대신하지 않습니다.</p>
            <div className="mt-5 border-t border-[#3c3c3c] pt-4">
              <p className="text-[11px] font-bold text-[#686868]">완료기준</p>
              <p className="mt-2 text-[12px] leading-5 text-[#bdbba7]">{planningTrack.gate}</p>
            </div>
          </div>
        </div>
      </section>

      <section data-gate-map>
        <SectionHeading title="단계전환 및 의사결정 기준" description="현재 확정할 수 있는 판단과 근거가 쌓인 뒤 결정할 항목을 분리합니다." />
        <div className="grid grid-cols-[1fr_0.82fr] gap-3">
          <div className="overflow-hidden rounded-[16px] border border-[#3c3c3c] bg-[#272726]">
            <div className="grid grid-cols-[180px_150px_1fr] border-b border-[#3c3c3c] bg-[#242423] text-[11px] font-bold text-[#86868B]"><div className="p-3">의사결정 항목</div><div className="border-l border-[#3c3c3c] p-3">판단 가능 단계</div><div className="border-l border-[#3c3c3c] p-3">판단 근거</div></div>
            {decisionBoundaries.map((boundary, index) => (
              <div key={boundary.item} className={`grid grid-cols-[180px_150px_1fr] text-[12px] ${index < decisionBoundaries.length - 1 ? 'border-b border-[#3c3c3c]' : ''}`}>
                <div className="p-3 font-bold leading-5 text-[#E5E5E5]">{boundary.item}</div>
                <div className="border-l border-[#3c3c3c] p-3 font-bold leading-5 text-[#bdbba7]">{boundary.availableStage}</div>
                <div className="border-l border-[#3c3c3c] p-3 leading-5 text-[#86868B]">{boundary.reason}</div>
              </div>
            ))}
          </div>
          <div className="overflow-hidden rounded-[16px] border border-[#2997FF]/30 bg-[#202a36]">
            <div className="border-b border-[#2997FF]/25 p-4">
              <p className="text-[11px] font-bold text-[#67b7ff]">현재 GATE</p>
              <h3 className="mt-2 text-[17px] font-bold">G2 서비스 가설 · 전략안 보완</h3>
              <p className="mt-2 text-[12px] leading-5 text-[#a9c8e5]">BID-079 보고·피드백은 완료 이력으로 유지하고, BID-026에서 전략 수정과 공동기획 준비를 진행합니다. 서울시 기존 협력 업무는 중단 상태를 유지합니다.</p>
            </div>
            <div className="p-4">
              {stageZeroExitCriteria.map((criterion, index) => (
                <div key={criterion} className={`flex gap-3 py-3 ${index < stageZeroExitCriteria.length - 1 ? 'border-b border-[#45617b]' : ''}`}>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#67b7ff]/40 text-[10px] font-bold text-[#67b7ff]">{index + 1}</span>
                  <p className="text-[12px] leading-5 text-[#d2dfeb]">{criterion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
