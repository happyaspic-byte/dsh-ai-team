/**
 * dsh-ai-team — Client half (M2.5 workbench).
 *
 * A three-pane project workbench rendered inside the DSH `main` slot:
 *   left  = page nav + Project tree + Agents
 *   center= project header + 主对话 / 看板 / 态势 tabs + composer
 *   right = Task Thread panel (discussion, acceptance, done receipt)
 *
 * UI references: docs/04 §4–§7/§10, docs/appendix/D §2–§3, docs/07 §4–§6.
 * The client reads `/ai-team/api/bootstrap` and the SSE change stream; every
 * write goes through `POST /ai-team/api/projects/:id/commands`. Without the
 * endpoint it shows an honest error state with retry — no embedded demo data.
 * The registration contract (`sidebar.panellist` id `ai-team`, `main` key
 * `ai-team`) is unchanged.
 *
 * Colors come from `--dsw-alias-*` only; radii/font steps from host tokens.
 */
window.__ModuleLoader__.load({
	id: '@suifei/dsh-ai-team',
	factory(require) {
		const React = require('react');
		const h = React.createElement;
		const NS = 'agentTeam';
		const PKG = '@suifei/dsh-ai-team';

		const ko = {
			panel: '문연각',
			sessionBoard: '문연각 보드 열기',
			sessionProjectBoard: '{project} 보드 열기',
			back: '개요',
			inbox: '받은편지함',
			board: '전체 작업',
			projects: '프로젝트',
			main: '메인 대화',
			boardTab: '작업 보드',
			tabSituation: '현황',
			tabsAria: '프로젝트 보기',
			composer: '메시지를 입력하세요. @로 멤버를 멘션하거나 이미지와 파일을 붙여 넣거나 끌어다 놓을 수 있습니다.',
			attachAdd: '이미지 또는 파일 추가',
			attachRemove: '{name} 제거',
			attachUploading: '첨부 파일을 업로드하고 있습니다. 잠시 후 다시 보내세요.',
			attachFailed: '‘{name}’ 업로드 실패: {message}',
			attachDrop: '이미지나 파일을 여기에 놓으세요',
			attachTaskMode: '첨부 파일은 대화 메시지에만 포함됩니다. 작업 생성 시에는 전송되지 않습니다.',
			mentionList: '멤버 멘션',
			taskPlaceholder: '작업 제목을 입력하세요',
			taskDefinitionPlaceholder: '완료 기준(필수): 무엇으로 완료를 확인할지 적어 주세요',
			taskDefinitionAria: '완료 기준',
			qaChecklistPlaceholder: '품질 검수(QA)를 사용하면 점검 항목을 한 줄에 하나씩 입력하세요',
			qaChecklistAria: 'QA 점검 목록',
			taskDefinitionRequired: '작업을 만들기 전에 완료 기준을 입력하세요.',
			discuss: '대화',
			taskMode: '작업',
			send: '보내기',
			createTask: '작업 만들기',
			enterHint: 'Ctrl/⌘ + Enter로 보내기',
			discussEnterHint: 'Enter로 보내기 · Shift+Enter로 줄 바꿈',
			thread: '작업 기록',
			closeThread: '작업 기록 닫기',
			threadChat: '에이전트 세션',
			taskDetail: '작업 상세',
			resultDefinition: '완료 기준',
			qaProgress: 'QA {done}/{total}',
			updated: '업데이트됨',
			follow: '팔로우',
			unfollow: '팔로우 해제',
			convert: '작업으로 전환',
			you: '나',
			reply: '이 스레드에 답글 쓰기…',
			replyHint: '#{seq}에 답글을 보냅니다',
			replyHintNew: '새 스레드를 시작합니다',
			owner: '책임자',
			executor: '실행 담당',
			unassigned: '미배정',
			blocked: '차단됨',
			dependsOn: '선행 작업',
			replyCount: '답글 {n}개',
			stPending: '할 일',
			stInProgress: '진행 중',
			stPendingAcceptance: '검수 대기',
			stDone: '완료',
			stCancelled: '취소됨',
			agentRunning: '실행 중',
			agentIdle: '대기 중',
			agentDefaultModel: '기본 모델',
			agentFailure: 'LLM 호출 실패: {category} · {n}번째 시도',
			agentFailureShort: '실패',
			agentProvisioning: '메모리 준비 중',
			agentFailed: '실패',
			agentRetired: '팀을 떠남',
			groupCreated: '작업 {n}개 생성됨',
			groupBlocked: '{n}개 차단됨',
			groupMore: '{n}개 더 보기',
			groupLess: '{n}개 접기',
			fromDiscussion: '대화에서 전환한 작업',
			loading: '불러오는 중…',
			streamDown: '실시간 연결이 끊겼습니다. 재연결할 때까지 최신 변경 사항이 늦게 표시될 수 있습니다.',
			streamUp: '실시간 연결이 복구되었습니다.',
			loadFailedTitle: '작업 공간에 연결할 수 없습니다',
			loadFailedBody: '초기화 경로(/ai-team)에 연결할 수 없습니다. 플러그인이 활성화되어 있는지 확인하고 다시 시도하세요.',
			bootFailure503: '문연각을 초기화할 수 없습니다. 호스트 로그에서 시작 오류를 확인한 뒤 다시 시도하세요.',
			bootConnection503: '호스트 연결 서비스를 사용할 수 없습니다. 데스크톱 앱이면 desktop, 브라우저면 web 프로필의 설치 상태를 확인하고 해당 호스트를 다시 시작하세요.',
			bootUnknown503: '호스트 또는 문연각에 연결할 수 없습니다. DSH 작업 공간이나 설정이 열리는지 확인한 뒤 다시 시도하세요.',
			spike: 'AI 팀',
			spikeTitle: '문연각 AI 팀 작업 공간. 업무를 나누고 결과를 검수하며 결정과 작업 내역을 기록합니다.',
			navAria: '페이지 탐색',
			menu: '메뉴',
			menuAria: '프로젝트 및 멤버 메뉴 열기',
			projectsAria: '프로젝트',
			agentsAria: '에이전트',
			streamAria: '메인 대화',
			situationAria: '프로젝트 현황',
			threadAria: '작업 토론',
			composerAria: '메시지 작성',
			modeAria: '전송 모드',
			columnAria: '‘{title}’ 항목 {n}개',
			emptyStreamTitle: '팀에 맡길 일을 알려 주세요',
			emptyStreamBody: '예를 들어 “이번 테스트에서 실패한 세 항목을 수정해 줘”라고 입력하세요.',
			emptyStreamExample: '이번 테스트에서 실패한 세 항목을 수정해 줘',
			fillExample: '이 예시 사용',
			emptyBoardTitle: '아직 작업이 없습니다',
			emptyBoardBody: '대화에서 할 일을 설명하거나 메시지를 작업으로 전환하세요.',
			emptyBoardAction: '메인 대화로 돌아가기',
			inboxTitle: '받은편지함',
			inboxGoal: '결정이 필요하거나 실행에 실패한 항목이 여기에 표시됩니다',
			inboxEmptyTitle: '지금 처리할 항목이 없습니다',
			inboxEmptyBody: '멤버의 실행 실패, 결정 요청, 멘션이 여기에 표시됩니다.',
			inboxDecisionTitle: '결정 필요',
			inboxItemTitle: '받은 메시지',
			inboxCompletedTitle: '작업 완료: {title}',
			inboxOpenTask: '작업 열기',
			inboxOpenCard: '#{number} 열기',
			inboxOpenCardN: '{n}번 카드 열기',
			inboxRecoverMember: '{name} 복구',
			inboxStateRead: '읽음',
			inboxStateResolved: '처리됨',
			inboxStateDismissed: '닫음',
			inboxStateSuperseded: '새 항목으로 대체됨',
			inboxAck: '처리 확인',
			inboxAcked: '처리한 항목으로 표시했습니다.',
			decisionChoose: '선택하세요…',
			decisionAnswer: '결정 내용을 입력하세요',
			decisionRecommend: '추천',
			decisionAdopt: '채택',
			decisionAdoptAll: '모든 제안 채택',
			decisionAdoptHint: '제안을 채택한 뒤 필요에 따라 수정하세요',
			decisionReopen: '다시 결정',
			decisionReopenSuffix: '재검토',
			decisionReopened: '결정 내용을 다시 작성할 수 있습니다.',
			decisionSubmit: '결정 보내기',
			decisionSubmitted: '팀에 결정을 보냈습니다.',
			inboxEmptyAction: '작업 보드 열기',
			projectEmptyTitle: '아직 프로젝트가 없습니다',
			emptyColumn: '없음',
			expandDone: '전체 보기',
			collapseDone: '접기',
			threadEmptyTitle: '아직 메시지가 없습니다',
			threadEmptyBody: '작업 기록이 비어 있습니다. 아래에 답글을 쓰거나 에이전트 세션에서 전체 대화를 확인하세요.',
			acceptance: '검수',
			candidate: '후보',
			acceptEligible: '이 작업을 맡거나 실행한 적이 없어 검수할 수 있습니다.',
			acceptSteward: '검수 담당자가 지정되지 않아 사용자에게 검수를 요청했습니다.',
			irreversibleNote: '이 검수는 되돌릴 수 없습니다. 병합, 출시, 외부 전달 등이 해당합니다.',
			irreversibleCheck: '검수 후 되돌릴 수 없음을 확인했습니다',
			acceptCta: '검수하고 완료 처리',
			acceptIrreversibleCta: '검수 확정(되돌릴 수 없음)',
			requestChanges: '수정 요청',
			resultSummary: '결과',
			evidence: '증빙',
			noEvidence: '아직 증빙이 없습니다',
			noSummary: '실행자가 결과 요약을 제출하지 않았습니다',
			diff: '변경 내역',
			noDiff: '제공된 변경 내역이 없습니다',
			taskActions: '작업 메뉴',
			actCancel: '작업 취소',
			actReopen: '다시 열기',
			actReassign: '담당 변경…',
			cancelPrompt: '취소 사유(선택)',
			cancelDone: '#{n} 작업을 취소했습니다.',
			reopenPrompt: '다시 여는 이유(선택)',
			reopenDone: '#{n} 작업을 다시 열었습니다.',
			deleteConfirm: '아무도 맡은 적 없는 대기 작업만 삭제할 수 있습니다. 삭제 기록이 남습니다. 계속할까요?',
			deleteDone: '#{n} 작업을 삭제하고 기록을 남겼습니다.',
			reassignPrompt: '새 책임자의 이름을 입력하세요.',
			reassignDone: '#{n} 작업을 {name}에게 배정했습니다.',
			reassignNoTarget: '재배정할 수 있는 활성 멤버가 없습니다.',
			actDelete: '삭제',
			convertTitle: '작업으로 전환',
			titleLabel: '제목',
			convertNamePlaceholder: '할 일을 한 줄로 설명하세요',
			convertDod: '완료 기준',
			convertDodPlaceholder: '완료를 확인할 수 있는 결과나 증빙을 적어 주세요',
			convertContext: '#{n}의 메시지 {m}개를 포함합니다',
			convertCancel: '취소',
			convertSubmit: '작업 만들기',
			convertDone: '이 스레드에서 #{n} 작업을 만들었습니다.',
			convertNoSource: '이 스레드에 작업과 연결할 기록이 없습니다.',
			conflictTitle: '스레드에 새 메시지가 도착해 작성한 답글을 보관했습니다',
			conflictNew: '현재 스레드 #{head} · 새 메시지 {n}개',
			conflictContinue: '최신 메시지부터 계속',
			conflictContinued: '답글 기준을 #{head}로 갱신했습니다.',
			replySent: '#{seq} 스레드에 답글을 남겼습니다.',
			replyFailed: '답글 전송 실패: {message}',
			acceptNote: '작업 공간에서 스레드와 증빙을 검토했습니다.',
			acceptDone: '#{n} 작업의 검수를 마쳤습니다.',
			acceptFailed: '검수 실패: {message}',
			changesNeedNote: '먼저 답글 입력란에 수정 요청을 적어 주세요.',
			changesDone: '#{n} 작업의 수정을 요청했습니다.',
			changesFailed: '수정 요청 실패: {message}',
			followedTask: '#{n} 작업 팔로우를 기록했습니다.',
			unfollowedTask: '#{n} 작업의 팔로우를 해제했습니다. 완료, 차단 및 결정 사항은 보드에서 확인할 수 있습니다.',
			archivedNote: '보관된 프로젝트는 읽기 전용입니다. 현재 보관 해제를 지원하지 않습니다.',
			agentOpen: '{name}와 대화',
			moreActions: '더 보기',
			agentChat: '직접 대화',
			agentChatOpening: '대화 여는 중…',
			agentChatUnavailable: '이 호스트에서는 세션을 열 수 없습니다.',
			memberTasks: '담당 작업',
			memberNoTasks: '이 멤버가 맡은 작업이 없습니다',
			memberNoTasksBody: '프로젝트에서 작업을 만들거나 이 멤버에게 배정하면 여기에 표시됩니다.',
			taskOwner: '책임자',
			taskAssignee: '담당자',
			teamPulseTitle: '팀 활동',
			teamPulseWorking: '멤버들이 작업에 착수했습니다',
			teamPulseStarting: '멤버들이 작업을 나누고 있습니다…',
			teamPulseAgents: '실행 중: {names}',
			newProject: '새 프로젝트',
			addAgent: '멤버 추가',
			newProjectTitle: '새 프로젝트',
			blueprintMode: '업무 설계로 시작',
			blueprintPreset: '팀 프리셋 사용',
			blueprintTitle: '시범 운영',
			blueprintBusiness: '어떤 일을 하시나요?',
			blueprintGoal: '이번 달에 달성하려는 목표는 무엇인가요?',
			blueprintHumanWork: '잘하는 일 중 직접 계속하고 싶은 일은 무엇인가요?',
			blueprintHours: '일주일에 몇 시간을 쓸 수 있나요?',
			blueprintWork: '가장 먼저 맡기고 싶은 일은 무엇인가요?',
			blueprintKind: '업무 유형 선택',
			blueprintManual: '직접 처리할 때 1회 소요 시간(분)',
			blueprintFrequency: '주간 실행 횟수',
			blueprintAddOption: '소요 시간을 측정한 후보 추가',
			blueprintRemoveOption: '후보 제거',
			blueprintPreview: '설계안 미리 보기',
			blueprintEdit: '답변 수정',
			blueprintConfirm: '설계안 확정 및 프로젝트 생성',
			blueprintDocument: '설계안 및 역할별 지시문 보기',
			blueprintSample: '실제 예시 텍스트',
			blueprintSampleHint: '인증 정보와 개인정보를 지운 실제 예시 한 건을 입력하세요.',
			blueprintStart: '예시 확인 후 작업 배정',
			blueprintRunning: '시범 작업이 진행 중입니다. 초안, 증빙, 검토 결과는 작업 카드에서 확인하세요.',
			blueprintMeasured: '주당 예상 절약 시간 {minutes}분',
			blueprintHumanMinutes: '이번 실행에서 준비와 검토에 직접 쓴 시간(분)',
			blueprintMeasure: '초안 확인 및 시간 기록',
			blueprintExpand: '독립 QA 추가 확인',
			blueprintExpandHint: '초안이 요구 사항을 충족했고 시간을 절약했습니다. 전담 멤버에게 검토를 맡길 수 있습니다.',
			blueprintRerun: '같은 예시로 다시 실행',
			blueprintRerunHint: '같은 예시로 새 검수 절차를 시험하고 두 에이전트가 수행한 결과와 비교하세요.',
			blueprintImprove: '추가로 절약한 시간이 없습니다. 절차를 조정한 뒤 같은 예시로 다시 실행하세요.',
			blueprintReviewGap: '이번 실행은 사용자가 검토했습니다. 지정된 검토자가 마칠 수 있도록 절차를 조정한 뒤 다시 실행하세요.',
			blueprintAdjustment: '이번 실행에서 어떤 변경을 시험하나요?',
			blueprintComplete: '독립 QA가 작동하며 두 에이전트로 시험했을 때보다 사용자가 쓴 시간이 줄었습니다.',
			blueprintPaused: '프로젝트가 중지되었습니다. 작업을 배정하려면 다시 시작하세요.',
			blueprintDecision: '대기 중인 결정 보기',
			blueprintPmoHint: '예시, QA 결과와 측정값에 따라 시범 작업을 자동으로 진행합니다. 외부 작업은 사용자가 확인합니다.',
			blueprintLeadContact: '프로젝트 대화에서 팀장에게 연락할 수 있습니다.',
			blueprintProcessTitle: '시범 운영 현황',
			blueprintPhaseSample: '예시',
			blueprintPhaseWork: '실행',
			blueprintPhaseReview: '검토',
			blueprintPhaseMeasure: '측정',
			blueprintPhaseExpand: 'QA 재실행',
			blueprintSaveSample: '예시 및 기준 시간 저장',
			blueprintSaveAdjustment: '변경 사항 기록',
			blueprintSaveTime: '실제 소요 시간 기록',
			blueprintViewRecord: '시범 운영 기록 보기',
			blueprintSampleNeeded: '실제 예시와 직접 처리할 때의 기준 시간이 필요합니다',
			blueprintPrepared: '예시와 기준 시간을 기록했습니다. 작업을 배정할 수 있습니다.',
			blueprintWorkBy: '담당: {name}',
			blueprintReviewBy: '{name}의 점검 목록 검토를 기다리는 중',
			blueprintActorFailed: '{name}의 세션에 오류가 발생했습니다. 복구 후 이 단계를 계속합니다.',
			blueprintViewMember: '멤버 보기',
			blueprintDraftConfirmed: 'PMO가 검토 결과를 바탕으로 초안을 확인했습니다',
			blueprintTimeNeeded: '사용자가 직접 쓴 시간을 기다리는 중',
			blueprintTimeQueued: '실제 소요 시간을 기록했습니다. 절약 시간 계산을 기다리는 중입니다.',
			blueprintTimeRecorded: '사용자 소요 시간 {minutes}분을 기록했습니다',
			blueprintBaselineProof: '수작업 기준 {minutes}분',
			blueprintReviewProof: '점검 {done}/{total}개 통과',
			blueprintAutoAdvance: '기록된 증빙이 기준을 충족하면 PMO가 다음 단계로 진행합니다',
			blueprintHumanAdvance: '다음 단계에 대한 사용자 확인을 기다리는 중',
			projectName: '프로젝트 이름',
			projectGoal: '목표',
			workspace: '작업 디렉터리',
			workspaceUnset: '이 프로젝트의 작업 디렉터리가 없습니다',
			workspaceHint: '시작하기 전에 코드가 있는 디렉터리를 선택하세요. 프로젝트마다 별도의 디렉터리를 사용합니다.',
			workspaceChoose: '디렉터리 선택',
			workspaceChange: '디렉터리 변경',
			pmoOn: 'PMO 자동 운영 · 켜짐',
			pmoOff: 'PMO 자동 운영 · 꺼짐',
			pmoHint: 'PMO가 사용자 결정 요청에 답하고 다음 작업을 배정합니다. 기본값은 켜짐입니다.',
			routingHint: '멤버는 DSH 하위 에이전트로 실행됩니다. DSH의 하위 에이전트 패널에서 열면 기존 대화를 이어갈 수 있습니다. 여기서 보낸 메시지도 같은 세션에 기록되며 다음 턴에 답합니다.',
			runOn: '프로젝트 실행 · 켜짐',
			runOff: '프로젝트 실행 · 중지 중',
			runStateHint: '중지하면 진행 중인 하위 작업을 마친 후 새 작업 배정, 상태 확인, 상위 보고를 멈춥니다. 시작하면 빈 프로젝트나 중지된 프로젝트를 가동합니다.',
			runStarted: '프로젝트를 시작했습니다. 다음 주기에 PMO가 작동합니다.',
			runStopped: '프로젝트를 중지했습니다. 진행 중인 하위 작업을 마치면 배정을 멈춥니다.',
			handoffBtn: '인계 문서 만들기',
			handoffHint: '사용자 지시와 전체 작업 내역을 시간순으로 정리해 작업 디렉터리의 docs/에 저장합니다.',
			handoffDone: '인계 문서를 저장했습니다: {path}',
			cancelAllPending: '대기 작업 모두 취소({n}개)',
			cancelAllHint: '대기 중인 작업을 하나씩 취소한 뒤 결과를 요약합니다',
			cancelAllDone: '일괄 취소 결과: 성공 {done}개, 실패 {failed}개',
			working: '처리 중…',
			archiveProject: '프로젝트 보관',
			archiveHint: '프로젝트를 보관합니다. 작업 공간에서 숨겨지고 기록과 DSH 세션은 유지됩니다.',
			archiveConfirmTitle: '프로젝트 보관',
			archiveConfirmBody: '‘{name}’ 프로젝트를 보관하고 작업 공간에서 숨길까요? 기록과 멤버의 DSH 세션은 유지됩니다.',
			pmoEnabled: 'PMO 자동 운영을 켰습니다.',
			pmoDisabled: 'PMO 자동 운영을 껐습니다. 결정 요청은 받은편지함으로 이동합니다.',
			notifyTaskCreated: '새 작업을 만들었습니다',
			notifyTaskClaimed: '멤버가 작업을 맡았습니다',
			notifyTaskSubmitted: '검수할 작업이 제출되었습니다',
			notifyTaskAccepted: '작업이 검수를 통과했습니다',
			notifyTaskChanges: '작업이 수정 요청으로 반려되었습니다',
			notifyThread: '새 스레드 메시지',
			notifyInbox: '받은편지함에 새 항목이 있습니다',
			notifyWake: '에이전트가 깨어났습니다',
			notifyStream: '메인 대화의 새 메시지',
			streamUnseen: '새 메시지 {count}개',
			notifyClose: '알림 닫기',
			workspaceRequired: '먼저 프로젝트 작업 디렉터리를 설정하세요.',
			workspaceSaved: '프로젝트 작업 디렉터리를 저장했습니다.',
			workspaceDialogTitle: '프로젝트 작업 디렉터리 설정',
			workspaceDialogHint: '멤버는 이 디렉터리에서 작업합니다. 프로젝트별로 디렉터리를 지정하세요.',
			workspacePathPlaceholder: '예: D:/work/my-project',
			workspacePickUnavailable: '디렉터리 선택기를 사용할 수 없습니다. 작업 디렉터리 입력란에 전체 경로를 붙여 넣거나 입력하세요.',
			workspacePickFailed: '디렉터리 선택기를 열 수 없습니다. 다시 시도하거나 입력란에 전체 경로를 입력하세요.',
			workspaceBrowseTitle: '작업 디렉터리 탐색',
			workspaceBrowseHome: '홈',
			workspaceBrowseParent: '상위 디렉터리',
			workspaceBrowseChoose: '이 디렉터리 사용',
			workspaceBrowseEmpty: '하위 디렉터리가 없습니다.',
			workspaceBrowseTruncated: '호스트가 일부 디렉터리만 반환했습니다.',
			workspaceBrowseError: '디렉터리를 읽을 수 없습니다. {message}',
			workspaceNewFolder: '새 폴더',
			workspaceFolderName: '폴더 이름',
			workspaceCreateFolder: '만들고 사용',
			workspaceCancelFolder: '만들기 취소',
			workspaceCreateFolderError: '폴더를 만들 수 없습니다. {message}',
			workspaceSave: '디렉터리 저장',
			projectCreate: '프로젝트 만들기',
			projectCreated: '‘{name}’ 프로젝트를 만들었습니다.',
			projectSwitched: '프로젝트를 전환했습니다.',
			addAgentTitle: '멤버 추가',
			memberName: '이름',
			memberRole: '역할',
			memberPrompt: '첫 지시(선택)',
			memberPromptHint: '예: 1번 작업이 검수 대기 중입니다. 작업 목록을 읽고 독립적으로 검토해 주세요.',
			memberPreset: '실행 방식',
			presetStandard: '표준',
			presetPtc: 'PTC',
			presetMinimal: '최소',
			presetCordis: '창작',
			memberProvider: '모델 제공자',
			memberModel: '모델',
			memberReasoning: '추론 수준',
			memberReasoningDefault: '모델 기본값',
			memberReasoningNone: '이 모델에 등록된 추론 수준이 없습니다. DSH 제공자 설정의 reasoningEfforts에 값을 추가하면 선택할 수 있습니다.',
			memberReasoningError: '추론 수준을 불러오지 못했습니다: {message}',
			memberReasoningAsk: '{model}의 추론 수준 선택',
			memberProviderDefault: '시스템 기본값 사용',
			memberModelDefault: '시스템 기본값 사용',
			memberNoProviders: 'DSH에 등록된 모델이 없습니다',
			memberModelsLoading: 'DSH 모델 목록을 불러오는 중…',
			memberModelsError: 'DSH 모델 목록을 읽을 수 없습니다. 시스템 기본값은 사용할 수 있습니다.',
			memberNoModels: '이 제공자에 등록된 모델이 없습니다',
			memberOwner: '프로젝트 책임자로 지정',
			memberCreate: '만들고 활성화',
			memberCopy: '멤버 복제',
			memberCopyFrom: '‘{name}’의 역할, 성격, 실행 방식, 모델, 출력 제한, 스킬을 복제합니다. 메모, 세션, 작업은 원래 멤버에게 남습니다.',
			talentMarket: '인재 목록',
			talentCustom: '사용자 정의',
			talentSearch: '이름, 역할, 스킬 검색…',
			talentAll: '전체',
			talentHire: '영입',
			talentCreate: '새 인재',
			tcHint: '업무와 성격을 정하고 스킬을 추가한 뒤 재사용할 인재로 저장하세요.',
			tcName: '이름',
			tcRole: '역할',
			tcDuty: '담당 업무',
			tcCategory: '분류',
			tcTags: '태그',
			tcTagsHint: '쉼표로 구분',
			tcPersonality: '성격',
			tcPersonalityHint: '일하는 방식과 스타일',
			tcSkills: '스킬',
			tcEmpty: '등록된 스킬 없음(선택 사항)',
			tcAddExisting: '기존 스킬에서 선택',
			tcWriteOwn: '직접 작성',
			tcImport: '.md 가져오기',
			tcPick: '기존 스킬 선택…',
			tcAdd: '추가',
			tcRemove: '제거',
			tcImportSkill: '스킬 가져오기',
			tcImportSkillFiles: '.md / ZIP / .skill 가져오기',
			tcImportSkillType: '.md, ZIP 또는 .skill 파일을 선택하세요.',
			tcSkillName: '스킬 이름(영문 소문자, 숫자, 하이픈)',
			tcSkillBody: '스킬 본문(SKILL.md)',
			tcSkillDup: '같은 이름의 스킬이 이미 추가되어 있습니다',
			tcSave: '내 인재로 저장',
			tcSaving: '저장 중…',
			tcHostAdd: 'DSH 스킬 추가',
			tcHostPick: '설치된 스킬 선택',
			tcHostEmpty: '추가할 수 있는 설치된 스킬이 없습니다',
			tcHostUnavailable: 'DSH 스킬 목록을 사용할 수 없습니다. 호스트 스킬 서비스가 실행 중인지 확인한 뒤 다시 시도하세요.',
			tcHostFolder: '폴더 가져오기',
			tcHostArchive: 'ZIP / .skill 가져오기',
			tcHostUserRoot: '스킬 패키지는 DSH 사용자 스킬 디렉터리에 설치됩니다.',
			tcHostProjectRoot: '스킬 패키지는 멤버 작업 공간의 DSH 스킬 디렉터리에 설치됩니다.',
			tcHostNoRoot: '문연각에서 멤버 또는 프로젝트의 작업 디렉터리를 지정하세요.',
			tcHostFolderType: 'SKILL.md가 들어 있는 스킬 폴더를 선택하세요.',
			tcHostArchiveType: '.zip 또는 .skill 파일을 선택하세요.',
			tcHostPackLarge: '패키지가 업로드 용량 제한을 초과했습니다. 크기를 줄인 뒤 다시 시도하세요.',
			tcHostImporting: '스킬 패키지 설치 중…',
			tcHostImportFailed: '스킬 패키지 가져오기 실패({error})',
			tcHostConflict: '{name}은 이미 설치되었거나 가져오는 중입니다. 설치된 스킬에서 선택하세요.',
			tcHostUnseen: '선택한 디렉터리에서 {name}을 찾을 수 없습니다. 같은 이름의 스킬이 있는지 확인한 뒤 다시 시도하세요.',
			memberSaveAsTalent: '인재로 저장',
			tcFromMember: '‘{name}’의 현재 역할, 담당 업무, 성격, 스킬을 가져왔습니다. 저장 전 수정할 수 있습니다.',
			tcModelKept: '사용할 모델: {model}',
			tcMissing: '본문을 읽을 수 없어 제외한 스킬: {skills}',
			tcDraftFailed: '멤버 초안을 읽을 수 없습니다: {error}',
			teamManagement: '팀 관리',
			teamManageGoal: '현재 프로젝트의 멤버를 관리하거나 새 프로젝트에 사용할 팀 프리셋을 구성하세요.',
			teamActiveProject: '현재 프로젝트 멤버',
			teamPickProject: '멤버를 관리할 프로젝트 선택',
			teamNoActiveProject: '보관되지 않은 프로젝트를 선택하세요.',
			teamPresets: '팀 프리셋',
			teamPresetHint: '새 프로젝트를 만들 때 사용하는 팀 구성입니다. 기존 프로젝트는 유지됩니다.',
			teamNoPresets: '사용할 수 있는 팀 프리셋이 없습니다.',
			projectTeam: '팀',
			teamCompose: '새 팀 구성',
			teamComposeTitle: '팀 구성',
			teamComposeHint: '인재를 골라 팀을 구성하세요. 같은 인재를 여러 번 영입할 수 있습니다. 한 명을 새 프로젝트의 팀장으로 지정하세요.',
			teamName: '팀 이름',
			teamDesc: '설명',
			teamMembers: '멤버',
			teamPick: '인재 목록에서 선택',
			teamAdd: '추가',
			teamLead: '팀장',
			teamEmptyPick: '아직 선택한 멤버가 없습니다',
			teamSave: '팀 저장',
			teamBack: '뒤로',
			teamDelete: '이 팀 삭제',
			teamDeleteConfirm: '직접 만든 ‘{name}’ 팀 프리셋을 삭제할까요? 프리셋 파일이 삭제됩니다. 이미 만든 프로젝트와 멤버는 유지됩니다.',
			teamLoadFailed: '팀을 불러오지 못했습니다: {error}',
			talentEmpty: '조건에 맞는 인재가 없습니다.',
			talentLoading: '인재 목록을 불러오는 중…',
			talentLoadFailed: '인재 목록을 불러오지 못했습니다: {error}',
			talentSkills: '스킬: {skills}',
			talentUser: '사용자 정의',
			avatarTitle: '아바타',
			avatarGender: '성별',
			avatarAge: '연령',
			avatarRace: '종류',
			avatarArt: '그림체',
			avatarHint: '이름을 바탕으로 기기에서 생성합니다(hash-avatar). 이름을 바꾸면 같은 설정으로 새로운 얼굴이 생성됩니다.',
			avatar_southasian: '남아시아인',
			avatar_seasian: '동남아시아인',
			avatar_mideast: '중동인',
			avatar_latino: '라틴계',
			avatar_indigenous: '원주민',
			avatar_pacific: '태평양 도서 지역 주민',
			avatar_elf: '엘프',
			avatar_orc: '오크',
			avatar_goblin: '고블린',
			avatar_troll: '트롤',
			avatar_vampire: '뱀파이어',
			avatar_zombie: '좀비',
			avatar_mummy: '미라',
			avatar_oni: '오니',
			avatar_tengu: '텐구',
			avatar_demon: '악마',
			avatar_angel: '천사',
			avatar_fairy: '요정',
			avatar_mermaid: '인어',
			avatar_jinn: '지니',
			avatar_dragon: '용',
			avatar_kitsune: '구미호',
			avatar_qilin: '기린(상상 속 동물)',
			avatar_phoenix: '봉황',
			avatar_unicorn: '유니콘',
			avatar_nian: '니엔수',
			avatar_tanuki: '타누키',
			avatar_yeti: '예티',
			avatar_werewolf: '늑대인간',
			avatar_golem: '골렘',
			avatar_ghost: '유령',
			avatar_skeleton: '해골',
			avatar_slime: '슬라임',
			avatar_cat: '고양이',
			avatar_dog: '개',
			avatar_fox: '여우',
			avatar_wolf: '늑대',
			avatar_tiger: '호랑이',
			avatar_lion: '사자',
			avatar_leopard: '표범',
			avatar_panda: '판다',
			avatar_redpanda: '레서판다',
			avatar_bear: '곰',
			avatar_koala: '코알라',
			avatar_raccoon: '라쿤',
			avatar_rabbit: '토끼',
			avatar_mouse: '쥐',
			avatar_hamster: '햄스터',
			avatar_hedgehog: '고슴도치',
			avatar_capybara: '카피바라',
			avatar_monkey: '원숭이',
			avatar_ox: '소',
			avatar_horse: '말',
			avatar_zebra: '얼룩말',
			avatar_giraffe: '기린',
			avatar_deer: '사슴',
			avatar_goat: '염소',
			avatar_sheep: '양',
			avatar_pig: '돼지',
			avatar_elephant: '코끼리',
			avatar_snake: '뱀',
			avatar_frog: '개구리',
			avatar_octopus: '문어',
			avatar_owl: '올빼미',
			avatar_penguin: '펭귄',
			avatar_rooster: '수탉',
			avatar_chick: '병아리',
			avatar_duck: '오리',
			avatar_parrot: '앵무새',
			avatar_bee: '꿀벌',
			avatar_cyborg: '사이보그',
			avatar_android: '안드로이드',
			avatar_hologram: '홀로그램',
			avatar_robot: '로봇',
			avatar_ai: '인공지능',
			avatar_alien: '외계인',
			avatar_insectoid: '곤충형 생명체',
			avatar_mushroom: '버섯',
			avatar_pumpkin: '호박',
			avatar_snowman: '눈사람',
			avatar_cactus: '선인장',
			avatar_star: '별',
			avatar_any: '무작위',
			avatar_art_flat: '플랫',
			avatar_art_pixel: '픽셀',
			avatar_art_ink: '수묵화',
			avatar_art_comic: '만화',
			avatar_art_sketch: '스케치',
			avatar_art_neon: '네온',
			avatar_art_pop: '팝아트',
			avatar_art_mood: '분위기 표현',
			avatar_art_watercolor: '수채화',
			avatar_art_glitch: '글리치',
			avatar_group_human: '인간',
			avatar_group_fantasy: '판타지',
			avatar_group_animal: '동물',
			avatar_group_scifi: 'SF',
			avatar_group_other: '기타',
			avatar_male: '남성',
			avatar_female: '여성',
			avatar_neutral: '중성',
			avatar_baby: '아기',
			avatar_teen: '청소년',
			avatar_youth: '청년',
			avatar_middle: '중년',
			avatar_old: '노년',
			avatar_asian: '아시아인',
			avatar_white: '백인',
			avatar_black: '흑인',
			avatar_brown: '갈색 피부',
			avatar_auto: '자동',
			profileTabBasic: '프로필',
			profileTabModel: '모델',
			profileTabSkills: '스킬',
			profileTabCollab: '협업',
			profileNotes: '메모',
			profileNotesEmpty: '아직 메모가 없습니다.',
			profileSkillsEmpty: '아직 스킬이 없습니다. 아래에 이름을 입력해 추가하거나 스킬을 갖춘 인재를 영입하세요.',
			teamPickDetail: '인재 상세',
			teamPickDetailEmpty: '왼쪽에서 인재를 선택해 상세 정보를 확인하세요. ‘추가’를 누르면 오른쪽 팀에 합류합니다.',
			teamLeadMark: '팀장',
			projectTeamMembers: '팀 멤버 · {n}명',
			peopleModelBatch: '여러 멤버의 모델 설정',
			peopleModelTitle: '모델 설정',
			peopleModelHint: '선택한 멤버가 활동 중인 프로젝트에 이 모델을 적용합니다. 이후 개별 프로필에서 변경할 수 있습니다.',
			peopleModelPick: '{n}명에게 적용',
			peopleModelAll: '전체 선택',
			peopleModelNone: '선택 해제',
			peopleModelApply: '적용',
			peopleModelNeed: '먼저 모델을 선택하세요',
			peopleModelDone: '{people}명의 모델을 {model}로 변경했습니다. 성공 {done}건, 실패 {failed}건입니다.',
			talentOfficial: '온라인',
			catalogNone: '온라인 목록을 동기화하지 않았습니다. 내장 목록을 사용 중입니다.',
			catalogAt: '온라인 목록 v{version} · 동기화 시각 {time}',
			catalogSync: '온라인 목록 동기화',
			catalogSyncing: '동기화 중…',
			catalogSyncHint: '공식 온라인 목록(npmmirror / jsDelivr)에서 최신 인재와 팀을 받아 파일별로 검증합니다. 동기화에 실패하면 기존 목록을 유지합니다. 직접 만들거나 편집한 인재는 보존됩니다.',
			catalogUpdated: 'v{version}으로 동기화했습니다(파일 {files}개).',
			catalogLatest: '최신 버전입니다(v{version}).',
			catalogFailed: '동기화 실패: {error}',
			catalogClear: '내장 목록 사용',
			catalogClearConfirm: '기기에 받은 온라인 목록을 삭제하고 내장 목록으로 돌아갈까요? 직접 만들거나 편집한 인재는 유지됩니다.',
			talentFork: '편집 가능한 사본 만들기',
			talentForkHint: '같은 ID로 내 사본을 만들어 스킬을 설치하거나 개선할 수 있습니다. 이 인재를 영입한 멤버는 다음 활성화 때 사본을 사용합니다.',
			talentForked: '편집됨',
			talentRestore: '내장 인재 복원',
			talentRestoreConfirm: '‘{name}’의 편집본을 삭제하고 내장 인재를 복원할까요? 편집본에 설치하거나 개선한 스킬이 삭제됩니다.',
			skillEvolve: '스킬 개선',
			skillEvolveHint: '이 멤버에게 SkillOpt로 스킬 개선을 맡깁니다. 취약한 부분을 진단하고 고쳐 쓴 뒤 검토자가 블라인드 평가를 합니다. 개선된 경우에만 반영합니다.',
			skillEvolveSent: '{name}에게 ‘{skill}’ 스킬 개선을 요청했습니다.',
			skillEvolveForked: '내장 인재 ‘{talent}’의 편집본을 만들고 {name}에게 ‘{skill}’ 스킬 개선을 요청했습니다.',
			skillEvolveFailed: '스킬 개선을 시작할 수 없습니다: {error}',
			talentHint: '인재를 선택하면 양식이 채워집니다. 이름이나 모델을 조정한 뒤 영입하세요. 사용자 인재는 ~/.dsh/ai-team/catalog/user/talents/에 저장됩니다.',
			memberHireFrom: '인재 목록에서 선택한 ‘{name}’ v{version}의 역할, 업무, 성격, 스킬을 불러왔습니다. 생성 전 수정할 수 있습니다.',
			dutyLead: '팀장',
			dutyQa: '품질 검수',
			dutyExecutor: '실행 담당',
			memberAdding: '만드는 중…',
			memberAdded: '멤버를 만들고 활성화했습니다.',
			cancel: '취소',
			dialogConfirm: '확인',
			reseatSession: '세션 초기화',
			reseatConfirm: '기존 세션을 닫고 현재 프로젝트 디렉터리에서 새 세션을 만들까요? 세션의 작업 경로는 생성 시 정해집니다.',
			reseatDone: '현재 프로젝트 디렉터리에 세션을 다시 만들었습니다.',
			decisionNotePlaceholder: '추가 메모(선택 사항, 스레드에 기록됨)',
			decisionFollowUp: '프로젝트 진행 상황 보기',
			followUpMissing: '이 결정 이후 메인 대화에 새 메시지가 없습니다.',
			riskTitle: '위험 목록',
			riskBlocked: '차단됨',
			riskStaleHours: '{n}시간째 대기',
			riskCounts: '차단 {blocked}개 · 실패 {failures}개 · 장기 대기 {stale}개',
			permissionBadge: '전체 권한',
			permissionNote: '멤버는 프로젝트 디렉터리에서 작업을 시작합니다. 이 프로필에는 전체 접근 권한이 적용되므로 신뢰할 수 있는 디렉터리를 선택하세요.',
			obTitle: '세 단계로 시작하기',
			obStep1: '① 프로젝트 작업 디렉터리 설정',
			obStep1Done: '① 작업 디렉터리 준비 완료',
			obStep2: '② 오른쪽 멤버 목록에서 이름과 역할 확인 또는 변경',
			obStep3: '③ 첫 메시지 보내기',
			obExample: '이번 테스트에서 실패한 세 항목을 수정해 줘',
			obFill: '예시 사용',
			teamQuiet: '지금 처리할 일이 없습니다. 팀은 정상 상태입니다.',
			teamBusy: '팀이 작업 {n}개를 진행 중입니다.',
			teamNeedsYou: '결정하거나 진행을 승인할 항목이 {n}개 있습니다.',
			failureAuth: 'API 키가 유효하지 않거나 권한이 없습니다',
			failureBilling: '잔액 또는 할당량이 부족합니다',
			failureRateLimit: '요청이 너무 많아 속도 제한에 걸렸습니다',
			failureNetwork: '네트워크 연결에 실패했습니다',
			failureServer: '모델 서버 오류',
			failureModelUnavailable: '요청한 모델을 찾을 수 없거나 사용할 수 없습니다',
			failureContextOverflow: '입력 길이가 모델의 컨텍스트 한도를 넘었습니다',
			failurePolicy: '안전 정책에 따라 요청이 거절되었습니다',
			failureUnknown: '원인을 알 수 없는 오류',
			failureSession: '세션을 재개할 수 없어 자동 재생성을 중단했습니다. 직접 다시 만드세요.',
			shortcutTitle: '키보드 단축키',
			shortcutInbox: '받은편지함',
			shortcutBoard: '작업 보드',
			shortcutPeople: '멤버',
			shortcutHome: '대화',
			shortcutComposer: '메시지 입력란으로 이동',
			shortcutClose: '스레드 또는 열린 창 닫기',
			close: '닫기',
			memberProfileTitle: '멤버 프로필',
			memberProfileTitleName: '멤버 프로필 · {name}',
			memberProfileMeta: '{status} · 프로필 v{version} · 요약 v{distill}',
			memberPersonality: '성격 및 업무 스타일',
			memberSkills: '스킬',
			memberNotes: '최근 메모',
			memberMaxTokens: '최대 토큰 수',
			qaRequired: 'QA 검수 필수',
			qaChecklist: 'QA 점검 목록',
			notePlaceholder: '메모 추가…',
			skillPlaceholder: '스킬 이름 입력(예: nuwa-skill)',
			messagePlaceholder: '이 멤버에게 메시지 쓰기…',
			sendMessage: '메시지 보내기',
			messageSent: '메시지를 보내고 멤버를 깨웠습니다.',
			addNote: '메모 추가',
			addSkill: '스킬 추가',
			retry: '다시 시도',
			retried: '다시 시도해 멤버를 활성화했습니다.',
			save: '저장',
			saving: '저장 중…',
			redistill: '프로필 다시 요약',
			leaveTeam: '팀에서 나가기',
			leaveConfirm: '멤버를 인재 풀로 옮길까요? 끝나지 않은 작업은 인계 목록에 표시됩니다.',
			leftTeam: '멤버를 인재 풀로 옮겼습니다. 미완료 작업 {n}개가 인계를 기다립니다.',
			leftTeamHanded: '멤버를 인재 풀로 옮기고 미완료 작업 {n}개를 후임자에게 인계했습니다.',
			successor: '남은 작업을 인계할 멤버',
			noSuccessor: '나중에 지정(보드에 남김)',
			recruited: '인재 풀에서 영입했습니다.',
			talentPoolCount: '인재 풀 {n}명',
			talentPool: '인재 풀',
			recruit: '영입',
			profileSaved: '프로필을 저장했습니다. 다음 활성화부터 적용됩니다.',
			profileDistilled: '프로필을 다시 요약하고 새 버전으로 기록했습니다.',
			discussSent: '프로젝트 책임자에게 보냈습니다.',
			taskSent: '작업을 만들었습니다.',
			sendFailed: '전송 실패: {message}',
			duplicateTask: '같은 작업(#{number})이 있어 기존 카드를 열었습니다.',
			qaNeedsChecklist: 'QA 작업에는 점검 항목이 적어도 하나 필요합니다.',
			pendingHuman: '사용자 확인 필요',
			inboxUnread: '받은편지함 · 읽지 않음 {n}개',
			dismiss: '닫기',
			crashTitle: '작업 화면을 표시할 수 없습니다',
			noProject: '선택한 프로젝트가 없습니다',
			navHome: '대화',
			agentsScope: '프로젝트 멤버',
			people: '멤버',
			peopleTitle: '멤버',
			peopleEmpty: '아직 멤버가 없습니다. 프로젝트에서 추가하세요.',
			peopleGoal: '여러 프로젝트의 멤버를 사람별로 묶어 작업량과 사용 모델을 확인하고 해당 프로젝트로 이동할 수 있습니다.',
			peopleProjects: '프로젝트 {n}개',
			refresh: '새로고침',
			peopleActiveTasks: '진행 중인 작업 {n}개',
			peopleFailure: '최근 실패 {n}건',
			peopleOpenProject: '프로젝트 열기',
			peopleLoadFailed: '멤버를 불러오지 못했습니다: {message}',
			irreversibleBadge: '되돌릴 수 없음',
			pendingTitle: '검수 대기(전체 프로젝트)',
			eventHistoryTitle: '작업 이력',
			eventHistoryEmpty: '이 작업에 연결된 이벤트가 없습니다.',
			aliasTitle: '동일 인물로 연결',
			aliasSourcePlaceholder: '다른 이름',
			aliasTargetPlaceholder: '합칠 대상 멤버',
			aliasBind: '연결',
			aliasHint: '연결한 이름은 멤버 목록에서 한 사람으로 표시됩니다.',
			aliasRequired: '먼저 합치려는 이름을 입력하세요.',
			aliasSaved: '‘{name}’을 ‘{person}’에 합쳤습니다.',
			teamBusyN: '진행 중 {n}개',
			pendingAcceptanceN: '검수 대기 {n}개',
			archivedCount: '보관됨 {n}개',
			personModelBtn: '모델 설정',
			modelCatalogEmpty: '등록된 모델이 없습니다. 먼저 DSH 설정에서 LLM 엔드포인트를 구성하세요.',
			q1Title: '사용자 확인 필요',
			q2Title: '팀이 진행 중',
			q3Title: '대기 및 차단',
			q4Title: '최근 완료',
			q1Def: '지금 사용자가 직접 처리해야 하는 일',
			q2Def: '팀이 현재 진행하는 일',
			q3Def: '진행이 멈춘 일과 기다리는 대상',
			q4Def: '최근에 마친 일',
			q1Empty: '사용자가 처리할 일이 없습니다',
			q2Empty: '팀이 대기 중입니다',
			q3Empty: '진행이 막힌 일이 없습니다',
			q4Empty: '아직 완료한 작업이 없습니다',
			viewAll: '전체 보기',
			quadrantMeta: '호스트 집계 · 실시간 이벤트 연결됨({time})',
			overviewAccepted: '최근 7일 검수 통과',
			overviewFirstPass: '첫 검수 통과율',
			overviewCycle: '작업 인수부터 검수까지의 중앙값',
			overviewAttention: '확인 필요',
			overviewSample: '최근 7일 검수 기록 {n}건',
			overviewMinutes: '{minutes}분',
			overviewDelivery: '결과물 제출 현황',
			overviewAsOf: '통계 기준 시각 {time}',
			overviewCollaboration: 'AI 협업',
			overviewDelivered: '제출 {n}건',
			overviewReviewed: '검토 {n}건',
			overviewActive: '배정 {n}건',
			overviewDaily: '최근 7일간 검수를 통과한 결과물',
			overviewDailyValue: '{date} 이전 24시간 동안 {n}건 검수 통과',
			overviewSkills: '설정된 스킬 {skills}개',
			overviewEvidence: '최근 검수 증빙',
			overviewEvidenceCount: '증빙 {n}건',
			overviewEmptyEvidence: '작업이 검수를 통과하면 제출한 증빙이 여기에 표시됩니다.',
			overviewAttentionTitle: '처리할 항목',
			q4Total: '최근 {n}개 / 전체 {m}개',
			catReview: '검수 대기',
			catIrreversible: '되돌릴 수 없음',
			catDecision: '결정',
			catOwnerBlocked: '책임자 조치 필요',
			catInProgress: '진행 중',
			catHandoff: '인계 대기',
			catBlocked: '차단됨',
			catStalled: '정체',
			catDone: '완료',
			waitOn: '{ref} 대기 중',
			waitDependency: '선행 작업 미완료',
			quadrantMissing: '현재 데이터에서 이 항목에 연결된 작업을 찾을 수 없습니다.',
			filterLabel: '필터: {name}',
			filterClear: '필터 해제',
			filterInboxExtra: '보드에 없는 받은편지함 결정 요청 {n}개',
			filterInboxTitle: '사용자 확인이 필요한 항목 {n}개',
			filterInboxBody: '받은편지함에 도착한 결정 요청입니다. 받은편지함을 열어 처리하세요.',
			filterInboxAction: '받은편지함 열기',
			filteredEmptyTitle: '이 필터에 해당하는 작업이 없습니다',
			filteredEmptyBody: '전체 작업을 보려면 필터를 해제하세요.',
			itemCount: '항목 {n}개',
			doneTitle: '완료 정보',
			doneAt: '완료 시각 {time}',
			acceptedBy: '검수자 {name}',
			evidenceCount: '증빙 {n}건',
			doneNoInfo: '기록된 완료 정보가 없습니다',
		};
		const STATUS = {
			pending: { label: 'stPending', tone: 'idle' },
			in_progress: { label: 'stInProgress', tone: 'business' },
			pending_acceptance: { label: 'stPendingAcceptance', tone: 'warn' },
			done: { label: 'stDone', tone: 'success' },
			cancelled: { label: 'stCancelled', tone: 'muted' },
		};
		const AGENT_STATUS = {
			running: 'agentRunning',
			idle: 'agentIdle',
			provisioning: 'agentProvisioning',
			failed: 'agentFailed',
			retired: 'agentRetired',
		};
		const QUADRANTS = [
			{ key: 'q1', name: 'q1Title', def: 'q1Def', empty: 'q1Empty', tone: 'warn', icon: 'alert' },
			{ key: 'q2', name: 'q2Title', def: 'q2Def', empty: 'q2Empty', tone: 'business', icon: 'dot' },
			{ key: 'q3', name: 'q3Title', def: 'q3Def', empty: 'q3Empty', tone: 'warn', icon: 'block' },
			{ key: 'q4', name: 'q4Title', def: 'q4Def', empty: 'q4Empty', tone: 'success', icon: 'check' },
		];
		const CATEGORY_LABEL = {
			review: 'catReview',
			irreversible: 'catIrreversible',
			decision: 'catDecision',
			owner_blocked: 'catOwnerBlocked',
			in_progress: 'catInProgress',
			handoff: 'catHandoff',
			blocked: 'catBlocked',
			stalled: 'catStalled',
			done: 'catDone',
		};
		const TABS = ['main', 'board', 'situation'];
		const cx = (...parts) => parts.filter(Boolean).join(' ');
		// R-04 失败人话化：账本事件语言（member/llm-failed 的 category）转译为
		// 用户语言 + 固定建议动作句式（谁/卡在哪/原因/你可以做什么）。
		const failKey = (category) => 'failure' + String(category ?? 'unknown')
			.split('_')
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
			.join('');
		const failureHuman = (t, category) => t(failKey(category ?? 'unknown'));
		// R-18 事件历史的 actor 后缀。
		const actorSuffix = (actor) => actor?.kind === 'human' ? ' · 사용자'
			: actor?.kind === 'agent' ? ' · ' + (actor.memberId ?? '에이전트')
			: actor?.kind === 'system' ? ' · 시스템'
			: '';
		/** 收件箱条目状态的显示文字（账本里是 read / resolved / dismissed / superseded）；未知状态原样显示。 */
		const INBOX_STATE_KEYS = { read: 'inboxStateRead', resolved: 'inboxStateResolved', done: 'inboxStateResolved', dismissed: 'inboxStateDismissed', superseded: 'inboxStateSuperseded' };
		const inboxStateLabel = (t, state) => (INBOX_STATE_KEYS[state] ? t(INBOX_STATE_KEYS[state]) : state);
		const tf = (t, key, vars) => String(t(key)).replace(/\{(\w+)\}/g, (match, name) => (
			vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
		));
		const taskNo = (task) => (task && task.number !== undefined && task.number !== null ? task.number : task?.id ?? '');
		const fmtTime = (at) => {
			if (!at) return '';
			const d = new Date(at);
			if (Number.isNaN(d.getTime())) return '';
			try { return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
		};
		const fmtDateTime = (at) => {
			if (!at) return '';
			const d = new Date(at);
			if (Number.isNaN(d.getTime())) return '';
			try { return d.toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
		};
		const iso = (at) => {
			if (!at) return undefined;
			const d = new Date(at);
			return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
		};
		const firstSentence = (text) => {
			const value = String(text ?? '').trim();
			const hit = value.match(/^[^。！？!?\n]+/);
			return (hit ? hit[0] : value).trim();
		};
		const statusMeta = (status) => STATUS[status] ?? STATUS.pending;
		const agentFor = (data, name) => (data?.agents ?? []).find((agent) => agent.name === name) ?? null;
		const threadFor = (data, taskId) => {
			if (!data || !taskId) return null;
			if (data.threads && data.threads[taskId]) return data.threads[taskId];
			if (data.thread && data.thread.taskId === taskId) return data.thread;
			return null;
		};
		const isBlocked = (task) => task.blocked === true;
		const dependencyRefs = (task, tasks) => (task?.blockedBy ?? []).map((id) => {
			const dep = (tasks ?? []).find((item) => item.id === id);
			return '#' + taskNo(dep ?? { id });
		});
		const normalizePayload = (payload) => {
			if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
			return {
				...payload,
				projects: Array.isArray(payload.projects) ? payload.projects : [],
				agents: Array.isArray(payload.agents) ? payload.agents : [],
				stream: Array.isArray(payload.stream) ? payload.stream : [],
				tasks: Array.isArray(payload.tasks) ? payload.tasks : [],
				inbox: Array.isArray(payload.inbox) ? payload.inbox : [],
			};
		};

		function isInformationalInboxItem(item) {
			return item?.ref?.category === 'thread_mention'
				&& !(Array.isArray(item.ref?.questions) && item.ref.questions.length > 0);
		}

		/** The host computes quadrants; the client only renders them (single read model). */
		function deriveQuadrants(data) {
			return data?.quadrants ?? null;
		}

		/** Only the four board columns; `blocked` stays a badge, never a column. */
		function matchesFilter(task, filter, humanId) {
			if (Object.hasOwn(STATUS, filter)) return task.status === filter;
			if (filter === 'q1') {
				return task.status === 'pending_acceptance'
					|| (task.ownerId === humanId && task.status === 'pending' && isBlocked(task));
			}
			if (filter === 'q2') return task.status === 'in_progress';
			if (filter === 'q3') return task.status === 'pending' && isBlocked(task);
			if (filter === 'q4') return task.status === 'done';
			return true;
		}

		const CSS = `
			.at-session-board {
				position: relative; flex: 0 0 auto; display: inline-grid; place-items: center;
				inline-size: 28px; block-size: 28px; padding: 0; border: 0;
				border-radius: var(--dsw-radius-sm, 6px); background: transparent;
				color: var(--dsw-alias-label-secondary); cursor: pointer;
			}
			.at-session-board:hover, .at-session-board:focus-visible {
				color: var(--dsw-alias-state-business-primary);
				background: var(--dsw-alias-interactive-bg-hover);
			}
			.at-session-board:focus-visible {
				outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px;
			}
			.at-session-board svg { animation: at-session-board-in .18s ease-out; transition: transform .15s ease-out; }
			.at-session-board:hover svg, .at-session-board:focus-visible svg { transform: translateY(-1px); }
			.at-session-board[data-running]::after {
				content: ''; position: absolute; inset-block-start: 3px; inset-inline-end: 3px;
				inline-size: 5px; block-size: 5px; border-radius: 50%; pointer-events: none;
				background: var(--dsw-alias-state-business-primary); animation: at-session-board-pulse 1.8s ease-out infinite;
			}
			@keyframes at-session-board-in { from { opacity: 0; transform: translateY(2px); } }
			@keyframes at-session-board-pulse {
				0% { box-shadow: 0 0 0 0 var(--dsw-alias-state-business-primary); }
				65%, 100% { box-shadow: 0 0 0 4px transparent; }
			}
			.at-root { height: 100%; min-height: 0; display: flex; flex-direction: column; position: relative; overflow: hidden; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); font-family: var(--dsw-font-family); font-size: 13px; line-height: 21px; container-type: inline-size; container-name: at-wb; }
			.at-root *, .at-root *::before, .at-root *::after { box-sizing: border-box; }
			.at-toaststack { position: fixed; right: 18px; bottom: 18px; z-index: 60; display: flex; flex-direction: column; align-items: flex-end; gap: 7px; max-width: min(360px, calc(100vw - 36px)); pointer-events: none; }
			.at-toast { pointer-events: auto; display: flex; align-items: center; gap: 8px; max-width: 100%; padding: 7px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-panel, 0 8px 24px var(--dsw-alias-bg-mask-2)); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; }
			.at-toasticon { display: inline-flex; color: var(--dsw-alias-state-business-primary); flex: 0 0 auto; }
			.at-toasttext { min-width: 0; overflow-wrap: anywhere; }
			.at-toastclose { border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 14px; line-height: 16px; cursor: pointer; padding: 0 2px; }
			.at-root :focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
			.at-top { position: relative; contain: layout; z-index: 20; height: 40px; flex: 0 0 auto; display: flex; align-items: center; gap: 8px; min-width: 0; padding: 0 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
			.at-brand { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 500; white-space: nowrap; }
			.at-spike { display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-xs); color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 16px; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; }
			.at-pending { margin-left: auto; height: 24px; padding: 0 8px; border: 1px solid var(--dsw-alias-state-warning-primary); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-state-warning-primary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; white-space: nowrap; }
			.at-topproject { margin-left: auto; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-mobile { display: none; min-width: 0; }
			.at-mobilesummary { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; list-style: none; }
			.at-mobilesummary::-webkit-details-marker { display: none; }
			.at-mobilepop { position: fixed; top: calc(100% + 6px); inset-inline-start: 8px; width: min(320px, calc(100% - 16px)); max-height: 70vh; overflow-y: auto; overflow-x: hidden; padding: 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-panel, 0 8px 24px var(--dsw-alias-bg-mask-2)); }
			.at-mobile:not([open]) > .at-mobilepop { display: none; }
			.at-grid { flex: 1; min-height: 0; min-width: 0; position: relative; display: grid; grid-template-columns: 248px minmax(0, 1fr); }
			.at-left { min-width: 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 8px 8px 12px; border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }
			.at-center { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); container-type: inline-size; container-name: at-center; }
			/* 右栏是覆盖层（fixed 语义的 absolute 覆盖，不占网格列）：任何宽度下
			   开/关线程面板都不挤压中栏、不触发整栏重排（规格 #6）。 */
			.at-right { position: absolute; top: 0; right: 0; bottom: 0; z-index: 10; min-width: 0; min-height: 0; width: min(420px, 100%); display: flex; flex-direction: column; border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-panel, 0 8px 24px var(--dsw-alias-bg-mask-2)); }
			.at-nav { display: flex; flex-direction: column; gap: 1px; }
			.at-navrow { width: 100%; min-height: 32px; display: flex; align-items: center; gap: 8px; padding: 0 8px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; text-align: left; cursor: pointer; }
			.at-navrow:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-navrow.at-on { background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); }
			.at-count { margin-left: auto; color: var(--dsw-alias-label-caption); font-size: 11px; font-variant-numeric: tabular-nums; }
			.at-h { display: flex; align-items: center; gap: 6px; min-height: 28px; padding: 12px 6px 4px; color: var(--dsw-alias-label-caption); font-size: 11px; font-weight: 500; letter-spacing: .04em; text-transform: uppercase; }
			.at-h > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-mini { margin-left: auto; width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
			.at-mini:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-tree { display: flex; flex-direction: column; gap: 1px; }
			.at-prow { min-height: 32px; display: flex; align-items: center; gap: 6px; padding: 0 10px; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: pointer; }
			.at-prow:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-prow.at-on { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); box-shadow: inset 2px 0 0 var(--dsw-alias-state-business-primary); }
			.at-hash { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); }
			.at-prowtitle { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-archived { margin-top: 4px; }
			.at-archived > summary { min-height: 28px; display: flex; align-items: center; padding: 0 8px; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-caption); font-size: 11px; cursor: pointer; list-style: none; }
			.at-archived > summary::-webkit-details-marker { display: none; }
			.at-archived > summary:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }
			.at-agent { min-height: 44px; display: flex; align-items: center; gap: 8px; padding: 4px 6px; border-radius: var(--dsw-radius-sm); }
			.at-agent:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-agent-session { align-items: stretch; gap: 0; padding: 0; }
			.at-agentmain { display: flex; flex: 1; min-width: 0; align-items: center; gap: 8px; padding: 4px 6px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
			.at-agentmain .at-agentname { cursor: inherit; text-decoration: none; }
			.at-dot { flex: 0 0 auto; width: 6px; height: 6px; border-radius: 999px; background: var(--dsw-alias-state-idle-primary); }
			.at-dot-running { background: var(--dsw-alias-state-business-primary); }
			.at-dot-provisioning { background: transparent; border: 1.5px solid var(--dsw-alias-state-idle-primary); }
			.at-dot-failed { background: var(--dsw-alias-state-error-primary); }
			.at-dot-retired { background: var(--dsw-alias-label-caption); opacity: .5; }
			.at-agentmeta { min-width: 0; flex: 1; display: flex; flex-direction: column; }
			.at-agentname { align-self: flex-start; max-width: 100%; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 18px; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-agentname:hover { text-decoration: underline; }
			.at-agentrole { min-width: 0; color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-inboxitem { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 11px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); }
			.at-inboxitem.at-inboxdone { opacity: 0.62; }
			.at-inboxitem.at-inboxstale { border-left: 2px solid var(--dsw-alias-state-warn-primary); }
			.at-inboxitem.at-inboxstale2 { border-left: 3px solid var(--dsw-alias-state-error-primary); }
			.at-inboxbody { min-width: 0; flex: 1; }
			.at-inboxquestions { margin: 6px 0 2px; padding-left: 20px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 19px; }
			.at-inboxquestions li { margin: 3px 0; }
			.at-inboxquestion { display: block; color: var(--dsw-alias-label-primary); }
			.at-inboxoptions { display: block; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-inboxrecommend { display: block; color: var(--dsw-alias-state-business-primary); font-size: 11px; }
			.at-decision { display: flex; flex-direction: column; gap: 8px; margin: 6px 0 4px; }
			.at-decisionhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
			.at-decisionhint { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-decisionrecommend { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 3px; color: var(--dsw-alias-state-business-primary); font-size: 11px; }
			.at-adopt { flex: 0 0 auto; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-state-business-primary); font: inherit; font-size: 11px; cursor: pointer; text-decoration: underline; }
			.at-decisionselect, .at-decisioninput { width: 100%; margin-top: 4px; padding: 4px 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; }
			.at-decision .at-btn { align-self: flex-start; }
			.at-inboxtitle { color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
			.at-inboxmeta { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-inboxstate { color: var(--dsw-alias-label-caption); font-size: 10.5px; }
			.at-inboxactions { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
			.at-qacheck { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-tertiary); font-size: 11px; white-space: nowrap; }
			.at-qacheck input { accent-color: var(--dsw-alias-state-business-primary); }
			.at-taskfields { display: flex; flex-direction: column; gap: 6px; padding: 0 10px 8px; }
			.at-taskdef, .at-taskqa { width: 100%; box-sizing: border-box; resize: vertical; min-height: 42px; padding: 7px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; }
			.at-taskdef::placeholder, .at-taskqa::placeholder { color: var(--dsw-alias-label-caption); }
			.at-qabadge { display: inline-flex; align-items: center; margin-left: 5px; padding: 0 5px; border: 1px solid var(--dsw-alias-state-business-primary); border-radius: 999px; color: var(--dsw-alias-state-business-primary); font-size: 9px; line-height: 15px; vertical-align: 1px; }
			.at-talented { opacity: 0.82; }
			.at-btn-small { min-height: 24px; padding: 0 8px; font-size: 11px; }
			.at-agentconfig { min-width: 0; display: flex; gap: 4px; align-items: center; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-agentfail { flex: none; color: var(--dsw-alias-state-warn-primary); }
			.at-agentmore { flex: 0 0 auto; width: 34px; padding: 0 6px 0 0; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 13px; cursor: pointer; }
			.at-agentmore:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-teampulse { width: 100%; max-width: 760px; margin: 4px auto 10px; padding: 10px 12px; border: 1px solid var(--dsw-alias-state-business-primary); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-module-platform); }
			.at-teampulsehead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
			.at-teampulsetitle { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
			.at-teampulsecount { font-size: 11px; color: var(--dsw-alias-state-business-primary); }
			.at-teampulselist { display: flex; flex-direction: column; gap: 4px; }
			.at-teampulsetask { display: flex; align-items: center; gap: 7px; width: 100%; padding: 4px 6px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
			.at-teampulsetask:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-teampulseno { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; font-variant-numeric: tabular-nums; }
			.at-teampulsetasktitle { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
			.at-teampulseowner { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-teampulsehint { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-teampulseagents { margin-top: 6px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-memberview { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 18px; }
			.at-agentbubbles { display: flex; flex-direction: column; gap: 6px; max-width: 620px; margin: 10px 0 4px 40px; }
			.at-agentbubble { display: flex; align-items: center; gap: 8px; width: fit-content; max-width: 100%; padding: 7px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px 12px 12px 3px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
			.at-agentbubble:hover { border-color: var(--dsw-alias-state-business-primary); }
			.at-agentbubbleno { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-agentbubbletext { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
			.at-memberviewhead { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-memberviewid { display: flex; flex-direction: column; min-width: 0; flex: 1 1 180px; }
			.at-memberviewid strong { font-size: 15px; line-height: 22px; }
			.at-memberviewid span { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-memberviewactions { display: flex; gap: 6px; flex-wrap: wrap; }
			.at-memberviewbody { max-width: 760px; margin: 0 auto; padding-top: 14px; }
			.at-memberviewsub { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; margin-bottom: 8px; }
			.at-membertasklist { display: flex; flex-direction: column; gap: 6px; }
			.at-membertask { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
			.at-membertask:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-interactive-bg-hover); }
			.at-membertaskno { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; font-size: 11px; }
			.at-membertasktitle { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
			.at-membertaskmeta { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
			.at-chead { flex: 0 0 auto; padding: 14px 18px 0; }
			.at-title { display: flex; align-items: baseline; gap: 8px; min-width: 0; color: var(--dsw-alias-label-primary); font-size: 16px; font-weight: 600; line-height: 22px; letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-goal { min-width: 0; margin-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-workspacebar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; min-width: 0; margin-top: 4px; }
			.at-workspacepath { flex: 1 1 100%; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-workspacebar .at-btn, .at-workspacebar .at-pmobtn, .at-workspacebar .at-workspacebtn { padding-inline: 8px; font-size: 11px; line-height: 16px; white-space: nowrap; }
			.at-workspacebtn { flex: 0 0 auto; padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }
			.at-workspacebtn:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-label-tertiary); }
			.at-pmobtn { flex: 0 0 auto; padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; white-space: nowrap; }
			.at-pmobtn.at-pmo-on { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
			.at-tabs { display: flex; gap: 4px; margin-top: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-tab { min-height: 36px; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; }
			.at-tab:hover { color: var(--dsw-alias-label-primary); }
			.at-tab.at-on { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-state-business-primary); }
			.at-tabcount { color: var(--dsw-alias-label-caption); font-size: 11px; font-weight: 400; font-variant-numeric: tabular-nums; }
			.at-notewrap { flex: 0 0 auto; width: 100%; max-width: 760px; margin: 0 auto; padding: 8px 18px 0; }
			.at-note { display: flex; align-items: flex-start; gap: 8px; padding: 6px 8px; border-left: 2px solid var(--dsw-alias-state-business-primary); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
			.at-notetext { min-width: 0; flex: 1; overflow-wrap: anywhere; }
			.at-noteclose { flex: 0 0 auto; width: 24px; height: 24px; display: grid; place-items: center; margin: -4px -4px -4px 0; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
			.at-noteclose:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-banner { flex: 0 0 auto; margin: 8px 18px 0; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
			.at-banner b { color: var(--dsw-alias-state-warn-label); font-weight: 500; }
			.at-stream { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 16px 18px 8px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }
			.at-streaminner { width: 100%; max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
			.at-streamjumpanchor { position: relative; height: 0; }
			.at-streamjump { position: absolute; left: 50%; bottom: 8px; z-index: 5; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 18px; white-space: nowrap; cursor: pointer; box-shadow: var(--dsw-elevation-panel, 0 4px 12px var(--dsw-alias-bg-mask-2)); }
			.at-streamjump:hover { color: var(--dsw-alias-label-primary); }
			.at-msg { display: flex; align-items: flex-start; gap: 8px; min-width: 0; }
			.at-avatar { flex: 0 0 auto; width: 24px; height: 24px; display: grid; place-items: center; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-secondary); font-size: 10px; font-weight: 500; }
			.at-avatar.at-avatar-img { overflow: hidden; border-color: transparent; background: transparent; padding: 0; }
			.at-avatar.at-avatar-img img { display: block; width: 100%; height: 100%; border-radius: 999px; }
			.at-talenttop { display: flex; align-items: center; gap: 10px; min-width: 0; }
			.at-talenttop > .at-talenthead { flex: 1 1 auto; min-width: 0; }
			.at-avatarpick { display: flex; align-items: center; gap: 16px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
			.at-avatarpickrows { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
			.at-avatarpickrow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
			.at-avatarpickrow > .at-panetitle { width: 36px; flex: none; }
			.at-avatarselect { height: 30px; min-width: 120px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: inherit; font: inherit; }
			.at-avatar-human { border-color: transparent; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); }
			.at-msgb { min-width: 0; flex: 1; }
			.at-msgh { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
			.at-msgh b { color: var(--dsw-alias-label-primary); font-weight: 500; }
			.at-role { color: var(--dsw-alias-label-caption); font-size: 11px; }
			.at-msgh time { color: var(--dsw-alias-label-caption); font-size: 11px; font-variant-numeric: tabular-nums; }
			.at-msgt { max-width: 66ch; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 21px; white-space: pre-wrap; overflow-wrap: anywhere; }
			.at-msg-human .at-msgt { color: var(--dsw-alias-label-primary); }
			.at-group { min-width: 0; margin-top: 8px; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); }
			.at-grouphead { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-groupicon { display: inline-flex; color: var(--dsw-alias-label-tertiary); }
			.at-grouptitle { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; }
			.at-groupsummary { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-card { min-width: 0; display: flex; flex-direction: column; gap: 6px; cursor: pointer; }
			.at-card-rich { min-height: 96px; padding: 11px 13px; }
			.at-card-board { width: 100%; padding: 11px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); }
			.at-card-compact { min-height: 40px; padding: 6px 10px; }
			.at-card:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-card.at-sel { background: var(--dsw-alias-interactive-bg-hover); box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l4); }
			.at-card:focus-visible { outline-offset: -2px; }
			.at-group .at-card + .at-card { border-top: 1px solid var(--dsw-alias-border-l1); }
			.at-cardtop { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; }
			.at-origin { display: inline-flex; color: var(--dsw-alias-label-caption); }
			.at-num { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; line-height: 18px; white-space: nowrap; font-variant-numeric: tabular-nums; }
			.at-pill { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 6px; border-radius: var(--dsw-radius-xs); background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; }
			.at-pill-md { height: 24px; font-size: 12px; }
			.at-pill.at-tone-business { background: var(--dsw-alias-state-business-tertiary); color: var(--dsw-alias-state-business-primary); }
			.at-pill.at-tone-warn { padding-left: 4px; border-left: 2px solid var(--dsw-alias-state-warn-primary); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); }
			.at-pill.at-tone-success { background: var(--dsw-alias-state-success-tertiary); color: var(--dsw-alias-state-success-primary); }
			.at-pill.at-tone-muted { border: 1px solid var(--dsw-alias-border-l3); background: transparent; color: var(--dsw-alias-label-caption); }
			.at-blocked { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 6px; border-radius: var(--dsw-radius-xs); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; }
			.at-dep { color: var(--dsw-alias-label-secondary); font-size: 11px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-replies { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; white-space: nowrap; font-variant-numeric: tabular-nums; }
			.at-ct { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; line-height: 21px; overflow-wrap: anywhere; }
			.at-card-board .at-ct { font-size: 13px; }
			.at-cs { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
			.at-cm { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-owner, .at-exec { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-sep { color: var(--dsw-alias-label-caption); }
			.at-miniavatar { width: 16px; height: 16px; display: inline-grid; place-items: center; margin-right: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-secondary); font-size: 10px; vertical-align: -3px; }
			.at-follow { flex: 0 0 auto; min-height: 24px; display: inline-flex; align-items: center; gap: 4px; margin-left: auto; padding: 0 6px; border: 1px solid transparent; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }
			.at-follow:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-follow.at-follow-on { color: var(--dsw-alias-state-business-primary); }
			.at-follow.at-follow-compact { padding: 0; width: 24px; justify-content: center; }
			.at-groupmore { width: 100%; display: flex; flex-direction: column; gap: 2px; padding: 6px 12px; border: 0; border-top: 1px solid var(--dsw-alias-border-l1); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; line-height: 16px; text-align: left; cursor: pointer; }
			.at-groupmore:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-morelabel { color: var(--dsw-alias-label-secondary); }
			.at-morelist { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-caption); }
			.at-composer { flex: 0 0 auto; padding: 8px 18px 14px; }
			.at-composerinner { width: 100%; max-width: 760px; margin: 0 auto; }
			.at-box { min-width: 0; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); }
			.at-box:focus-within { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, transparent); }
			.at-box.at-taskmode { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, var(--dsw-alias-border-l2)); }
			.at-box textarea { display: block; width: 100%; box-sizing: border-box; min-height: 38px; max-height: 60vh; resize: vertical; padding: 2px; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 21px; }
			.at-barrow { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
			.at-box { position: relative; }
			.at-box.at-dropping { border-style: dashed; border-color: var(--dsw-alias-state-business-primary); }
			.at-drophint { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; border-radius: inherit; background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 88%, transparent); color: var(--dsw-alias-label-secondary); font-size: 12px; pointer-events: none; }
			.at-mentions { position: absolute; left: 8px; bottom: calc(100% + 4px); z-index: 3; min-width: 180px; max-width: calc(100% - 16px); max-height: 240px; overflow-y: auto; margin: 0; padding: 4px; list-style: none; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); box-shadow: 0 6px 20px rgba(0, 0, 0, .14); }
			.at-mention { display: flex; align-items: baseline; gap: 8px; padding: 5px 8px; border-radius: var(--dsw-radius-sm); font-size: 12px; cursor: pointer; }
			.at-mention span { min-width: 0; overflow: hidden; color: var(--dsw-alias-label-tertiary); text-overflow: ellipsis; white-space: nowrap; }
			.at-mention-on, .at-mention:hover { background: var(--dsw-alias-button-ghost-active-fill); }
			.at-attachrow, .at-msgfiles { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
			.at-attach, .at-msgfile { display: inline-flex; align-items: center; gap: 6px; max-width: 240px; min-height: 28px; padding: 3px 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 11px; text-decoration: none; }
			.at-attach img { width: 28px; height: 28px; object-fit: cover; border-radius: 3px; }
			.at-attach-busy { opacity: .6; }
			.at-attach-error { border-color: var(--dsw-alias-state-danger-primary, #d33); }
			.at-attachname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-attachsize { flex: 0 0 auto; color: var(--dsw-alias-label-caption); }
			.at-attachx { flex: 0 0 auto; padding: 0 2px; border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 14px; line-height: 1; cursor: pointer; }
			.at-attachbtn { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 24px; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
			.at-attachbtn:hover { color: var(--dsw-alias-label-primary); }
			.at-msgimg { display: block; line-height: 0; }
			.at-msgimg img { max-width: min(320px, 100%); max-height: 240px; width: auto; height: auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); object-fit: contain; background: var(--dsw-alias-bg-base); }
			.at-mode { display: inline-flex; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); }
			.at-mode button { display: inline-flex; align-items: center; gap: 4px; min-height: 24px; padding: 0 8px; border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }
			.at-mode button[aria-pressed="true"] { background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); }
			.at-hint { min-width: 0; color: var(--dsw-alias-label-caption); font-size: 10px; line-height: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-send { min-height: 28px; padding: 0 12px; border: 1px solid transparent; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
			.at-send:hover { background: var(--dsw-alias-button-primary-hover); }
			.at-send:disabled { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-caption); cursor: not-allowed; }
			.at-boardwrap { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 12px 18px 16px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }
			.at-boardbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 0 8px; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-filterchip { color: var(--dsw-alias-label-primary); font-weight: 500; }
			.at-filternote { color: var(--dsw-alias-label-caption); }
			.at-filterclear { margin-left: auto; }
			.at-board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; align-items: start; min-width: 0; }
			.at-col { min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: 8px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-module-platform); }
			.at-colhead { min-height: 40px; display: flex; align-items: center; gap: 8px; padding: 0 2px; }
			.at-coltitle { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; line-height: 18px; white-space: nowrap; }
			.at-colcount { color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; }
			.at-col-pending_acceptance .at-colhead { padding-bottom: 8px; border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent); }
			.at-coltoggle { margin-left: auto; min-height: 24px; padding: 0 4px; border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; cursor: pointer; white-space: nowrap; }
			.at-coltoggle:hover { color: var(--dsw-alias-label-primary); }
			.at-colempty { padding: 4px; color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; }
			.at-situation { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; overflow-anchor: none; padding: 12px 18px 16px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }
			.at-situationinner { min-width: 0; }
			.at-overview-section { min-width: 0; margin: 0 0 18px; }
			.at-overview-heading { margin: 0 0 6px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; font-weight: 600; }
			.at-overview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 148px), 1fr)); gap: 8px; min-width: 0; }
			.at-overview-collaboration, .at-overview-evidence { grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); }
			.at-overview-tile { display: grid; align-content: start; gap: 4px; min-width: 0; padding: 9px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; text-align: start; }
			button.at-overview-tile { cursor: pointer; }
			button.at-overview-tile:hover { border-color: var(--dsw-alias-state-business-primary); }
			.at-overview-label, .at-overview-caption { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; overflow-wrap: anywhere; }
			.at-overview-value { font-size: 20px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums; }
			.at-overview-flow { border-top: 2px solid var(--dsw-alias-border-l2); }
			.at-overview-flow[data-status="in_progress"] { border-top-color: var(--dsw-alias-state-business-primary); }
			.at-overview-flow[data-status="pending_acceptance"] { border-top-color: var(--dsw-alias-state-warning-primary); }
			.at-overview-flow[data-status="done"] { border-top-color: var(--dsw-alias-state-success-primary); }
			.at-overview-cardtitle { color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; font-weight: 600; overflow-wrap: anywhere; }
			.at-overview-memberstats { display: flex; flex-wrap: wrap; gap: 2px 10px; }
			.at-overview-spark { height: 28px; margin: 4px 0 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); align-items: end; column-gap: 4px; list-style: none; padding: 0; }
			.at-overview-spark li { min-width: 0; min-height: 2px; border-radius: 2px 2px 0 0; background: var(--dsw-alias-border-l2); }
			.at-overview-spark li[data-count]:not([data-count="0"]) { background: var(--dsw-alias-state-business-primary); }
			.at-overview-caption.at-overview-excerpt { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
			.at-qmeta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; color: var(--dsw-alias-label-caption); font-size: 10px; line-height: 16px; }
			.at-qmeta > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-quadrants { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: stretch; min-width: 0; }
			.at-quad { --at-qaccent: var(--dsw-alias-state-business-primary); min-width: 0; display: flex; flex-direction: column; gap: 6px; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-left: 2px solid var(--at-qaccent); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); }
			.at-quad-q1 { --at-qaccent: var(--dsw-alias-state-warn-primary); }
			.at-quad-q2 { --at-qaccent: var(--dsw-alias-state-business-primary); }
			.at-quad-q3 { --at-qaccent: var(--dsw-alias-state-warn-primary); }
			.at-quad-q4 { --at-qaccent: var(--dsw-alias-state-success-primary); }
			.at-quadhead { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
			.at-qname { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; line-height: 18px; white-space: nowrap; }
			.at-qcount { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; }
			.at-qdef { color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; }
			.at-qtotal { color: var(--dsw-alias-label-caption); font-size: 10px; line-height: 16px; }
			.at-qlist { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
			.at-qitem { width: 100%; min-width: 0; display: flex; align-items: flex-start; gap: 6px; margin: 0 -4px; padding: 5px 4px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; text-align: left; cursor: pointer; }
			.at-qitem:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-qitem:focus-visible { outline-offset: -2px; }
			.at-qitemicon { flex: 0 0 auto; display: inline-flex; margin-top: 2px; color: var(--at-qaccent); }
			.at-qitembody { min-width: 0; flex: 1; display: flex; flex-direction: column; }
			.at-qtitle { min-width: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-qitemmeta { min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-qempty { padding: 4px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
			.at-qfoot { margin-top: auto; padding-top: 4px; }
			.at-qmore { min-height: 24px; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-link); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }
			.at-qmore:hover { text-decoration: underline; }
			.at-qmore:disabled { color: var(--dsw-alias-label-caption); cursor: default; text-decoration: none; }
			.at-empty { display: flex; flex-direction: column; gap: 6px; justify-content: center; max-width: 520px; margin: 0 auto; padding: 24px; text-align: center; }
			.at-empty-compact { align-items: flex-start; margin: 0; padding: 12px; text-align: left; }
			.at-emptyicon { display: inline-flex; align-self: center; color: var(--dsw-alias-label-caption); }
			.at-empty-compact .at-emptyicon { align-self: flex-start; }
			.at-emptytitle { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 500; line-height: 22px; }
			.at-emptybody { max-width: 46ch; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
			.at-empty .at-btn { align-self: center; margin-top: 8px; }
			.at-empty-compact .at-btn { align-self: flex-start; }
			.at-btn { min-height: 32px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding: 0 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-button-elevated-fill); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; cursor: pointer; white-space: nowrap; }
			.at-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-btn-primary { border-color: transparent; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); }
			.at-btn-primary:hover { background: var(--dsw-alias-button-primary-hover); }
			.at-btn:disabled { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-caption); cursor: not-allowed; }
			.at-btn-quiet { min-height: 28px; padding: 0 8px; border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; }
			.at-btn-quiet:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-rhead { flex: 0 0 auto; min-height: 44px; display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-rh { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 1px; }
			.at-rhmeta { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-rhtitle { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 500; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-rhead .at-follow { margin-left: 0; }
			.at-rbtn { min-height: 28px; display: inline-flex; align-items: center; justify-content: center; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; line-height: 16px; white-space: nowrap; cursor: pointer; }
			.at-rbtn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
			.at-iconbtn { width: 28px; padding: 0; }
			.at-rnote { flex: 0 0 auto; display: flex; align-items: flex-start; gap: 8px; margin: 8px 10px 0; padding: 6px 8px; border-left: 2px solid var(--dsw-alias-state-business-primary); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
			.at-rbody { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 0 14px 12px; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }
			.at-taskdetail { margin: 10px 0 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); }
			.at-taskdetailsum { padding: 8px 10px; cursor: pointer; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; line-height: 18px; }
			.at-taskdetailbody { display: flex; flex-direction: column; gap: 6px; padding: 0 10px 10px; }
			.at-tmsgs { display: flex; flex-direction: column; }
			.at-tmsg { padding: 10px 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-tmsg:last-child { border-bottom: 0; }
			.at-tmh { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; }
			.at-tmh b { color: var(--dsw-alias-label-secondary); font-weight: 500; }
			.at-tseq { color: var(--dsw-alias-label-caption); font-variant-numeric: tabular-nums; }
			.at-tmt { max-width: 66ch; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 21px; white-space: pre-wrap; overflow-wrap: anywhere; }
			.at-rfoot { flex: 0 0 auto; padding: 8px 10px 10px; border-top: 1px solid var(--dsw-alias-border-l1); }
			.at-rbox textarea { min-height: 48px; }
			.at-conflict { margin: 8px 0; padding: 10px 12px; border-left: 2px solid var(--dsw-alias-state-warn-primary); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); }
			.at-conflicttitle { color: var(--dsw-alias-state-warn-label); font-size: 12px; font-weight: 500; line-height: 18px; }
			.at-conflictnew { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
			.at-conflictlist { margin: 4px 0 0; padding: 0; list-style: none; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; }
			.at-conflictactions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
			.at-accept { margin: 12px 0 0; padding: 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); display: flex; flex-direction: column; gap: 12px; }
			.at-accepthead { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
			.at-accepttitle { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 500; line-height: 22px; }
			.at-candidate { display: inline-flex; align-items: center; height: 20px; padding: 0 6px; border-radius: var(--dsw-radius-xs); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); font-size: 10px; line-height: 16px; white-space: nowrap; }
			.at-kv { display: flex; flex-wrap: wrap; gap: 4px 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
			.at-kvlabel { flex: 0 0 64px; color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 18px; }
			.at-kvbody { min-width: 0; flex: 1 1 180px; }
			.at-evidence { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; }
			.at-evidence li { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; font-size: 12px; line-height: 18px; }
			.at-evidence code, .at-context code { padding: 1px 4px; border-radius: var(--dsw-radius-xs); background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-secondary); font-family: var(--dsw-font-family); font-size: 11px; }
			.at-elig, .at-steward { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
			.at-steward { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-irrev { display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-state-warn-tertiary); color: var(--dsw-alias-state-warn-label); font-size: 11px; line-height: 16px; }
			.at-irrev p { margin: 0; }
			.at-check { display: flex; align-items: flex-start; gap: 8px; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; cursor: pointer; }
			.at-check input { flex: 0 0 auto; width: 16px; height: 16px; margin: 1px 0 0; accent-color: var(--dsw-alias-state-warn-primary); }
			.at-acceptactions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
			.at-actions { margin: 12px 0; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
			.at-actionhead { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }
			.at-actiontitle { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; line-height: 18px; }
			.at-actionrow { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
			.at-done { margin: 12px 0 0; padding: 12px; border-left: 2px solid var(--dsw-alias-state-success-primary); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); display: flex; flex-direction: column; gap: 4px; }
			.at-donehead { display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-state-success-primary); font-size: 12px; font-weight: 500; line-height: 18px; }
			.at-donemeta { display: flex; flex-wrap: wrap; gap: 4px 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-donetext { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
			.at-convert { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
			.at-converthead { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 500; line-height: 22px; }
			.at-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-field input, .at-field textarea, .at-field select { width: 100%; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; }
			.at-field textarea { min-height: 64px; resize: vertical; }
			.at-modelfields { display: flex; flex-direction: column; gap: 4px; }
			.at-fieldhint { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-fieldrow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
			.at-modalback { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 20px; background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent); }
			.at-modal { width: min(420px, 100%); max-height: 86vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); }
			.at-modaltitle { display: flex; align-items: center; gap: 6px; margin: 0 0 2px; font-size: 15px; font-weight: 600; color: var(--dsw-alias-label-primary); }
			.at-modaltitle svg, .at-btn svg, .at-talentduty svg, .at-mode button svg, .at-catalogstate svg { flex: none; }
			/* 内容型弹窗（添加成员 / 人才市场、成员资料、新建项目、组队）：插件页面的 90% 宽高；确认框等小弹窗保持紧凑。 */
			.at-modalback:has(> .at-modal-wide) { padding: 0; }
			.at-modal.at-modal-wide { width: 90%; height: 90%; max-height: 90%; }
			.at-modal.at-blueprint-dialog { width: min(720px, 90cqi); max-width: 90%; height: auto; }
			.at-modal.at-blueprint-setup { width: min(820px, 90cqi); height: auto; }
			.at-modal.at-directory-picker { width: min(460px, 90cqi); overflow-x: hidden; }
			.at-directory-nav { display: flex; flex-wrap: wrap; gap: 8px; }
			.at-directory-path { overflow-wrap: anywhere; }
			.at-directory-list { display: grid; gap: 4px; max-height: 42vh; overflow: auto; overscroll-behavior: contain; }
			.at-directory-list .at-btn { display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: start; }
			.at-blueprint-fields { display: grid; gap: 10px; min-width: 0; }
			.at-blueprint-fields fieldset { min-inline-size: 0; margin: 0; padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); }
			.at-blueprint-fields p { margin: 0; overflow-wrap: anywhere; }
			.at-blueprint-doc { margin: 0; padding: 10px; min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; white-space: pre-wrap; overflow-wrap: anywhere; }
			.at-blueprint-process { flex: none; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; margin: 10px clamp(10px, 2.5cqi, 18px) 0; padding: 8px 10px; min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); }
			.at-blueprint-process > * { min-width: 0; }
			.at-blueprint-process-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px; }
			.at-blueprint-process-title { font-weight: 600; color: var(--dsw-alias-label-primary); }
			.at-blueprint-process-steps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; list-style: none; margin: 0; padding: 0; }
			.at-blueprint-process-steps li { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; border-top: 2px solid var(--dsw-alias-border-l2); padding-top: 3px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 17px; }
			.at-blueprint-process-steps li[data-state="done"] { color: var(--dsw-alias-label-secondary); border-color: var(--dsw-alias-state-success-primary); }
			.at-blueprint-process-steps li[aria-current="step"] { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-state-business-primary); font-weight: 600; }
			.at-blueprint-process-next, .at-blueprint-process-evidence { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
			.at-blueprint-process-next { font-size: 12px; line-height: 19px; }
			.at-blueprint-process-evidence { min-height: 16px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
			/* 所有弹窗：标题栏固定在顶部，功能按钮在右上角；内容再长也不用滚到底找按钮。 */
			.at-modal { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-auto-rows: max-content; align-content: start; column-gap: 0; row-gap: 12px; padding-top: 0; }
			.at-modal > * { grid-column: 1 / -1; min-width: 0; }
			.at-modal > .at-addtabs { justify-self: start; }
			.at-modal .at-addtabs { padding: 2px; gap: 2px; border-radius: 8px; background: var(--dsw-alias-bg-base); }
			.at-modal .at-addtabs button { min-height: 28px; padding: 0 12px; border-radius: 6px; font-size: 12px; }
			.at-modal .at-addtabs button[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2); box-shadow: 0 0 0 1px var(--dsw-alias-border-l2); }
			.at-profilebasic { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 12px 16px; align-items: start; }
			.at-profilebasic textarea { min-height: 280px; }
			.at-profilebasic .at-notesbox { max-height: 280px; }
			.at-checkcard { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }
			.at-checkcard:has(input:checked) { border-color: var(--dsw-alias-state-business-primary); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent); }
			.at-checkcard input { flex: none; accent-color: var(--dsw-alias-state-business-primary); }
			.at-checkcard > span { display: flex; flex-direction: column; min-width: 0; font-size: 12px; line-height: 17px; }
			.at-checkcard small { color: var(--dsw-alias-label-tertiary); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-modal > .at-modaltitle { grid-column: 1; grid-row: 1; position: sticky; top: 0; z-index: 3; align-self: stretch; margin: 0; padding: 14px 0 10px; background: var(--dsw-alias-bg-layer-2); border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-modal > .at-modalactions { grid-column: 2; grid-row: 1; position: sticky; top: 0; z-index: 3; align-self: stretch; align-items: center; margin: 0; padding: 8px 0 8px 12px; background: var(--dsw-alias-bg-layer-2); border-bottom: 1px solid var(--dsw-alias-border-l1); }
			.at-actsep { width: 1px; align-self: stretch; margin: 6px 2px; background: var(--dsw-alias-border-l2); }
			.at-btn-danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }
			.at-btn-danger:hover { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
			.at-btn-warn { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent); }
			.at-btn-warn:hover { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); }
			.at-btn-accent { color: var(--dsw-alias-state-business-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent); }
			.at-btn-accent:hover { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent); }
			.at-fieldgrid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 12px; }
			.at-fieldgrid3 .at-modelfields, .at-fieldgrid3 .at-modelfields > .at-fieldrow { display: contents; }
			.at-fieldgrid3 .at-modelfields > :not(.at-fieldrow) { grid-column: 1 / -1; }
			.at-notesbox { max-height: 200px; overflow-y: auto; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; }
			.at-split { display: grid; grid-template-columns: minmax(280px, 1fr) minmax(0, 1.7fr); gap: 16px; align-items: start; }
			.at-teamcomposer { display: grid; grid-template-columns: minmax(200px, 1fr) minmax(0, 1.4fr) minmax(240px, 1.1fr); gap: 14px; align-items: start; }
			.at-pane { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
			.at-panetitle { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
			.at-panelist { display: flex; flex-direction: column; gap: 2px; max-height: 58vh; overflow-y: auto; padding: 4px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; }
			.at-pickrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; padding: 6px 8px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; text-align: left; cursor: pointer; }
			.at-pickrow:hover { background: var(--dsw-alias-interactive-bg-hover); }
			.at-pickrow[aria-selected="true"] { background: var(--dsw-alias-button-ghost-active-fill); }
			.at-pickrow > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-pickrole { color: var(--dsw-alias-label-tertiary); }
			.at-peoplegrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px; margin: 0 12px 12px; }
			.at-pcard { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
			.at-pcard.at-people-failed { border-color: var(--dsw-alias-state-error-primary); }
			.at-streamwide { max-width: none; }
			.at-pcard .at-peoplebadges { margin-left: 0; }
			.at-pcardhead { display: flex; align-items: center; gap: 8px; min-width: 0; }
			.at-pcardfoot { display: flex; justify-content: flex-end; gap: 6px; margin-top: auto; }
			.at-peoplecheck { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
			@media (max-width: 900px) { .at-split, .at-teamcomposer, .at-fieldgrid3, .at-profilebasic { grid-template-columns: minmax(0, 1fr); } }
			.at-addtabs { align-self: flex-start; }
			.at-tcskills { display: flex; flex-wrap: wrap; gap: 6px; }
			.at-tcskill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; background: rgba(127,127,127,0.15); font-size: 12px; }
			.at-tcskill button { border: 0; background: transparent; cursor: pointer; font-size: 14px; line-height: 1; color: inherit; padding: 0; }
			.at-tcpick { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
			.at-tcpanel { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
			.at-hostskillpicker .at-modalmeta, .at-hostskillpicker .at-modalerror { overflow-wrap: anywhere; }
			.at-teamrows { display: flex; flex-direction: column; gap: 6px; }
			.at-teamrow { display: grid; grid-template-columns: 24px minmax(0, 1fr) 76px auto auto; gap: 8px; align-items: center; }
			.at-teamrow > .at-modalmeta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-teamlead { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; white-space: nowrap; }
			.at-teampick { display: flex; flex-direction: column; gap: 4px; max-height: 240px; overflow-y: auto; }
			.at-teampickrow { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-width: 0; }
			.at-teampickrow > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.at-market { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
			.at-catalogstate { display: inline-flex; align-items: center; gap: 5px; }
			.at-marketsearch { width: 100%; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
			.at-marketcats { display: flex; flex-wrap: wrap; gap: 4px; }
			.at-marketcat { min-height: 22px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; cursor: pointer; }
			.at-marketcat[aria-pressed="true"] { background: var(--dsw-alias-button-ghost-active-fill); color: var(--dsw-alias-label-primary); }
			.at-marketgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; }
			.at-talent { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); }
			.at-talenthead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
			.at-talentname { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; }
			.at-talentrole { color: var(--dsw-alias-label-secondary); font-size: 12px; }
			.at-talentduty { display: inline-flex; align-items: center; gap: 3px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 16px; }
			.at-talentdesc { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
			.at-talentfoot { display: flex; flex-direction: column; align-items: stretch; gap: 6px; margin-top: auto; }
			.at-talentfoot .at-tcpick { justify-content: flex-end; flex-wrap: nowrap; margin-top: 0; }
			.at-modalmeta { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-modal .at-check { display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
			.at-modal .at-check input { accent-color: var(--dsw-alias-state-business-primary); }
			.at-modalerror { color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 16px; }
			.at-inlineadd { display: flex; align-items: center; gap: 6px; }
			.at-inlineadd input { flex: 1; min-width: 0; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
			.at-modalactions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 2px; }
			.at-fieldrow .at-staticfield { min-width: 0; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.at-context { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
			.at-convertfoot { display: flex; justify-content: flex-end; gap: 8px; }
			.at-skel { background: var(--dsw-alias-bg-skeleton); border-radius: var(--dsw-radius-sm); }
			.at-skel-line { height: 12px; margin-bottom: 8px; }
			.at-skel-title { height: 20px; width: 40%; margin: 4px 0 10px; }
			.at-skel-msg { height: 56px; margin-bottom: 12px; }
			.at-skel-card { height: 88px; margin-top: 12px; }
			.at-skel-agent { height: 40px; margin-bottom: 6px; }
			.at-skel-col { height: 120px; }
			.at-crash { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; color: var(--dsw-alias-state-error-primary); text-align: center; }
			.at-people { margin: 0 12px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); }
			.at-people-failed { border-color: var(--dsw-alias-state-error-primary); }
			.at-peoplesum { display: flex; align-items: center; gap: 8px; padding: 9px 10px; cursor: pointer; list-style: none; }
			.at-peoplesum::-webkit-details-marker { display: none; }
			.at-peoplename { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; }
			.at-people-role { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-peoplebadges { margin-left: auto; color: var(--dsw-alias-label-caption); font-size: 11px; font-variant-numeric: tabular-nums; }
			.at-peopleprojects { display: flex; flex-direction: column; gap: 4px; padding: 0 10px 10px; }
			.at-peopleproject { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); }
			.at-peopleprojectname { color: var(--dsw-alias-label-secondary); font-size: 12px; }
			.at-peoplestate { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
			.at-peopletasks { margin-left: auto; color: var(--dsw-alias-label-caption); font-size: 11px; font-variant-numeric: tabular-nums; }
			.at-peoplefail { color: var(--dsw-alias-state-error-primary); font-size: 11px; }
			.at-onboard { max-width: 520px; margin: 0 auto; padding: 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); display: flex; flex-direction: column; gap: 8px; }
			.at-onboardtitle { color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500; }
			.at-obstep { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
			.at-obstep.at-obdone { color: var(--dsw-alias-label-tertiary); }
			.at-obmark { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-caption); font-size: 11px; flex: 0 0 auto; }
			.at-obstep.at-obdone .at-obmark { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }
			.at-oblabel { flex: 1 1 auto; min-width: 0; }
			.at-peoplehead { display: flex; align-items: center; gap: 8px; margin: 0 12px 8px; }
			.at-aliasbox { margin: 0 12px 8px; border-bottom: 1px dashed var(--dsw-alias-border-l2); }
			.at-aliasrow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 6px 0; }
			.at-aliasrow .at-decisioninput { flex: 1 1 120px; min-width: 90px; }
			.at-peoplecount { color: var(--dsw-alias-label-caption); font-size: 11px; margin-right: auto; }
			.at-permbadge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-label); font-size: 10.5px; }
			.at-msg-highlight { border-left: 2px solid var(--dsw-alias-state-business-primary); padding-left: 10px; }
			.at-decisionnote { width: 100%; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 18px; resize: vertical; }
			.at-shortcuts { width: 100%; border-collapse: collapse; }
			.at-shortcuts td { padding: 4px 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
			.at-shortcuts kbd { display: inline-block; min-width: 34px; padding: 1px 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-family); font-size: 11px; text-align: center; }
			.at-crashtitle { font-size: 14px; font-weight: 500; line-height: 22px; }
			.at-crashbody { max-width: 60ch; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; }
			@container at-center (max-width: 759px) {
				.at-board { grid-template-columns: repeat(2, minmax(0, 1fr)); }
			}
			@container at-center (max-width: 519px) {
				.at-board { grid-template-columns: minmax(0, 1fr); }
			}
			@container at-wb (max-width: 1119px) {
				.at-grid { grid-template-columns: 200px minmax(0, 1fr); }
				.at-right { width: min(420px, 100%); }
				.at-boardwrap { padding: 12px; }
				.at-board { gap: 8px; }
			}
			@container at-wb (max-width: 959px) {
				.at-grid { grid-template-columns: 200px minmax(0, 1fr); }
				.at-right { width: 100%; max-width: none; border-left: 0; box-shadow: none; }
				.at-board { grid-template-columns: minmax(0, 1fr); }
				.at-quadrants { grid-template-columns: minmax(0, 1fr); }
				.at-chead { padding: 10px 12px 0; }
				.at-stream { padding: 12px 12px 8px; }
				.at-notewrap { padding: 8px 12px 0; }
				.at-banner { margin: 8px 12px 0; }
				.at-composer { padding: 8px 12px 12px; }
				.at-situation { padding: 12px 12px 16px; }
			}
			@container at-wb (max-width: 719px) {
				.at-modal.at-blueprint-setup > .at-split { grid-template-columns: minmax(0, 1fr); }
				.at-blueprint-setup > .at-modaltitle, .at-blueprint-dialog > .at-modaltitle { grid-column: 1 / -1; position: static; }
				.at-blueprint-setup > .at-modalactions, .at-blueprint-dialog > .at-modalactions { grid-column: 1 / -1; grid-row: 2; padding-inline: 0; }
				.at-grid { grid-template-columns: minmax(0, 1fr); }
				.at-left { display: none; }
				.at-mobile { display: block; }
				.at-top { padding: 0 8px; gap: 6px; }
				.at-topproject { display: none; }
				.at-agentmore, .at-agentname { min-height: 28px; }
				.at-quadrants { grid-template-columns: minmax(0, 1fr); }
			}
			@container at-wb (max-width: 420px) {
				.at-rh { flex-basis: 100%; }
				.at-rhead { flex-wrap: wrap; }
			}
			@media (prefers-reduced-motion: reduce) {
				.at-session-board svg, .at-session-board[data-running]::after { animation: none; transition: none; }
				.at-session-board:hover svg, .at-session-board:focus-visible svg { transform: none; }
				.at-root *, .at-root *::before, .at-root *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
			}
		`;

		function Ico({ name, size = 14 }) {
			const common = {
				width: size,
				height: size,
				viewBox: '0 0 16 16',
				fill: 'none',
				stroke: 'currentColor',
				strokeWidth: 1.5,
				strokeLinecap: 'round',
				strokeLinejoin: 'round',
				'aria-hidden': 'true',
				focusable: 'false',
			};
			if (name === 'back') return h('svg', common, h('path', { d: 'M10 3 5 8l5 5' }));
			if (name === 'inbox') return h('svg', common, h('path', { d: 'M2.5 9.5h3l1 1.5h3l1-1.5h3' }), h('path', { d: 'M2.5 9.5V4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v5' }));
			if (name === 'board') return h('svg', common, h('rect', { x: 2.5, y: 3.5, width: 11, height: 9, rx: 1.5 }), h('path', { d: 'M6 3.5v9M10 3.5v9' }));
			if (name === 'plus') return h('svg', common, h('path', { d: 'M8 3v10M3 8h10' }));
			if (name === 'clip') return h('svg', common, h('path', { d: 'M10.5 5.5 6 10a1.4 1.4 0 0 0 2 2l5-5a2.8 2.8 0 0 0-4-4L4 8a4.2 4.2 0 0 0 6 6l3.5-3.5' }));
			if (name === 'file') return h('svg', common, h('path', { d: 'M4 2.5h5l3 3v8H4Z' }), h('path', { d: 'M9 2.5v3h3' }));
			if (name === 'menu') return h('svg', common, h('path', { d: 'M3 4.5h10M3 8h10M3 11.5h10' }));
			if (name === 'bell') return h('svg', common, h('path', { d: 'M4.5 7a3.5 3.5 0 0 1 7 0v3l1 1.5h-9L4.5 10V7Z' }), h('path', { d: 'M6.5 13a1.5 1.5 0 0 0 3 0' }));
			if (name === 'bellOff') return h('svg', common, h('path', { d: 'M4.5 7a3.5 3.5 0 0 1 5.5-3' }), h('path', { d: 'M6.5 13a1.5 1.5 0 0 0 3 0' }), h('path', { d: 'M4.5 10l-1 1.5h9L11.5 10V8.5' }), h('path', { d: 'M3 3l10 10' }));
			if (name === 'convert') return h('svg', common, h('path', { d: 'M4 12 12 4M6.5 4H12v5.5' }));
			if (name === 'close') return h('svg', common, h('path', { d: 'M4 4l8 8M12 4l-8 8' }));
			if (name === 'reply') return h('svg', common, h('path', { d: 'M6 4 2.5 7.5 6 11' }), h('path', { d: 'M2.5 7.5h6a4 4 0 0 1 4 4v.5' }));
			if (name === 'block') return h('svg', common, h('circle', { cx: 8, cy: 8, r: 5.5 }), h('path', { d: 'M4.5 11.5l7-7' }));
			if (name === 'check') return h('svg', common, h('path', { d: 'M3 8.5l3 3 7-7' }));
			if (name === 'alert') return h('svg', common, h('path', { d: 'M8 2.5 14 13H2L8 2.5Z' }), h('path', { d: 'M8 6.5v3M8 11.5v.5' }));
			if (name === 'dot') return h('svg', common, h('circle', { cx: 8, cy: 8, r: 3.5, fill: 'currentColor', stroke: 'none' }));
			if (name === 'layers') return h('svg', common, h('path', { d: 'M8 2.5 14 6 8 9.5 2 6Z' }), h('path', { d: 'M2 9.5 8 13l6-3.5' }));
			if (name === 'chevron') return h('svg', common, h('path', { d: 'M6 3.5 10.5 8 6 12.5' }));
			if (name === 'down') return h('svg', common, h('path', { d: 'M8 3v10M3.5 8.5 8 13l4.5-4.5' }));
			if (name === 'sync') return h('svg', common, h('path', { d: 'M13 6.5A5 5 0 0 0 3.6 5' }), h('path', { d: 'M3.5 2.5V5H6' }), h('path', { d: 'M3 9.5A5 5 0 0 0 12.4 11' }), h('path', { d: 'M12.5 13.5V11H10' }));
			if (name === 'undo') return h('svg', common, h('path', { d: 'M5.5 3.5 2.5 6.5l3 3' }), h('path', { d: 'M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7' }));
			if (name === 'copy') return h('svg', common, h('rect', { x: 5.5, y: 5.5, width: 8, height: 8, rx: 1.5 }), h('path', { d: 'M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2' }));
			if (name === 'user') return h('svg', common, h('circle', { cx: 8, cy: 5.5, r: 2.8 }), h('path', { d: 'M2.5 13.5a5.5 5.5 0 0 1 11 0' }));
			if (name === 'userPlus') return h('svg', common, h('circle', { cx: 6.5, cy: 5.5, r: 2.6 }), h('path', { d: 'M1.5 13.5a5 5 0 0 1 10 0' }), h('path', { d: 'M12.5 4v4M10.5 6h4' }));
			if (name === 'users') return h('svg', common, h('circle', { cx: 6, cy: 5.5, r: 2.4 }), h('path', { d: 'M1.5 13.5a4.5 4.5 0 0 1 9 0' }), h('path', { d: 'M10 3.3a2.4 2.4 0 0 1 0 4.4M12 9.5a4.5 4.5 0 0 1 2.5 4' }));
			if (name === 'cloud') return h('svg', common, h('path', { d: 'M4.5 12.5h7a3 3 0 0 0 .4-6 4 4 0 0 0-7.7.9 2.6 2.6 0 0 0 .3 5.1Z' }));
			if (name === 'pen') return h('svg', common, h('path', { d: 'M10.5 3 13 5.5 6 12.5H3.5V10Z' }), h('path', { d: 'M9 4.5 11.5 7' }));
			if (name === 'spark') return h('svg', common, h('path', { d: 'M7 2.5 8.3 6.2 12 7.5 8.3 8.8 7 12.5 5.7 8.8 2 7.5 5.7 6.2Z' }), h('path', { d: 'M12.5 10.5v3M11 12h3' }));
			if (name === 'store') return h('svg', common, h('path', { d: 'M2.5 6 3.5 3h9l1 3' }), h('path', { d: 'M2.5 6a1.8 1.8 0 0 0 3.7 0 1.8 1.8 0 0 0 3.6 0 1.8 1.8 0 0 0 3.7 0' }), h('path', { d: 'M3.5 8v5.5h9V8' }));
			if (name === 'folderPlus') return h('svg', common, h('path', { d: 'M2.5 4.5a1 1 0 0 1 1-1h3l1.5 1.5h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1Z' }), h('path', { d: 'M8 7.5v3M6.5 9h3' }));
			if (name === 'loop') return h('svg', { width: 18, height: 18, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': 'true', focusable: 'false' }, h('rect', { x: 2.5, y: 5.5, width: 21, height: 21, rx: 6.5, stroke: 'currentColor', strokeWidth: 2.6 }), h('circle', { cx: 23.5, cy: 16, r: 4.8, fill: 'var(--dsw-alias-state-business-primary)' }));
			return null;
		}

		/** 图标 + 文字（按钮、标题、标签共用；图标单色随文字色）。 */
		function withIco(name, label, size = 13) {
			return [h(Ico, { key: 'i', name, size }), h('span', { key: 't' }, label)];
		}

		function StatusGlyph({ status }) {
			const common = { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' };
			if (status === 'done') return h('svg', common, h('path', { d: 'M2.5 6.2l2.3 2.3 4.7-4.7' }));
			if (status === 'cancelled') return h('svg', common, h('circle', { cx: 6, cy: 6, r: 4.2 }), h('path', { d: 'M3 9 9 3' }));
			if (status === 'pending') return h('svg', common, h('circle', { cx: 6, cy: 6, r: 4.2 }));
			if (status === 'pending_acceptance') return h('svg', common, h('circle', { cx: 6, cy: 6, r: 4.2, fill: 'currentColor', stroke: 'none' }));
			return h('svg', common, h('circle', { cx: 6, cy: 6, r: 4.2, fill: 'currentColor', stroke: 'none' }));
		}

		function StatusPill({ t, status, size }) {
			const meta = statusMeta(status);
			const label = t(meta.label);
			return h('span', { className: cx('at-pill', 'at-tone-' + meta.tone, size === 'md' && 'at-pill-md'), 'aria-label': label, title: label },
				h(StatusGlyph, { status }),
				h('span', null, label));
		}

		/**
		 * 头像：成员 / 人才按名字由插件本机画（/ai-team/api/avatar.svg，参数见 lib/domain/avatar.js），Human 用首字母。
		 * 只给名字时按当前项目成员表（AVATAR_INDEX）找参数；图片加载失败时退回首字母。
		 */
		function Avatar({ name, human, avatar, seed, size = 24 }) {
			const [brokenUrl, setBrokenUrl] = React.useState('');
			const label = String(name ?? '?');
			const style = size === 24 ? undefined : { width: size + 'px', height: size + 'px', fontSize: Math.round(size * 0.45) + 'px' };
			const known = human ? null : AVATAR_INDEX.get(label);
			const url = human ? '' : avatarUrl(seed ?? known?.seed ?? avatarSeed(label), avatar ?? known?.avatar ?? AVATAR_FALLBACK, size);
			if (human || url === brokenUrl) return h('span', { className: cx('at-avatar', human && 'at-avatar-human'), style, 'aria-hidden': 'true' }, label.slice(0, 1));
			return h('span', { className: 'at-avatar at-avatar-img', style, 'aria-hidden': 'true' },
				h('img', { src: url, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', onError: () => setBrokenUrl(url) }));
		}
		/**
		 * 头像参数挑选，左边实时预览。性别、年龄是分段按钮；种族按库的 GROUPS 分组下拉，画风下拉——
		 * 取值来自当前加载的 hash-avatar（/ai-team/api/avatar/meta），库新增的取值没配中文名时显示原 id。
		 * 人才新建、自定义成员、成员资料共用。
		 */
		function AvatarPicker({ t, value, seed, onChange }) {
			const current = { ...AVATAR_PICK_DEFAULT, ...(value || {}) };
			const options = AVATAR_META.options;
			const set = (key, option) => onChange(avatarPickNext(current, key, option));
			const segmented = (key, label) => h('div', { key, className: 'at-avatarpickrow' },
				h('span', { className: 'at-panetitle' }, t(label)),
				h('div', { className: 'at-mode at-addtabs', role: 'group', 'aria-label': t(label) }, (key === 'gender' ? options.genders : options.ages).map((option) => h('button', {
					key: option,
					type: 'button',
					'aria-pressed': current[key] === option ? 'true' : 'false',
					onClick: () => set(key, option),
				}, avatarLabel(t, option)))));
			const groups = Object.entries(options.groups);
			return h('div', { className: 'at-avatarpick' },
				h(Avatar, { name: seed, seed, avatar: current, size: 72 }),
				h('div', { className: 'at-avatarpickrows' },
					segmented('gender', 'avatarGender'),
					segmented('age', 'avatarAge'),
					h('div', { className: 'at-avatarpickrow' },
						h('span', { className: 'at-panetitle' }, t('avatarRace')),
						h('select', { className: 'at-avatarselect', 'aria-label': t('avatarRace'), value: current.race, onChange: (event) => set('race', event.target.value) },
							groups.length > 1
								? groups.map(([group, list]) => h('optgroup', { key: group, label: avatarLabel(t, group, 'avatar_group_') }, list.map((race) => h('option', { key: race, value: race }, avatarLabel(t, race)))))
								: options.races.map((race) => h('option', { key: race, value: race }, avatarLabel(t, race)))),
						options.arts.length > 1 ? h('span', { className: 'at-panetitle' }, t('avatarArt')) : null,
						options.arts.length > 1 ? h('select', { className: 'at-avatarselect', 'aria-label': t('avatarArt'), value: current.art || options.arts[0], onChange: (event) => set('art', event.target.value) },
							options.arts.map((art) => h('option', { key: art, value: art }, avatarLabel(t, art, 'avatar_art_')))) : null),
					h('div', { className: 'at-modalmeta' }, t('avatarHint'))));
		}

		function FollowToggle({ t, taskNo: no, following, onToggle, compact }) {
			const label = following ? t('unfollow') : t('follow');
			return h('button', {
				className: cx('at-follow', following && 'at-follow-on', compact && 'at-follow-compact'),
				type: 'button',
				'aria-pressed': Boolean(following),
				'aria-label': label + ' #' + no,
				title: label,
				onClick: (event) => { event.stopPropagation(); onToggle(); },
				onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); },
			}, h(Ico, { name: following ? 'bell' : 'bellOff', size: 12 }), compact ? null : h('span', null, label));
		}

		function TaskCard({ t, card, tasks, variant, selected, following, onOpen, onToggleFollow }) {
			const meta = statusMeta(card.status);
			const no = taskNo(card);
			const blocked = isBlocked(card);
			const refs = dependencyRefs(card, tasks);
			const dependencies = refs.length ? t('dependsOn') + ' ' + refs.join(', ') : '';
			const fromDiscussion = Array.isArray(card.originRefs) && card.originRefs.length > 0;
			const ownerText = t('owner') + ' ' + (card.owner ?? t('unassigned'));
			const execText = card.assignee ? t('executor') + ' ' + card.assignee : t('unassigned');
			const replyLabel = tf(t, 'replyCount', { n: card.replies ?? 0 });
			const time = fmtTime(card.updatedAt);
			const aria = [
				'작업 #' + no,
				card.title,
				t(meta.label),
				blocked ? t('blocked') : '',
				dependencies,
				ownerText,
				execText,
				replyLabel,
			].filter(Boolean).join(', ');
			const open = (event) => onOpen(card, event);
			const onKeyDown = (event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					open(event);
					return;
				}
				if ((event.key === 'f' || event.key === 'F') && !event.ctrlKey && !event.metaKey && !event.altKey) {
					event.preventDefault();
					onToggleFollow(card);
				}
			};
			return h('div', {
				className: cx('at-card', 'at-card-' + variant, selected && 'at-sel'),
				role: 'button',
				tabIndex: 0,
				'aria-label': aria,
				onClick: open,
				onKeyDown,
			},
			h('div', { className: 'at-cardtop' },
				fromDiscussion ? h('span', { className: 'at-origin', title: t('fromDiscussion'), 'aria-hidden': 'true' }, h(Ico, { name: 'reply', size: 12 })) : null,
				h('span', { className: 'at-num' }, '작업 #' + no),
				h(StatusPill, { t, status: card.status }),
				card.irreversible ? h('span', { className: 'at-blocked', title: t('irreversibleBadge') }, t('irreversibleBadge')) : null,
				blocked ? h('span', { className: 'at-blocked' }, h(Ico, { name: 'block', size: 12 }), t('blocked')) : null,
				dependencies ? h('span', { className: 'at-dep', title: dependencies }, dependencies) : null,
				h('span', { className: 'at-replies' }, replyLabel + (time ? ' · ' + time : '')),
			),
			h('div', { className: 'at-ct', title: card.title }, card.title),
			variant === 'rich' && card.summary ? h('div', { className: 'at-cs' }, card.summary) : null,
			h('div', { className: 'at-cm' },
				h('span', { className: 'at-owner' }, ownerText),
				h('span', { className: 'at-sep', 'aria-hidden': 'true' }, '·'),
				h('span', { className: 'at-exec' }, card.assignee ? h('span', { className: 'at-miniavatar', 'aria-hidden': 'true' }, String(card.assignee).slice(0, 1)) : null, execText),
				h(FollowToggle, { t, taskNo: no, following, onToggle: () => onToggleFollow(card), compact: variant === 'compact' }),
			));
		}

		function TaskGroup({ t, cards, tasks, selected, follows, onOpen, onToggleFollow }) {
			const [open, setOpen] = React.useState(false);
			if (!cards.length) return null;
			const first = cards[0];
			const rest = cards.slice(1);
			const counts = {};
			cards.forEach((card) => { counts[card.status] = (counts[card.status] ?? 0) + 1; });
			const parts = ['in_progress', 'pending_acceptance', 'pending', 'done']
				.filter((status) => counts[status])
				.map((status) => t(statusMeta(status).label) + ' ' + counts[status]);
			const blockedCount = cards.filter(isBlocked).length;
			const groupLabel = tf(t, 'groupCreated', { n: cards.length });
			const renderCard = (card) => h(TaskCard, {
				key: card.id,
				t,
				card,
				tasks,
				variant: 'rich',
				selected: selected === card.id,
				following: follows(card),
				onOpen,
				onToggleFollow,
			});
			return h('div', { className: 'at-group', role: 'group', 'aria-label': groupLabel },
				h('div', { className: 'at-grouphead' },
					h('span', { className: 'at-groupicon', 'aria-hidden': 'true' }, h(Ico, { name: 'layers' })),
					h('span', { className: 'at-grouptitle' }, groupLabel),
					h('span', { className: 'at-groupsummary' }, parts.join(' · ') + (blockedCount ? ' · ' + tf(t, 'groupBlocked', { n: blockedCount }) : '')),
				),
				renderCard(first),
				!open && rest.length ? h('button', { className: 'at-groupmore', type: 'button', 'aria-expanded': false, onClick: () => setOpen(true) },
					h('span', { className: 'at-morelabel' }, tf(t, 'groupMore', { n: rest.length })),
					h('span', { className: 'at-morelist' }, rest.slice(0, 3).map((card) => '#' + taskNo(card) + ' ' + firstSentence(card.title)).join(' · '))) : null,
				open ? rest.map(renderCard) : null,
				open && rest.length ? h('button', { className: 'at-groupmore', type: 'button', 'aria-expanded': true, onClick: () => setOpen(false) },
					h('span', { className: 'at-morelabel' }, tf(t, 'groupLess', { n: rest.length }))) : null,
			);
		}

		function StreamMessage({ t, item, data, tasks, selected, follows, highlight, onOpenProfile, onChat, onOpen, onToggleFollow }) {
			const author = item.author ?? {};
			// 结构化判定：kind 是权威字段；显示名回退只兼容旧账本流。
			const human = author.kind === 'human' || (author.kind === undefined && agentFor(data, author.name) === null && author.name === t('you'));
			const agent = agentFor(data, author.name);
			const cards = (item.taskIds ?? []).map((id) => tasks.find((task) => task.id === id)).filter(Boolean);
			return h('article', { className: cx('at-msg', human && 'at-msg-human', highlight && 'at-msg-highlight') },
				h(Avatar, { name: author.name ?? (human ? t('you') : '?'), human }),
				h('div', { className: 'at-msgb' },
					h('div', { className: 'at-msgh' },
						// 消息作者名打开成员资料，旁边的「直接对话」打开会话。
						agent ? h('button', { className: 'at-agentname', type: 'button', onClick: () => onOpenProfile(agent), title: agent.name }, author.name ?? '—')
							: h('b', null, author.name ?? '—'),
						agent ? h('span', { className: 'at-role' }, agent.role) : null,
						h('time', { dateTime: iso(item.at) }, fmtTime(item.at)),
						// 私信直达：Human 的话经同一通道写入该成员会话（原生会话只读）。
						agent && onChat ? h('button', { className: 'at-workspacebtn', type: 'button', title: t('routingHint'), onClick: () => onChat(agent) }, t('agentChat')) : null,
					),
					h('div', { className: 'at-msgt' }, item.body),
					Array.isArray(item.attachments) && item.attachments.length > 0 ? h(MessageAttachments, { item }) : null,
					cards.length ? h(TaskGroup, { t, cards, tasks, selected, follows, onOpen, onToggleFollow }) : null,
				));
		}

		/** #65：主对话消息里的图片（缩略图，点开看原图）与文件（点击下载）；按账本 seq + 序号读回。 */
		function MessageAttachments({ item }) {
			const src = (index) => '/ai-team/api/attachments/content?' + new URLSearchParams({ project: item.projectId ?? '', seq: String(item.seq), index: String(index) }).toString();
			return h('div', { className: 'at-msgfiles' }, item.attachments.map((block, index) => block.type === 'image'
				? h('a', { key: index, className: 'at-msgimg', href: src(index), target: '_blank', rel: 'noopener', title: block.attachment?.name ?? '' },
					h('img', { src: src(index), alt: block.attachment?.name ?? '', loading: 'lazy', width: block.attachment?.width, height: block.attachment?.height }))
				: h('a', { key: index, className: 'at-msgfile', href: src(index), download: block.attachment?.name ?? 'file' },
					h(Ico, { name: 'file' }),
					h('span', { className: 'at-attachname' }, block.attachment?.name ?? 'file'),
					h('span', { className: 'at-attachsize' }, fmtBytes(block.attachment?.bytes)))));
		}

		function ToastStack({ t, toasts, onClose }) {
			if (toasts.length === 0) return null;
			return h('div', { className: 'at-toaststack', role: 'status', 'aria-live': 'polite' },
				toasts.map((toast) => h(ToastRow, { key: toast.id, toast, t, onClose })));
		}

		/** One toast row owning its own expiry timer (cleared on unmount). */
		function ToastRow({ t, toast, onClose }) {
			React.useEffect(() => {
				const timer = setTimeout(() => onClose(toast.id), 7000);
				return () => clearTimeout(timer);
			}, []);
			return h('div', { className: 'at-toast' },
				h('span', { className: 'at-toasticon', 'aria-hidden': 'true' }, h(Ico, { name: 'inbox', size: 13 })),
				h('span', { className: 'at-toasttext' }, toast.text),
				h('button', { className: 'at-toastclose', type: 'button', 'aria-label': t('notifyClose'), onClick: () => onClose(toast.id) }, '×'));
		}

		/** 模态栈：多模态同开时只有栈顶响应 Escape（后开先关）。 */
		const MODAL_STACK = [];

		/**
		 * Shared modal backdrop: Escape closes the TOP modal only, Tab stays
		 * inside the dialog. Module-level so React sees a stable component
		 * type across renders.
		 */
		function ModalBack({ onClose, children }) {
			const backRef = React.useRef(null);
			const onCloseRef = React.useRef(onClose);
			onCloseRef.current = onClose;
			React.useEffect(() => {
				const modalId = Symbol('at-modal');
				MODAL_STACK.push(modalId);
				const onKey = (event) => {
					if (event.defaultPrevented) return;
					// 非栈顶（被更晚打开的模态覆盖）时让位：Escape/Tab 都不处理。
					if (MODAL_STACK[MODAL_STACK.length - 1] !== modalId) return;
					if (event.key === 'Escape') {
						event.preventDefault();
						event.stopPropagation();
						onCloseRef.current();
						return;
					}
					if (event.key !== 'Tab' || !backRef.current) return;
					const focusables = backRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
					if (focusables.length === 0) {
						event.preventDefault();
						return;
					}
					const first = focusables[0];
					const last = focusables[focusables.length - 1];
					if (event.shiftKey && document.activeElement === first) {
						event.preventDefault();
						last.focus();
					} else if (!event.shiftKey && document.activeElement === last) {
						event.preventDefault();
						first.focus();
					}
				};
				window.addEventListener('keydown', onKey);
				return () => {
					window.removeEventListener('keydown', onKey);
					const index = MODAL_STACK.indexOf(modalId);
					if (index >= 0) MODAL_STACK.splice(index, 1);
				};
			}, []);
			return h('div', { className: 'at-modalback', ref: backRef }, children);
		}

		function WorkspaceDirectoryBrowser({ t, service, initialPath, onPick, onClose }) {
			const [request, setRequest] = React.useState({ path: initialPath });
			const [listing, setListing] = React.useState(null);
			const [error, setError] = React.useState('');
			const [loading, setLoading] = React.useState(true);
			const [folderName, setFolderName] = React.useState(null);
			const [folderError, setFolderError] = React.useState('');
			const [creating, setCreating] = React.useState(false);
			const closeButton = React.useRef(null);
			const pendingFolder = React.useRef(null);
			React.useEffect(() => {
				const previous = document.activeElement;
				closeButton.current?.focus({ preventScroll: true });
				return () => {
					pendingFolder.current = null;
					previous?.focus?.({ preventScroll: true });
				};
			}, []);
			React.useEffect(() => {
				const controller = new AbortController();
				const { signal } = controller;
				const load = async () => {
					try {
						const result = await service.listDirectory(request.path, signal);
						if (!signal.aborted) setListing(result);
					} catch (cause) {
						if (!signal.aborted) setError(cause?.message ?? String(cause));
					} finally {
						if (!signal.aborted) setLoading(false);
					}
				};
				void load();
				return () => controller.abort();
			}, [request, service]);
			const browse = (path) => {
				setLoading(true);
				setError('');
				setFolderName(null);
				setFolderError('');
				setRequest({ path });
			};
			const canCreate = typeof service.createDirectory === 'function' && Boolean(listing?.path) && !loading && !error;
			const busy = loading || creating;
			const close = () => { if (!pendingFolder.current) onClose(); };
			const cancelFolder = () => {
				setFolderName(null);
				setFolderError('');
			};
			async function createFolder(event) {
				event.preventDefault();
				const name = folderName?.trim();
				if (!canCreate || !name || pendingFolder.current) return;
				const pending = {};
				pendingFolder.current = pending;
				setCreating(true);
				setFolderError('');
				try {
					const path = await service.createDirectory(listing.path, name);
					if (pendingFolder.current === pending) onPick(path);
				} catch (cause) {
					if (pendingFolder.current === pending) setFolderError(cause?.message ?? String(cause));
				} finally {
					if (pendingFolder.current === pending) {
						pendingFolder.current = null;
						setCreating(false);
					}
				}
			}
			const parentPath = listing?.crumbs?.at(-2)?.path;
			return h(ModalBack, { onClose: close },
				h('div', { className: 'at-modal at-directory-picker', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('workspaceBrowseTitle') },
					h('h2', { className: 'at-modaltitle' }, t('workspaceBrowseTitle')),
					h('div', { className: 'at-modalactions' },
						h('button', { ref: closeButton, className: 'at-btn', type: 'button', disabled: creating, onClick: close }, t('cancel')),
						h('button', { className: 'at-btn at-btn-primary', type: 'button', disabled: busy || !listing?.path || Boolean(error), onClick: () => onPick(listing.path) }, t('workspaceBrowseChoose'))),
					h('div', { className: 'at-directory-nav' },
						h('button', { className: 'at-btn', type: 'button', disabled: busy, onClick: () => browse(undefined) }, t('workspaceBrowseHome')),
						h('button', { className: 'at-btn', type: 'button', disabled: busy || !parentPath, onClick: () => browse(parentPath) }, t('workspaceBrowseParent')),
						canCreate && folderName === null ? h('button', { className: 'at-btn', type: 'button', onClick: () => setFolderName('') }, t('workspaceNewFolder')) : null),
					listing?.path ? h('div', { className: 'at-modalmeta at-directory-path' }, listing.path) : null,
					loading ? h('div', { className: 'at-modalmeta', role: 'status' }, t('loading')) : null,
					error ? h('div', { className: 'at-modalerror at-directory-path', role: 'alert' }, tf(t, 'workspaceBrowseError', { message: error })) : null,
					canCreate && folderName !== null ? h('form', { className: 'at-field', onSubmit: createFolder, 'aria-busy': creating },
						h('label', { className: 'at-field' }, t('workspaceFolderName'),
							h('input', { autoFocus: true, value: folderName, disabled: creating, onChange: (event) => setFolderName(event.target.value) })),
						folderError ? h('div', { className: 'at-modalerror at-directory-path', role: 'alert' }, tf(t, 'workspaceCreateFolderError', { message: folderError })) : null,
						h('div', { className: 'at-modalactions' },
							h('button', { className: 'at-btn', type: 'button', disabled: creating, onClick: cancelFolder }, t('workspaceCancelFolder')),
							h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: creating || !folderName.trim() }, t('workspaceCreateFolder')))) : null,
					h('div', { className: 'at-directory-list', 'aria-busy': loading },
						(listing?.entries ?? []).map(({ name, path }) =>
							h('button', { className: 'at-btn', key: path, title: name, type: 'button', disabled: busy, onClick: () => browse(path) }, name))),
					!loading && !error && listing?.entries?.length === 0 ? h('p', { className: 'at-modalmeta' }, t('workspaceBrowseEmpty')) : null,
					listing?.truncated ? h('p', { className: 'at-modalmeta' }, t('workspaceBrowseTruncated')) : null));
		}

		const emptyBlueprintOpportunity = () => ({ kind: '', work: '', minutes: '', perWeek: '' });
		const emptyBlueprintIntake = () => ({ business: '', humanWork: '', weeklyHours: '', opportunities: [emptyBlueprintOpportunity()] });

		function BlueprintIntake({ t, intake, onChange, useCases }) {
			const field = (label, value, update, options = {}) => h('label', { className: 'at-field' },
				h('span', null, t(label)), h('input', { ...options, value, required: true, onChange: (event) => update(event.target.value) }));
			const set = (key, value) => onChange({ ...intake, [key]: value });
			const updateOpportunity = (index, key, value) => set('opportunities', intake.opportunities.map((item, i) => i === index ? { ...item, [key]: value } : item));
			return h('div', { className: 'at-blueprint-fields' },
				field('blueprintBusiness', intake.business, (value) => set('business', value), { maxLength: 240 }),
				field('blueprintHumanWork', intake.humanWork, (value) => set('humanWork', value), { maxLength: 240 }),
				field('blueprintHours', intake.weeklyHours, (value) => set('weeklyHours', value), { type: 'number', min: 0.1, max: 168, step: 'any' }),
				intake.opportunities.map((item, index) => h('fieldset', { key: index, className: 'at-pane' },
					h('legend', null, t(index === 0 ? 'blueprintWork' : 'blueprintAddOption')),
					h('label', { className: 'at-field' }, h('span', null, t('blueprintKind')),
						h('select', { required: true, value: item.kind, onChange: (event) => updateOpportunity(index, 'kind', event.target.value) },
							h('option', { value: '' }, t('blueprintKind')),
							useCases.map((entry) => h('option', {
								key: entry.id, value: entry.id,
								disabled: intake.opportunities.some((other, i) => i !== index && other.kind === entry.id),
							}, entry.name)))),
					field('blueprintWork', item.work, (value) => updateOpportunity(index, 'work', value), { maxLength: 160 }),
					h('div', { className: 'at-fieldrow' },
						field('blueprintManual', item.minutes, (value) => updateOpportunity(index, 'minutes', value), { type: 'number', min: 0.1, step: 'any' }),
						field('blueprintFrequency', item.perWeek, (value) => updateOpportunity(index, 'perWeek', value), { type: 'number', min: 0.01, step: 'any' })),
				index > 0 ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => set('opportunities', intake.opportunities.filter((_, i) => i !== index)) }, t('blueprintRemoveOption')) : null)),
				intake.opportunities.length < useCases.length ? h('button', {
					className: 'at-btn', type: 'button', onClick: () => set('opportunities', [...intake.opportunities, emptyBlueprintOpportunity()]),
				}, t('blueprintAddOption')) : null);
		}

		function BlueprintRunDialog({ t, progress, pmoAuto, stopped, decisionPending, onClose, onCommand, onTask, onInbox }) {
			const [sample, setSample] = React.useState('');
			const [minutes, setMinutes] = React.useState('');
			const [humanMinutes, setHumanMinutes] = React.useState('');
			const [adjustment, setAdjustment] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const [error, setError] = React.useState('');
			const submitting = React.useRef(false);
			const { stage, taskId, measurement, repeatsSample, samplePrepared, roleReviewed, confirmation } = progress;
			const start = ['sample', 'improve', 'rerun'].includes(stage);
			const collectSample = start && !samplePrepared && (!pmoAuto || stage !== 'rerun');
			const autoReview = pmoAuto && roleReviewed;
			const collectTime = stage === 'measure' && progress.humanMinutes === null;
			let action = null;
			if (start && !pmoAuto) action = { command: 'start', label: repeatsSample ? 'blueprintRerun' : 'blueprintStart' };
			if (collectSample && pmoAuto) action = { command: 'prepare', label: stage === 'improve' ? 'blueprintSaveAdjustment' : repeatsSample ? 'blueprintRerun' : 'blueprintSaveSample', evidenceOnly: true };
			if (stage === 'measure' && !autoReview) action = { command: 'measure', label: 'blueprintMeasure' };
			if (collectTime && autoReview) action = { command: 'recordTime', label: 'blueprintSaveTime', evidenceOnly: true };
			if (stage === 'expand' && !pmoAuto) action = { command: 'expand', label: 'blueprintExpand' };
			const disabled = busy || (!action?.evidenceOnly && (decisionPending || (start && stopped)));
			async function submit(event) {
				event.preventDefault();
				if (!action || submitting.current || disabled) return;
				submitting.current = true;
				setBusy(true);
				setError('');
				try {
					const input = { taskId };
					if (start) {
						if (collectSample) Object.assign(input, repeatsSample ? { adjustment: adjustment.trim() } : { sample: sample.trim(), manualMinutes: Number(minutes) });
					} else if (stage === 'measure') {
						if (collectTime) input.humanMinutes = Number(humanMinutes);
						if (!autoReview) input.confirmed = true;
					} else {
						input.confirmed = true;
					}
					await onCommand('project.blueprint.' + action.command, input);
					setSample('');
					setMinutes('');
					setAdjustment('');
					setHumanMinutes('');
				} catch (err) {
					setError(err?.message ?? String(err));
				} finally {
					submitting.current = false;
					setBusy(false);
				}
			}
			return h(ModalBack, { onClose: () => { if (!submitting.current) onClose(); } },
				h('form', { className: 'at-modal at-blueprint-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('blueprintTitle'), onSubmit: submit },
					h('h2', { className: 'at-modaltitle' }, t('blueprintTitle')),
					h('div', { className: 'at-modalactions' },
						h('button', { className: 'at-btn', type: 'button', disabled: busy, onClick: onClose }, t('close')),
						action ? h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled }, t(busy ? 'saving' : action.label)) : null),
					error ? h('div', { className: 'at-modalerror', role: 'alert' }, error) : null,
					h('div', { className: 'at-blueprint-fields' },
						decisionPending ? h('button', { className: 'at-btn', type: 'button', onClick: onInbox }, t('blueprintDecision')) : null,
						stopped && start ? h('p', { role: 'status' }, t('blueprintPaused')) : null,
						collectSample && !repeatsSample ? h('div', { className: 'at-blueprint-fields' },
							h('h3', { className: 'at-panetitle' }, 'START HERE FIRST'), h('p', null, progress.startHere),
							h('label', { className: 'at-field' }, t('blueprintManual'), h('input', { type: 'number', min: 0.1, max: 10080, step: 'any', required: true, value: minutes, onChange: (event) => setMinutes(event.target.value) })),
							h('label', { className: 'at-field' }, t('blueprintSample'), h('textarea', { required: true, maxLength: 8000, rows: 5, value: sample, placeholder: t('blueprintSampleHint'), onChange: (event) => setSample(event.target.value) }))) : null,
						start && samplePrepared ? h('p', { role: 'status' }, t('blueprintPrepared')) : null,
						stage === 'working' ? h('p', { role: 'status' }, t('blueprintRunning')) : null,
						confirmation ? h('p', { role: 'status' }, t('blueprintDraftConfirmed')) : null,
						collectTime ? h('label', { className: 'at-field' }, t('blueprintHumanMinutes'),
							h('input', { type: 'number', min: 0, max: 10080, step: 'any', required: true, value: humanMinutes, onChange: (event) => setHumanMinutes(event.target.value) })) : null,
						stage === 'measure' && !collectTime ? h('p', null, tf(t, 'blueprintTimeRecorded', { minutes: progress.humanMinutes })) : null,
						measurement ? h('strong', null, tf(t, 'blueprintMeasured', { minutes: measurement.savedPerWeek })) : null,
						stage === 'expand' ? h('p', null, t(pmoAuto ? 'blueprintAutoAdvance' : 'blueprintExpandHint')) : null,
						start && repeatsSample ? h('div', { className: 'at-blueprint-fields' },
							h('p', null, t(stage === 'improve' ? (progress.needsRoleReview ? 'blueprintReviewGap' : 'blueprintImprove') : 'blueprintRerunHint')),
							collectSample ? h('label', { className: 'at-field' }, t('blueprintAdjustment'), h('textarea', {
								rows: 2, maxLength: 500, required: stage === 'improve', value: adjustment, onChange: (event) => setAdjustment(event.target.value),
							})) : null) : null,
						stage === 'complete' ? h('p', null, t('blueprintComplete')) : null,
						taskId ? h('button', { className: 'at-btn', type: 'button', onClick: () => onTask(taskId) }, t('taskDetail')) : null,
						h('details', null, h('summary', null, t('blueprintDocument')), h('pre', { className: 'at-blueprint-doc' }, progress.markdown)))));
		}

		const BLUEPRINT_PHASES = ['blueprintPhaseSample', 'blueprintPhaseWork', 'blueprintPhaseReview', 'blueprintPhaseMeasure', 'blueprintPhaseExpand'];

		function BlueprintProcess({ t, progress, task, agents, stopped, pmoAuto, decision, onManage, onTask, onInbox, onAgent }) {
			const { stage, samplePrepared, roleReviewed, confirmation, humanMinutes, manualMinutes } = progress;
			const reviewing = task?.status === 'pending_acceptance';
			const responsible = reviewing && task.qaRequired
				? agents.find((agent) => agent.qa)
				: agents.find((agent) => agent.id === (reviewing ? task?.ownerId : task?.assigneeId));
			let phase = 0;
			let next = t(samplePrepared ? 'blueprintPrepared' : progress.repeatsSample ? 'blueprintRerunHint' : 'blueprintSampleNeeded');
			let action = samplePrepared ? 'blueprintTitle' : progress.repeatsSample ? 'blueprintRerun' : 'blueprintSaveSample';
			let onAction = onManage;
			if (stage === 'working') {
				phase = reviewing ? 2 : 1;
				next = reviewing ? tf(t, 'blueprintReviewBy', { name: responsible?.name ?? task?.owner ?? t('owner') }) : tf(t, 'blueprintWorkBy', { name: task?.assignee ?? t('executor') });
				action = 'taskDetail';
				onAction = onTask;
				if (responsible?.status === 'failed') {
					next = tf(t, 'blueprintActorFailed', { name: responsible.name });
					action = 'blueprintViewMember';
					onAction = () => onAgent(responsible);
				}
			} else if (stage === 'measure') {
				phase = 3;
				next = t(humanMinutes === null ? 'blueprintTimeNeeded' : 'blueprintTimeQueued');
				action = pmoAuto && roleReviewed ? (humanMinutes === null ? 'blueprintSaveTime' : 'blueprintViewRecord') : 'blueprintMeasure';
			} else if (stage === 'improve') {
				phase = 3;
				next = t(progress.needsRoleReview ? 'blueprintReviewGap' : 'blueprintImprove');
				action = 'blueprintSaveAdjustment';
			} else if (stage === 'expand' || stage === 'rerun') {
				phase = 4;
				next = t(pmoAuto ? 'blueprintAutoAdvance' : 'blueprintHumanAdvance');
				action = pmoAuto ? 'blueprintViewRecord' : stage === 'expand' ? 'blueprintExpand' : 'blueprintRerun';
			} else if (stage === 'complete') {
				phase = BLUEPRINT_PHASES.length;
				next = t('blueprintComplete');
				action = 'blueprintViewRecord';
			}
			if (task?.qaRequired && stage !== 'complete') phase = 4;
			if (stopped && stage !== 'complete') next = t('blueprintPaused');
			if (decision) {
				next = decision.ref?.title || t('blueprintDecision');
				action = 'blueprintDecision';
				onAction = onInbox;
			}
			const measured = progress.measurement ?? progress.v1Measurement;
			const evidence = [
				manualMinutes === null ? '' : tf(t, 'blueprintBaselineProof', { minutes: manualMinutes }),
				confirmation ? t('blueprintDraftConfirmed') : '',
				task?.qaChecklist?.length ? tf(t, 'blueprintReviewProof', { done: task.qaChecks?.length ?? 0, total: task.qaChecklist.length }) : '',
				measured ? tf(t, 'blueprintMeasured', { minutes: measured.savedPerWeek }) : '',
			].filter(Boolean).join(' · ');
			return h('section', { className: 'at-blueprint-process', 'aria-label': t('blueprintProcessTitle') },
				h('div', { className: 'at-blueprint-process-head' },
					h('strong', { className: 'at-blueprint-process-title' }, t('blueprintProcessTitle')),
					h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onAction, 'data-blueprint-action': action }, t(action))),
				h('ol', { className: 'at-blueprint-process-steps' }, BLUEPRINT_PHASES.map((key, index) => h('li', {
					key, 'data-state': index < phase ? 'done' : 'planned', 'aria-current': index === phase ? 'step' : undefined,
				}, t(key)))),
				h('div', { 'aria-live': 'polite' },
					h('span', { className: 'at-blueprint-process-next', title: next }, next),
					h('small', { className: 'at-blueprint-process-evidence', title: evidence }, evidence)));
		}

		/**
		 * 自绘确认/输入对话框（替代原生 confirm/prompt）：confirm 布尔、
		 * prompt 文本、choice 选项。模块级组件 + 调用方自增 key 保证每次
		 * 新对话框重建（输入初始值生效）。
		 */
		function WorkbenchDialog({ t, dialog, onDismiss }) {
			const [value, setValue] = React.useState(dialog.value ?? '');
			const settle = (result) => {
				// 先关框再 resolve：resolve 触发的后续异步命令不应阻断关框。
				onDismiss();
				dialog.resolve(result);
			};
			const cancel = () => settle(dialog.mode === 'confirm' ? false : null);
			const submit = () => settle(dialog.mode === 'confirm' ? true : value.trim());
			// optional 语义：理由类输入允许留空（placeholder 已声明「可留空」）。
			const canSubmit = dialog.mode === 'confirm' || dialog.optional === true || value.trim() !== '';
			return h(ModalBack, { onClose: cancel },
				h('div', {
					className: 'at-modal',
					role: 'dialog',
					'aria-modal': 'true',
					'aria-label': dialog.title,
					onKeyDown: (event) => {
						// 三模式统一：Enter=确认（与原生 prompt 风格一致）。
						if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA' && canSubmit) {
							event.preventDefault();
							submit();
						}
					},
				},
					h('h2', { className: 'at-modaltitle' }, dialog.title),
					dialog.body ? h('p', { className: 'at-modalmeta' }, dialog.body) : null,
					dialog.mode === 'prompt'
						? h('input', {
							value,
							onChange: (event) => setValue(event.target.value),
							placeholder: dialog.placeholder ?? '',
							autoFocus: true,
						})
						: null,
					dialog.mode === 'choice'
						? h('select', { value, onChange: (event) => setValue(event.target.value), autoFocus: true },
							(dialog.options ?? []).map((option) => h('option', { key: option, value: option }, option)))
						: null,
					h('div', { className: 'at-modalactions' },
						h('button', { className: 'at-btn', type: 'button', onClick: cancel }, t('cancel')),
						h('button', { className: 'at-btn at-btn-primary', type: 'button', onClick: submit, disabled: !canSubmit, autoFocus: dialog.mode === 'confirm' }, t('dialogConfirm')))));
		}

		function EmptyState({ t, icon, title, body, action, compact }) {
			return h('div', { className: cx('at-empty', compact && 'at-empty-compact'), role: 'status' },
				icon ? h('span', { className: 'at-emptyicon', 'aria-hidden': 'true' }, h(Ico, { name: icon, size: 28 })) : null,
				h('div', { className: 'at-emptytitle' }, title),
				body ? h('div', { className: 'at-emptybody' }, body) : null,
				action ? h('button', { className: 'at-btn', type: 'button', onClick: action.onClick }, action.label) : null);
		}

		function BoardColumn({ t, status, items, tasks, selected, follows, doneOpen, onToggleDone, onOpen, onToggleFollow }) {
			const meta = statusMeta(status);
			const isDone = status === 'done';
			const shown = isDone && !doneOpen ? [] : items;
			return h('section', { className: cx('at-col', 'at-col-' + status), role: 'group', 'aria-label': tf(t, 'columnAria', { title: t(meta.label), n: items.length }) },
				h('div', { className: 'at-colhead' },
					h('span', { className: 'at-coltitle' }, t(meta.label)),
					h('span', { className: 'at-colcount' }, items.length),
					isDone && items.length ? h('button', { className: 'at-coltoggle', type: 'button', 'aria-expanded': doneOpen, onClick: onToggleDone }, doneOpen ? t('collapseDone') : t('expandDone')) : null,
				),
				!items.length ? h('div', { className: 'at-colempty' }, t('emptyColumn')) : null,
				shown.map((card) => h(TaskCard, {
					key: card.id,
					t,
					card,
					tasks,
					variant: 'board',
					selected: selected === card.id,
					following: follows(card),
					onOpen,
					onToggleFollow,
				})));
		}

		function Board({ t, tasks, selected, follows, doneOpen, onToggleDone, onOpen, onToggleFollow, filter, onClearFilter, q1Extra, onBackMain, onOpenInbox, humanId }) {
			const filtered = (filter === 'all' ? tasks : tasks.filter((task) => matchesFilter(task, filter, humanId)))
				.slice()
				.sort((left, right) => (right.number ?? 0) - (left.number ?? 0));
			const filterName = filter === 'all' ? '' : t(STATUS[filter]?.label ?? QUADRANTS.find((quadrant) => quadrant.key === filter)?.name ?? 'q4Title');
			const bar = filter === 'all' ? null : h('div', { className: 'at-boardbar', role: 'status' },
				h('span', { className: 'at-filterchip' }, tf(t, 'filterLabel', { name: filterName }) + ' · ' + tf(t, 'itemCount', { n: filtered.length })),
				q1Extra > 0 ? h('span', { className: 'at-filternote' }, tf(t, 'filterInboxExtra', { n: q1Extra })) : null,
				h('button', { className: 'at-btn at-btn-quiet at-filterclear', type: 'button', onClick: onClearFilter }, t('filterClear')));
			if (!filtered.length) {
				return h('div', { className: 'at-boardwrap', role: 'tabpanel', id: 'at-panel-board', 'aria-labelledby': 'at-tab-board' },
					bar,
					filter === 'all'
						? h(EmptyState, {
							t,
							icon: 'board',
							title: t('emptyBoardTitle'),
							body: t('emptyBoardBody'),
							action: { label: t('emptyBoardAction'), onClick: onBackMain },
						})
						: filter === 'q1' && q1Extra > 0
							? h(EmptyState, {
								t,
								icon: 'inbox',
								title: tf(t, 'filterInboxTitle', { n: q1Extra }),
								body: t('filterInboxBody'),
								action: { label: t('filterInboxAction'), onClick: onOpenInbox },
							})
							: h(EmptyState, {
								t,
								icon: 'board',
								title: t('filteredEmptyTitle'),
								body: t('filteredEmptyBody'),
								action: { label: t('filterClear'), onClick: onClearFilter },
							}));
			}
			return h('div', { className: 'at-boardwrap', role: 'tabpanel', id: 'at-panel-board', 'aria-labelledby': 'at-tab-board' },
				bar,
				h('div', { className: 'at-board' }, ['pending', 'in_progress', 'pending_acceptance', 'done'].map((status) => h(BoardColumn, {
					key: status,
					t,
					status,
					items: filtered.filter((task) => task.status === status),
					tasks,
					selected,
					follows,
					doneOpen: doneOpen,
					onToggleDone,
					onOpen,
					onToggleFollow,
				}))));
		}

		function ProjectRow({ t, project, active, onSelect }) {
			const onKeyDown = (event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					onSelect(project);
					return;
				}
				if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
				event.preventDefault();
				const nodes = Array.from(event.currentTarget.parentElement.querySelectorAll('[role="treeitem"]'));
				const index = nodes.indexOf(event.currentTarget);
				const next = nodes[index + (event.key === 'ArrowDown' ? 1 : -1)];
				if (next) next.focus();
			};
			return h('div', {
				className: cx('at-prow', active && 'at-on'),
				role: 'treeitem',
				'aria-level': 1,
				'aria-selected': Boolean(active),
				tabIndex: 0,
				title: project.name,
				onClick: () => onSelect(project),
				onKeyDown,
			},
			h('span', { className: 'at-hash', 'aria-hidden': 'true' }, '#'),
			h('span', { className: 'at-prowtitle' }, project.name));
		}

		function AgentRow({ t, agent, onAgentMore, onAgentChat }) {
			const statusText = t(AGENT_STATUS[agent.status] ?? 'agentIdle');
			const config = agent.config ?? null;
			const model = config?.model ? config.model : t('agentDefaultModel');
			const context = Number.isFinite(config?.contextWindow) ? ' · ctx ' + Math.round(config.contextWindow / 1000) + 'k' : '';
			const version = Number.isFinite(agent.configVersion) && agent.configVersion > 0 ? ' · v' + agent.configVersion : '';
			const failure = agent.status === 'failed' ? (agent.lastFailure ?? null) : null;
			return h('div', { className: 'at-agent at-agent-session', role: 'listitem' },
				h('button', {
					className: 'at-agentmain',
					type: 'button',
					'aria-label': tf(t, 'agentOpen', { name: agent.name }),
					onClick: () => onAgentChat(agent),
				},
					h('span', { className: 'at-dot at-dot-' + (agent.status ?? 'idle'), 'aria-hidden': 'true' }),
					h(Avatar, { name: agent.name, size: 30 }),
					h('span', { className: 'at-agentmeta' },
						h('span', { className: 'at-agentname', title: agent.name }, agent.name),
						h('span', { className: 'at-agentrole', title: agent.role ?? '' },
							agent.role ?? '',
							agent.qa ? h('span', { className: 'at-qabadge' }, 'QA') : null),
						h('span', {
							className: 'at-agentconfig',
							title: [model + context + version, failure ? tf(t, 'agentFailure', { category: failure.category, n: failure.attempt }) : ''].filter(Boolean).join(' · '),
						},
							h('span', null, model + context + version),
							failure ? h('span', { className: 'at-agentfail' }, t('agentFailureShort')) : null))),
				h('span', { className: 'at-sr' }, statusText),
				h('button', {
					className: 'at-agentmore',
					type: 'button',
					'aria-label': t('moreActions'),
					title: t('moreActions'),
					onClick: () => onAgentMore(agent),
				}, '⋯'));
		}

		function TeamPulse({ t, agents, tasks, onOpen, onCancelAllPending, cancelBusy }) {
			const active = tasks.filter((task) => ['pending', 'in_progress', 'pending_acceptance'].includes(task.status));
			const pendingTasks = tasks.filter((task) => task.status === 'pending');
			const running = agents.filter((agent) => agent.status === 'running');
			const starting = active.length === 0 && tasks.length === 0 && running.length > 0;
			if (active.length === 0 && !starting) return null;
			const counts = { in_progress: 0, pending: 0, pending_acceptance: 0 };
			for (const task of active) counts[task.status] += 1;
			const summary = [
				counts.in_progress ? `${counts.in_progress} ${t('stInProgress')}` : '',
				counts.pending ? `${counts.pending} ${t('stPending')}` : '',
				counts.pending_acceptance ? `${counts.pending_acceptance} ${t('stPendingAcceptance')}` : '',
			].filter(Boolean).join(' · ');
			return h('section', { className: 'at-teampulse', 'aria-label': t('teamPulseTitle') },
				h('div', { className: 'at-teampulsehead' },
					h('span', { className: 'at-teampulsetitle' }, t('teamPulseTitle')),
					h('span', { className: 'at-teampulsecount' }, summary || t('teamPulseWorking')),
					// P1b：批量取消——Human 无需逐卡点开（用户实证的取消体验痛点）。
					pendingTasks.length > 0 && onCancelAllPending
						? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onCancelAllPending(pendingTasks), disabled: cancelBusy === true, title: t('cancelAllHint') }, cancelBusy ? t('working') : tf(t, 'cancelAllPending', { n: pendingTasks.length }))
						: null),
				active.length
				? h('div', { className: 'at-teampulselist' }, active.slice(-5).map((task) => h('button', {
						key: task.id,
						className: 'at-teampulsetask',
						type: 'button',
						onClick: () => onOpen(task),
					},
						h('span', { className: 'at-teampulseno' }, '#' + taskNo(task)),
						h('span', { className: 'at-teampulsetasktitle' }, task.title),
						h(StatusPill, { t, status: task.status }),
						h('span', { className: 'at-teampulseowner' }, task.owner ?? ''))))
					: h('div', { className: 'at-teampulsehint' }, t('teamPulseStarting')),
				running.length ? h('div', { className: 'at-teampulseagents' }, t('teamPulseAgents').replace('{names}', running.map((agent) => agent.name).join('、'))) : null);
		}

		function InboxDecision({ t, item, onSubmit }) {
			const questions = Array.isArray(item.ref?.questions) ? item.ref.questions : [];
			const [answers, setAnswers] = React.useState(() => questions.map(() => ''));
			const [note, setNote] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const setAnswer = (index, value) => setAnswers((prev) => prev.map((entry, i) => i === index ? value : entry));
			const recommendations = questions.map((question) => typeof question.recommendation === 'string' ? question.recommendation.trim() : '');
			const hasRecommendations = recommendations.some((value) => value !== '');
			const adoptAll = () => setAnswers((prev) => prev.map((entry, index) => recommendations[index] || entry));
			const complete = questions.every((question, index) => answers[index].trim() !== '');
			const submit = async () => {
				if (!complete || busy) return;
				setBusy(true);
				try {
					// R-06：可选补充说明随决策一起入 Thread/收件箱存档。
					await onSubmit(item, questions.map((question, index) => ({ id: question.id, value: answers[index].trim() })), note.trim());
				} finally {
					setBusy(false);
				}
			};
			return h('div', { className: 'at-decision' },
				hasRecommendations ? h('div', { className: 'at-decisionhead' },
					h('span', { className: 'at-decisionhint' }, t('decisionAdoptHint')),
					h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: adoptAll }, t('decisionAdoptAll'))) : null,
				h('ol', { className: 'at-inboxquestions' }, questions.map((question, index) => h('li', { key: question.id ?? index },
					h('span', { className: 'at-inboxquestion' }, question.text),
					Array.isArray(question.options) && question.options.length
						? h('select', { className: 'at-decisionselect', value: answers[index], onChange: (event) => setAnswer(index, event.target.value) },
							h('option', { value: '' }, t('decisionChoose')),
							question.options.map((option) => h('option', { key: option, value: option }, option)))
						: h('input', { className: 'at-decisioninput', value: answers[index], placeholder: question.recommendation ?? t('decisionAnswer'), onChange: (event) => setAnswer(index, event.target.value) }),
					question.recommendation ? h('div', { className: 'at-decisionrecommend' },
						h('span', null, t('decisionRecommend') + '：' + question.recommendation),
						h('button', { className: 'at-adopt', type: 'button', onClick: () => setAnswer(index, question.recommendation) }, t('decisionAdopt'))) : null))),
				h('textarea', {
					className: 'at-decisionnote',
					value: note,
					placeholder: t('decisionNotePlaceholder'),
					'aria-label': t('decisionNotePlaceholder'),
					onChange: (event) => setNote(event.target.value),
					rows: 2,
				}),
				h('button', { className: 'at-btn at-btn-primary at-btn-small', type: 'button', disabled: !complete || busy, onClick: submit }, busy ? t('saving') : t('decisionSubmit')));
		}

		/**
		 * 人员池「配置模型」：一次给选中的多位成员（在其所在的全部项目）设同一模型；单人入口也走这里（只勾那一位）。
		 * 成员资料里的单独设置照旧保留。
		 */
		function PeopleModelDialog({ t, catalog, catalogError, people, initial, onApply, onClose }) {
			const [picked, setPicked] = React.useState(() => new Set(initial));
			const [provider, setProvider] = React.useState(catalog?.defaultModel?.provider ?? '');
			const [model, setModel] = React.useState(catalog?.defaultModel?.model ?? '');
			const [effort, setEffort] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const toggle = (name) => setPicked((prev) => { const next = new Set(prev); if (next.has(name)) next.delete(name); else next.add(name); return next; });
			const apply = async () => {
				if (busy || model === '' || picked.size === 0) return;
				setBusy(true);
				try { await onApply([...picked], { provider, model, ...(effort === '' ? {} : { reasoningEffort: effort }) }); } finally { setBusy(false); }
			};
			return h(ModalBack, { onClose },
				h('div', { className: 'at-modal at-modal-wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('peopleModelTitle') },
					h('h2', { className: 'at-modaltitle' }, withIco('layers', t('peopleModelTitle'), 16)),
					h('div', { className: 'at-modalactions' },
						h('button', { className: 'at-btn', type: 'button', onClick: onClose, disabled: busy }, withIco('close', t('cancel'))),
						h('button', { className: 'at-btn at-btn-primary', type: 'button', onClick: () => void apply(), disabled: busy || model === '' || picked.size === 0, title: model === '' ? t('peopleModelNeed') : '' }, withIco('check', busy ? t('saving') : tf(t, 'peopleModelPick', { n: picked.size })))),
					h('div', { className: 'at-modalmeta' }, t('peopleModelHint')),
					h('div', { className: 'at-fieldgrid3' },
						h(ModelFields, { t, catalog, provider, effort, onEffort: setEffort, model, onProvider: setProvider, onModel: setModel, error: catalogError })),
					h('div', { className: 'at-pane' },
						h('div', { className: 'at-tcpick' },
							h('span', { className: 'at-panetitle' }, t('peopleTitle') + ' · ' + picked.size + '/' + people.length),
							h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => setPicked(new Set(people.map((p) => p.name))) }, t('peopleModelAll')),
							h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => setPicked(new Set()) }, t('peopleModelNone'))),
						h('div', { className: 'at-peoplecheck' }, people.map((person) => h('label', { key: person.name, className: 'at-checkcard' },
							h('input', { type: 'checkbox', checked: picked.has(person.name), onChange: () => toggle(person.name) }),
							h(Avatar, { name: person.name, human: false, size: 32 }),
							h('span', null, h('b', null, person.name + (person.role ? ' · ' + person.role : '')),
								h('small', null, (person.projects ?? []).map((row) => row.projectName).join('、')))))))));
		}

		/**
		 * 人员池总览（全局层，11-管理视角 §2）：按"人"聚合各项目身份。
		 * 数据 = GET /ai-team/api/people（各项目账本 members/tasks 的只读聚合）。
		 */
		function PeoplePage({ t, people, error, loading, onOpenProject, onRefresh, localNames, onOpenPerson, onChatPerson, onConfigModel, onBindAlias, aliasDraft }) {
			if (error) return h('div', { className: 'at-stream', role: 'alert' },
				h('div', { className: 'at-streaminner' }, h(EmptyState, { t, icon: 'alert', title: t('peopleTitle'), body: tf(t, 'peopleLoadFailed', { message: error }) })));
			// loading 用中心区域骨架（流内行），不用整页 Skeleton——本组件位于
			// at-center 槽位，整页骨架会嵌套出第二个工作台并干扰容器查询。
			if (loading && !people) {
				return h('div', { className: 'at-stream', role: 'status', 'aria-busy': 'true' },
					h('div', { className: 'at-streaminner' },
						h('div', { className: 'at-skel at-skel-line', style: { width: '40%' } }),
						h('div', { className: 'at-skel at-skel-line', style: { width: '70%' } }),
						h('div', { className: 'at-skel at-skel-line', style: { width: '55%' } })));
			}
			if (!people || people.length === 0) return h('div', { className: 'at-stream', role: 'region', 'aria-label': t('peopleTitle') },
				h('div', { className: 'at-streaminner' }, h(EmptyState, { t, icon: 'layers', title: t('peopleTitle'), body: t('peopleEmpty') })));
			return h('div', { className: 'at-stream', role: 'region', 'aria-label': t('peopleTitle') },
				h('div', { className: 'at-streaminner at-streamwide' },
					h('div', { className: 'at-peoplehead' },
						h('span', { className: 'at-peoplecount' }, loading ? t('loading') : tf(t, 'peopleProjects', { n: people.length })),
						onConfigModel ? h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: () => onConfigModel(people.map((person) => person.name)) }, withIco('layers', t('peopleModelBatch'), 12)) : null,
						h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onRefresh, disabled: loading }, withIco('sync', t('refresh'), 12))),
					onBindAlias ? h('details', { className: 'at-aliasbox' },
						h('summary', { className: 'at-peoplesum' }, h('span', { className: 'at-people-role' }, t('aliasTitle'))),
						h('div', { className: 'at-aliasrow' },
							h('input', { className: 'at-decisioninput', value: aliasDraft?.name ?? '', placeholder: t('aliasSourcePlaceholder'), onChange: (event) => aliasDraft.onName(event.target.value) }),
							h('span', { className: 'at-people-role' }, '→'),
							h('input', { className: 'at-decisioninput', value: aliasDraft?.target ?? '', placeholder: t('aliasTargetPlaceholder'), onChange: (event) => aliasDraft.onTarget(event.target.value) }),
							h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onBindAlias(aliasDraft?.target ?? '') }, t('aliasBind'))),
						h('div', { className: 'at-modalmeta' }, t('aliasHint'))) : null,
					h('div', { className: 'at-peoplegrid' }, people.map((person) => {
						const badges = [
							tf(t, 'peopleProjects', { n: person.projects.length }),
							tf(t, 'peopleActiveTasks', { n: person.activeTasks }),
						];
						if (person.failures > 0) badges.push(tf(t, 'peopleFailure', { n: person.failures }));
						const localHere = localNames.has(person.name);
						return h('div', { key: person.name, className: cx('at-pcard', person.failures > 0 && 'at-people-failed') },
							h('div', { className: 'at-pcardhead' },
								h(Avatar, { name: person.name, human: false, size: 40 }),
								h('span', { className: 'at-peoplename' }, person.name),
								person.role ? h('span', { className: 'at-people-role' }, person.role) : null),
							h('div', { className: 'at-peoplebadges' }, badges.join(' · ')),
							h('div', { className: 'at-peopleprojects' }, person.projects.map((row) => {
								const failed = row.lastFailure !== undefined && row.lastFailure !== null;
								return h('div', { key: row.projectId, className: 'at-peopleproject' },
									h('span', { className: 'at-peopleprojectname' }, row.projectName),
									row.talentPool
										? h('span', { className: 'at-peoplestate' }, t('talentPool'))
										: h('span', { className: 'at-peoplestate' }, t(AGENT_STATUS[row.status] ?? 'agentIdle')),
									h('span', { className: 'at-peopletasks' }, tf(t, 'peopleActiveTasks', { n: row.activeTasks })),
									failed ? h('span', { className: 'at-peoplefail', title: row.lastFailure.message ?? '' }, failureHuman(t, row.lastFailure.category)) : null,
									h('button', { className: 'at-btn at-btn-small at-iconbtn', type: 'button', title: t('peopleOpenProject'), 'aria-label': t('peopleOpenProject'), onClick: () => onOpenProject(row.projectId) }, h(Ico, { name: 'chevron', size: 12 })));
							})),
							h('div', { className: 'at-pcardfoot' },
								// R-03 入口统一：在本项目内才能直达资料/私信（跨项目先切项目）。
								localHere ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onOpenPerson(person.name) }, withIco('user', t('memberProfileTitle'), 12)) : null,
								localHere ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onChatPerson(person.name) }, withIco('reply', t('agentChat'), 12)) : null,
								onConfigModel ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onConfigModel([person.name]) }, withIco('layers', t('personModelBtn'), 12)) : null));
					}))));
		}

		/**
		 * R-01 onboarding 三步（空项目主对话内嵌）：设目录 → 认识成员 → 第一
		 * 句话。完成态存会话内，不做持久化（避免新增存储）。
		 */
		function Onboarding({ t, project, agents, onSetWorkspace, onExample }) {
			const step1Done = Boolean(project?.workspacePath);
			const step2Done = agents.length > 0;
			const step = (mark, done, label, action) => h('div', { className: cx('at-obstep', done && 'at-obdone') },
				h('span', { className: 'at-obmark', 'aria-hidden': 'true' }, done ? '✓' : mark),
				h('span', { className: 'at-oblabel' }, label),
				action ?? null);
			return h('div', { className: 'at-onboard', role: 'group', 'aria-label': t('obTitle') },
				h('div', { className: 'at-onboardtitle' }, t('obTitle')),
				step('1', step1Done, t(step1Done ? 'obStep1Done' : 'obStep1'),
					!step1Done ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onSetWorkspace }, t('workspaceChoose')) : null),
				step('2', step2Done, t('obStep2')),
				step('3', false, t('obStep3'),
					h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onExample }, t('obFill'))));
		}

		function MemberView({ t, agent, tasks, onBack, onOpenTask, onOpenChat, onOpenProfile }) {
			const recentTasks = tasks.slice().sort((left, right) => (right.number ?? 0) - (left.number ?? 0)).slice(0, 3);
			return h('div', { className: 'at-memberview' },
				h('div', { className: 'at-memberviewhead' },
					h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onBack }, '← ' + t('back')),
					h('span', { className: 'at-dot at-dot-' + (agent.status ?? 'idle'), 'aria-hidden': 'true' }),
					h('div', { className: 'at-memberviewid' },
						h('strong', null, agent.name),
						h('span', null, (agent.role ?? '') + (agent.qa ? ' · QA' : '') + ' · ' + t(AGENT_STATUS[agent.status] ?? 'agentIdle'))),
					h('div', { className: 'at-memberviewactions' },
						h('button', { className: 'at-btn at-btn-small at-btn-primary', type: 'button', onClick: () => onOpenChat(agent) }, t('agentChat')),
						h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onOpenProfile(agent) }, t('memberProfileTitle')))),
				recentTasks.length ? h('div', { className: 'at-agentbubbles', role: 'status', 'aria-label': t('memberTasks') },
					recentTasks.map((task) => h('button', {
						key: task.id,
						className: 'at-agentbubble',
						type: 'button',
						onClick: () => onOpenTask(task),
					}, h('span', { className: 'at-agentbubbleno' }, '#' + taskNo(task)), h('span', { className: 'at-agentbubbletext' }, task.title), h(StatusPill, { t, status: task.status })))) : null,
				h('div', { className: 'at-memberviewbody' },
					h('div', { className: 'at-memberviewsub' }, t('memberTasks') + ' · ' + tasks.length),
					tasks.length
						? h('div', { className: 'at-membertasklist' }, tasks.map((task) => h('button', {
							key: task.id,
							className: 'at-membertask',
							type: 'button',
							onClick: () => onOpenTask(task),
						},
							h('span', { className: 'at-membertaskno' }, '#' + taskNo(task)),
							h('span', { className: 'at-membertasktitle' }, task.title),
							h(StatusPill, { t, status: task.status }),
							h('span', { className: 'at-membertaskmeta' }, task.ownerId === agent.id ? t('taskOwner') : t('taskAssignee')))))
						: h(EmptyState, { t, title: t('memberNoTasks'), body: t('memberNoTasksBody'), compact: true })));
		}

		function LeftPanel({ t, data, projectId, scope, tab, inboxUnread, onBack, onInbox, onBoard, onPeople, peopleActive, onTeam, onProject, onNewProject, onAgentMore, onAgentChat, onAddAgent, onRecruit }) {
			const projects = data.projects.filter((project) => !project.archived);
			const activeAgents = data.agents.filter((agent) => agent.status !== 'retired');
			const talentAgents = data.agents.filter((agent) => agent.status === 'retired');
			const archived = data.projects.filter((project) => project.archived);
			const boardActive = scope === 'project' && tab === 'board';
			return h('div', null,
				h('nav', { className: 'at-nav', 'aria-label': t('navAria') },
					h('button', { className: 'at-navrow', type: 'button', onClick: onBack }, h(Ico, { name: 'back' }), h('span', null, t('navHome'))),
					h('button', {
						className: cx('at-navrow', scope === 'inbox' && 'at-on'),
						type: 'button',
						'aria-current': scope === 'inbox' ? 'page' : undefined,
						'aria-label': inboxUnread ? tf(t, 'inboxUnread', { n: inboxUnread }) : t('inbox'),
						onClick: onInbox,
					}, h(Ico, { name: 'inbox' }), h('span', null, t('inbox')), inboxUnread > 0 ? h('span', { className: 'at-count' }, inboxUnread > 99 ? '99+' : inboxUnread) : null),
					h('button', {
						className: cx('at-navrow', boardActive && 'at-on'),
						type: 'button',
						'aria-current': boardActive ? 'page' : undefined,
						onClick: onBoard,
					}, h(Ico, { name: 'board' }), h('span', null, t('board'))),
					h('button', {
						className: cx('at-navrow', peopleActive && 'at-on'),
						type: 'button',
						'aria-current': peopleActive ? 'page' : undefined,
						onClick: onPeople,
					}, h(Ico, { name: 'layers' }), h('span', null, t('people'))),
					h('button', {
						className: cx('at-navrow', scope === 'team' && 'at-on'),
						type: 'button',
						'aria-current': scope === 'team' ? 'page' : undefined,
						onClick: onTeam,
					}, h(Ico, { name: 'users' }), h('span', null, t('teamManagement'))),
				),
				h('div', { className: 'at-h' },
					h('span', null, t('projects')),
					h('button', { className: 'at-mini', type: 'button', 'aria-label': t('newProject'), title: t('newProject'), onClick: onNewProject }, h(Ico, { name: 'plus', size: 12 })),
				),
				projects.length
					? h('div', { className: 'at-tree', role: 'tree', 'aria-label': t('projectsAria') }, projects.map((project) => h(ProjectRow, {
						key: project.id,
						t,
						project,
						active: scope === 'project' && project.id === projectId,
						onSelect: onProject,
					})))
					: h('div', { className: 'at-colempty' }, t('projectEmptyTitle')),
				archived.length ? h('details', { className: 'at-archived' },
					h('summary', null, tf(t, 'archivedCount', { n: archived.length })),
					h('div', { className: 'at-tree', role: 'group', 'aria-label': t('projectsAria') }, archived.map((project) => h(ProjectRow, {
						key: project.id,
						t,
						project,
						active: false,
						onSelect: onProject,
					})))) : null,
				h('div', { className: 'at-h' },
					h('span', { title: t('agentsScope') }, t('agentsScope')),
					h('button', { className: 'at-mini', type: 'button', 'aria-label': t('addAgent'), title: t('addAgent'), onClick: onAddAgent }, h(Ico, { name: 'plus', size: 12 })),
				),
				activeAgents.length
					? h('div', { role: 'list', 'aria-label': t('agentsAria') }, activeAgents.map((agent) => h(AgentRow, { key: agent.id, t, agent, onAgentMore, onAgentChat })))
					: h('div', { className: 'at-colempty' }, t('emptyColumn')),
				talentAgents.length ? h('details', { className: 'at-archived' },
					h('summary', null, tf(t, 'talentPoolCount', { n: talentAgents.length })),
					h('div', { role: 'list', 'aria-label': t('talentPool') }, talentAgents.map((agent) => h('div', { key: agent.id, className: 'at-agent at-talented' },
						h('div', { className: 'at-agentmeta' },
							h('span', { className: 'at-agentname' }, agent.name),
							h('div', { className: 'at-agentrole' }, agent.role ?? '', agent.qa ? h('span', { className: 'at-qabadge' }, 'QA') : null)),
						h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onRecruit(agent) }, t('recruit')))))) : null);
		}

		function TeamManagementPage({ t, project, projects, agents, switching, onProject, onAdd, onAgent, onChat, onRecruit, teams, selectedTeam, onSelectTeam, error, onLoad, onCompose, onDelete }) {
			const active = agents.filter((agent) => agent.status !== 'retired');
			const retired = agents.filter((agent) => agent.status === 'retired');
			return h('div', { className: 'at-stream', role: 'region', 'aria-label': t('teamManagement') },
				h('div', { className: 'at-streaminner at-streamwide' },
					h('section', { className: 'at-pane', 'aria-labelledby': 'at-team-members' },
						h('h2', { id: 'at-team-members', className: 'at-panetitle' }, t('teamActiveProject')),
						h('label', { className: 'at-field' }, h('span', null, t('teamPickProject')),
							h('select', { value: project?.id ?? '', disabled: switching || !projects.length, onChange: (event) => {
								const next = projects.find((candidate) => candidate.id === event.target.value);
								if (next) void onProject(next);
							} }, !project ? h('option', { value: '' }, t('teamNoActiveProject')) : null,
							projects.map((candidate) => h('option', { key: candidate.id, value: candidate.id }, candidate.name)))),
						switching ? h('div', { className: 'at-modalmeta', role: 'status' }, t('loading')) : project ? h(React.Fragment, null,
							h('div', { className: 'at-tcpick' }, h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: onAdd }, withIco('plus', t('addAgent'), 12))),
							active.length ? h('div', { role: 'list', 'aria-label': t('agentsAria') }, active.map((agent) => h(AgentRow, { key: agent.id, t, agent, onAgentMore: onAgent, onAgentChat: onChat }))) : h('div', { className: 'at-modalmeta' }, t('emptyColumn')),
							retired.length ? h('details', { className: 'at-archived' },
								h('summary', null, tf(t, 'talentPoolCount', { n: retired.length })),
								retired.map((agent) => h('div', { key: agent.id, className: 'at-agent at-talented' },
									h('div', { className: 'at-agentmeta' }, h('span', { className: 'at-agentname' }, agent.name)),
									h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => onRecruit(agent) }, t('recruit'))))) : null) : null),
					h('section', { className: 'at-pane', 'aria-labelledby': 'at-team-presets' },
						h('h2', { id: 'at-team-presets', className: 'at-panetitle' }, t('teamPresets')),
						h('p', { className: 'at-modalmeta' }, t('teamPresetHint')),
						h('div', { className: 'at-tcpick' },
							h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: onCompose }, withIco('users', t('teamCompose'), 12)),
							h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: onLoad }, withIco('sync', t('refresh'), 12)),
							selectedTeam?.source === 'user' ? h('button', { className: 'at-btn at-btn-small at-btn-danger', type: 'button', onClick: () => void onDelete(selectedTeam) }, withIco('close', t('teamDelete'), 12)) : null),
						error ? h('div', { className: 'at-modalerror', role: 'alert' }, error) : null,
						teams === null ? h('div', { className: 'at-modalmeta', role: 'status' }, t('talentLoading'))
							: teams.length ? h('label', { className: 'at-field' }, h('span', null, t('projectTeam')),
								h('select', { value: selectedTeam?.id ?? '', onChange: (event) => onSelectTeam(event.target.value) },
									teams.map((team) => h('option', { key: team.id, value: team.id }, team.name + ' · ' + team.members.length)))) : h('div', { className: 'at-modalmeta' }, t('teamNoPresets')),
						selectedTeam?.description ? h('p', { className: 'at-modalmeta' }, selectedTeam.description) : null,
						selectedTeam ? h('div', { className: 'at-marketgrid', role: 'list', 'aria-label': t('teamMembers') },
							selectedTeam.members.map((member) => h('div', { key: member.id, className: 'at-talent', role: 'listitem' },
								h(TalentInfo, { t, talent: member, lead: member.id === selectedTeam.lead })))) : null)));
		}

		function ConvertForm({ t, project, task, thread, title, dod, onTitle, onDod, onCancel, onSubmit }) {
			const valid = Boolean(title.trim() && dod.trim());
			const onKeyDown = (event) => {
				if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
					event.preventDefault();
					if (valid) onSubmit();
				}
			};
			return h('form', {
				className: 'at-convert',
				role: 'dialog',
				'aria-labelledby': 'at-convert-title',
				onSubmit: (event) => { event.preventDefault(); if (valid) onSubmit(); },
				onKeyDown,
			},
			h('div', { className: 'at-converthead', id: 'at-convert-title' }, t('convertTitle')),
			h('label', { className: 'at-field' },
				h('span', null, t('titleLabel')),
				h('input', { value: title, maxLength: 80, autoFocus: true, placeholder: t('convertNamePlaceholder'), onChange: (event) => onTitle(event.target.value) })),
			h('div', { className: 'at-fieldrow' },
				h('div', { className: 'at-field' }, h('span', null, t('owner')), h('div', { className: 'at-staticfield', title: project?.owner ?? t('unassigned') }, project?.owner ?? t('unassigned'))),
				h('div', { className: 'at-field' }, h('span', null, t('executor')), h('div', { className: 'at-staticfield' }, t('unassigned')))),
			h('label', { className: 'at-field' },
				h('span', null, t('convertDod')),
				h('textarea', { value: dod, rows: 3, placeholder: t('convertDodPlaceholder'), onChange: (event) => onDod(event.target.value) })),
			h('div', { className: 'at-context' }, tf(t, 'convertContext', { n: taskNo(task), m: thread?.entries?.length ?? 0 })),
			h('div', { className: 'at-convertfoot' },
				h('button', { className: 'at-btn', type: 'button', onClick: onCancel }, t('convertCancel')),
				h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: !valid }, t('convertSubmit'))));
		}

		function AcceptancePanel({ t, task, checked, onChecked, checks, onCheck, onAccept, onChanges }) {
			const submission = task.submission ?? null;
			const evidence = Array.isArray(submission?.evidence) ? submission.evidence : [];
			return h('section', { className: 'at-accept', 'aria-labelledby': 'at-accept-title' },
				h('div', { className: 'at-accepthead' },
					h('span', { className: 'at-accepttitle', id: 'at-accept-title' }, t('acceptance')),
					h('span', { className: 'at-candidate' }, t('candidate')),
					h(StatusPill, { t, status: 'pending_acceptance' })),
				h('div', { className: 'at-kv' },
					h('span', { className: 'at-kvlabel' }, t('resultSummary')),
					h('div', { className: 'at-kvbody' }, submission?.summary ?? t('noSummary'))),
				h('div', { className: 'at-kv' },
					h('span', { className: 'at-kvlabel' }, t('evidence')),
					h('div', { className: 'at-kvbody' }, evidence.length
						? h('ul', { className: 'at-evidence' }, evidence.map((entry, index) => {
							const item = typeof entry === 'string' ? { label: entry, ref: '' } : entry;
							return h('li', { key: index }, h(Ico, { name: 'check', size: 12 }), h('span', null, item.label), item.ref ? h('code', null, item.ref) : null);
						}))
						: t('noEvidence'))),
				h('div', { className: 'at-kv' },
					h('span', { className: 'at-kvlabel' }, t('diff')),
					h('div', { className: 'at-kvbody' }, submission?.diffStat ?? t('noDiff'))),
				Array.isArray(task.qaChecklist) && task.qaChecklist.length > 0 ? h('div', { className: 'at-kv' },
					h('span', { className: 'at-kvlabel' }, t('qaChecklist')),
					h('div', { className: 'at-kvbody' }, task.qaChecklist.map((item, index) => h('label', { key: index, className: 'at-check' },
						h('input', {
							type: 'checkbox',
							checked: checks?.[index]?.passed === true,
							onChange: (event) => onCheck(index, event.target.checked),
						}),
						h('span', null, item))))) : null,
				h('p', { className: 'at-elig' }, t('acceptEligible')),
				h('p', { className: 'at-steward' }, t('acceptSteward')),
				task.irreversible ? h('div', { className: 'at-irrev' },
					h('p', null, t('irreversibleNote')),
					h('label', { className: 'at-check' },
						h('input', { type: 'checkbox', checked, onChange: (event) => onChecked(event.target.checked) }),
						h('span', null, t('irreversibleCheck')))) : null,
				h('div', { className: 'at-acceptactions' },
					h('button', { className: 'at-btn', type: 'button', onClick: onChanges }, t('requestChanges')),
					h('button', {
						className: 'at-btn at-btn-primary',
						type: 'button',
						disabled: Boolean(task.irreversible && !checked),
						onClick: onAccept,
					}, task.irreversible ? t('acceptIrreversibleCta') : t('acceptCta'))));
		}

		function ConflictBanner({ t, thread, baseSeq, headSeq, onContinue }) {
			const changes = Array.isArray(thread?.changes) ? thread.changes.slice(0, 5) : [];
			return h('div', { className: 'at-conflict', role: 'alert' },
				h('div', { className: 'at-conflicttitle' }, t('conflictTitle')),
				h('div', { className: 'at-conflictnew' }, tf(t, 'conflictNew', { head: headSeq, n: headSeq - baseSeq })),
				changes.length ? h('ul', { className: 'at-conflictlist' }, changes.map((change) => h('li', { key: (change.seq ?? '') + ':' + (change.what ?? '') }, (change.who ?? '—') + ' #' + (change.seq ?? '') + ' ' + (change.what ?? '')))) : null,
				h('div', { className: 'at-conflictactions' },
					h('button', { className: 'at-btn at-btn-quiet', type: 'button', onClick: onContinue }, t('conflictContinue'))));
		}

		function DoneSummary({ t, task }) {
			const time = fmtDateTime(task.completedAt ?? task.updatedAt);
			const evidence = task.evidenceCount ?? task.submission?.evidence?.length;
			return h('section', { className: 'at-done' },
				h('div', { className: 'at-donehead' }, h(Ico, { name: 'check', size: 14 }), h('span', null, t('doneTitle'))),
				h('div', { className: 'at-donemeta' },
					time ? h('span', null, tf(t, 'doneAt', { time })) : null,
					task.acceptedBy ? h('span', null, tf(t, 'acceptedBy', { name: task.acceptedBy })) : null,
					evidence !== undefined ? h('span', null, tf(t, 'evidenceCount', { n: evidence })) : null),
				!time && !task.acceptedBy && evidence === undefined ? h('div', { className: 'at-donemeta' }, t('doneNoInfo')) : null,
				task.submission?.summary ? h('p', { className: 'at-donetext' }, task.submission.summary) : null);
		}

		function TaskDetail({ t, task }) {
			const qa = Array.isArray(task.qaChecklist) ? task.qaChecklist : [];
			const passed = Array.isArray(task.qaChecks) ? task.qaChecks.filter((item) => item.passed === true).length : 0;
			return h('details', { className: 'at-taskdetail', open: task.status !== 'done' },
				h('summary', { className: 'at-taskdetailsum' }, t('taskDetail')),
				h('div', { className: 'at-taskdetailbody' },
					h('div', { className: 'at-kv' },
						h('span', { className: 'at-kvlabel' }, t('resultDefinition')),
						h('div', { className: 'at-kvbody' }, task.resultDefinition || t('noSummary'))),
					qa.length > 0 ? h('div', { className: 'at-kv' },
						h('span', { className: 'at-kvlabel' }, t('qaChecklist')),
						h('div', { className: 'at-kvbody' }, tf(t, 'qaProgress', { done: passed, total: qa.length }) + ' · ' + qa.join(' / '))) : null,
					h('div', { className: 'at-kv' },
						h('span', { className: 'at-kvlabel' }, t('updated')),
						h('div', { className: 'at-kvbody' }, task.updatedAt ? fmtDateTime(task.updatedAt) : '—'))));
		}

		function ThreadPanel({ t, task, thread, project, following, onToggleFollow, onClose, onChat, converting, convert, reply, onReplyChange, onReplySend, replyBase, onContinue, note, onDismissNote, acceptChecked, onAcceptChecked, qaChecks, onQaCheck, onAccept, onChanges, actions, panelRef, replyRef, taskEventsData, onLoadEvents }) {
			const headSeq = thread?.headSeq ?? thread?.entries?.length ?? 0;
			const stale = replyBase !== null && replyBase !== undefined && headSeq > replyBase;
			const entries = Array.isArray(thread?.entries) ? thread.entries : [];
			// #33 任务记录同样打开即在最新回帖：换任务重置，新回帖到达时按是否停在底部决定跟随。
			const threadFollow = useFollowLatest({
				key: task.id,
				shown: !converting,
				count: entries.length,
				tail: entries.length > 0 ? String(entries[entries.length - 1]?.seq ?? '') + '|' + task.status : task.status,
			});
			useFitTextarea(replyRef, reply);
			return h('aside', { className: 'at-right', role: 'complementary', 'aria-label': t('threadAria'), tabIndex: -1, ref: panelRef },
				h('div', { className: 'at-rhead' },
					h('div', { className: 'at-rh' },
						h('div', { className: 'at-rhmeta', title: t('thread') + ' · #' + taskNo(task) }, t('thread') + ' · #' + taskNo(task)),
						h('div', { className: 'at-rhtitle', title: task.title }, task.title)),
					h(FollowToggle, { t, taskNo: taskNo(task), following, onToggle: onToggleFollow }),
					onChat ? h('button', { className: 'at-rbtn', type: 'button', onClick: onChat }, t('threadChat')) : null,
					h('button', { className: 'at-rbtn', type: 'button', 'aria-expanded': Boolean(converting), onClick: convert.onOpen }, t('convert')),
					h('button', { className: 'at-rbtn at-iconbtn', type: 'button', 'aria-label': t('closeThread'), title: t('closeThread'), onClick: onClose }, h(Ico, { name: 'close', size: 14 }))),
				note ? h('div', { className: 'at-rnote', role: 'status' },
					h('span', { className: 'at-notetext' }, note),
					h('button', { className: 'at-noteclose', type: 'button', 'aria-label': t('dismiss'), title: t('dismiss'), onClick: onDismissNote }, h(Ico, { name: 'close', size: 12 }))) : null,
				converting
					? h(ConvertForm, { t, project, task, thread, title: convert.title, dod: convert.dod, onTitle: convert.onTitle, onDod: convert.onDod, onCancel: convert.onCancel, onSubmit: convert.onSubmit })
					: h('div', { className: 'at-rbody', ref: threadFollow.ref, onScroll: threadFollow.onScroll },
						stale ? h(ConflictBanner, { t, thread, baseSeq: replyBase, headSeq, onContinue }) : null,
						task.status === 'done' ? h(DoneSummary, { t, task }) : h(TaskDetail, { t, task }),
						entries.length
							? h('div', { className: 'at-tmsgs' }, entries.map((message, index) => h('div', { key: message.seq ?? index, className: 'at-tmsg' },
								h('div', { className: 'at-tmh' },
									h('b', null, message.author ?? '—'),
									h('span', { className: 'at-tseq' }, '#' + (message.seq ?? index + 1)),
									h('time', { dateTime: iso(message.at) }, fmtTime(message.at))),
								h('div', { className: 'at-tmt' }, message.body))))
							: h(EmptyState, { t, compact: true, title: t('threadEmptyTitle'), body: t('threadEmptyBody') }),
						task.status === 'pending_acceptance' ? h(AcceptancePanel, {
							t,
							task,
							checked: acceptChecked,
							onChecked: onAcceptChecked,
							checks: qaChecks,
							onCheck: onQaCheck,
							onAccept,
							onChanges,
						}) : null,
						actions.length ? h('section', { className: 'at-actions', 'aria-label': t('taskActions') },
							h('div', { className: 'at-actionhead' },
								h('span', { className: 'at-actiontitle' }, t('taskActions'))),
							h('div', { className: 'at-actionrow' }, actions.map((action) => h('button', {
								key: action.label,
								className: 'at-btn at-btn-quiet',
								type: 'button',
								onClick: action.onClick,
							}, action.label)))) : null),
						// R-18：按需拉取这条任务的账本事件（端点原本无人调用）。独立于
						// actions——没有可用 action 的任务同样要有这条可追溯入口。
						onLoadEvents ? h('div', { className: 'at-actionrow at-eventsopen' },
							h('button', {
								className: 'at-btn at-btn-quiet',
								type: 'button',
								onClick: () => onLoadEvents(task.id),
							}, t('eventHistoryTitle'))) : null,
						// R-18 可追溯入口：这条任务的账本事件时间序。
						// `openTaskEvents` 此前只有定义、没有任何调用点，端点从未被请求过；
						// 这里补一个显式按钮（按需加载，避免每次选中都拉全量事件）。
						taskEventsData && taskEventsData.taskId === task.id ? h('details', { className: 'at-events' },
							h('summary', { className: 'at-actiontitle' }, t('eventHistoryTitle') + ' · ' + taskEventsData.events.length),
							h('div', { className: 'at-peopleprojects' }, taskEventsData.events.map((event) => h('div', { key: event.seq, className: 'at-peopleproject' },
								h('span', { className: 'at-peopleprojectname' }, '#' + event.seq),
								h('span', { className: 'at-peoplestate' }, event.type),
								h('span', { className: 'at-peopletasks' }, fmtTime(event.at) + actorSuffix(event.actor)))))) : null,
				!converting ? h(JumpToLatest, { t, unseen: threadFollow.unseen, onJump: threadFollow.jump }) : null,
				!converting ? h('div', { className: 'at-rfoot' },
					h('div', { className: 'at-box at-rbox' },
						h('textarea', {
							value: reply,
							rows: 2,
							ref: replyRef,
							onMouseUp: (event) => rememberTextareaDrag(event.currentTarget),
							placeholder: t('reply'),
							'aria-label': t('reply'),
							onChange: (event) => onReplyChange(event.target.value),
							onKeyDown: (event) => {
								if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
									event.preventDefault();
									onReplySend();
								}
							},
						}),
						h('div', { className: 'at-barrow' },
							h('span', { className: 'at-hint' }, headSeq ? tf(t, 'replyHint', { seq: replyBase ?? headSeq }) : t('replyHintNew')),
							h('button', { className: 'at-send', type: 'button', disabled: !reply.trim(), onClick: onReplySend }, t('send'))))) : null);
		}

		function Composer({ t, mode, draft, definition, qaChecklist, disabled, qaRequired, onQaRequired, onDefinition, onQaChecklist, onMode, onDraft, onSend, inputRef, agents, attachments, onAttach, onRemoveAttachment }) {
			const pending = Array.isArray(attachments) ? attachments : [];
			const discuss = mode !== 'task';
			const ready = discuss && pending.some((item) => item.status === 'ready');
			const canSend = !disabled && (draft.trim() !== '' || ready)
				&& !(mode === 'task' && (!draft.trim() || !definition.trim() || (qaRequired && !qaChecklist.trim())));
			const send = () => {
				if (!canSend) return;
				onSend();
			};
			const ownRef = React.useRef(null);
			const boxRef = inputRef ?? ownRef;
			const fileRef = React.useRef(null);
			const [mention, setMention] = React.useState(null);
			const [dragging, setDragging] = React.useState(false);
			useFitTextarea(boxRef, draft);
			const candidates = mention === null || !onMode ? [] : mentionCandidates(agents, mention.query);
			const track = (el) => {
				const found = el ? mentionQuery(el.value, el.selectionStart ?? el.value.length) : null;
				setMention(found === null ? null : { ...found, caret: el.selectionStart ?? el.value.length, index: 0 });
			};
			const pick = (agent) => {
				if (mention === null || !agent) return;
				const next = applyMention(draft, mention.start, mention.caret, agent.name);
				onDraft(next.text);
				setMention(null);
				const el = boxRef.current;
				if (el) requestAnimationFrame(() => { el.focus(); el.setSelectionRange(next.caret, next.caret); });
			};
			const attach = (files) => {
				const list = Array.from(files ?? []);
				if (list.length > 0 && discuss && typeof onAttach === 'function') onAttach(list);
			};
			return h('div', { className: 'at-composer' },
				h('div', { className: 'at-composerinner' },
					h('div', {
						className: cx('at-box', mode === 'task' && 'at-taskmode', dragging && 'at-dropping'),
						onDragOver: (event) => { if (discuss && event.dataTransfer?.types?.includes?.('Files')) { event.preventDefault(); setDragging(true); } },
						onDragLeave: () => setDragging(false),
						onDrop: (event) => { setDragging(false); if (!discuss) return; event.preventDefault(); attach(event.dataTransfer?.files); },
					},
						dragging ? h('div', { className: 'at-drophint', 'aria-hidden': 'true' }, t('attachDrop')) : null,
						candidates.length > 0 ? h('ul', { className: 'at-mentions', role: 'listbox', 'aria-label': t('mentionList') },
							candidates.map((agent, index) => h('li', {
								key: agent.id,
								role: 'option',
								'aria-selected': index === mention.index,
								className: cx('at-mention', index === mention.index && 'at-mention-on'),
								onMouseDown: (event) => { event.preventDefault(); pick(agent); },
							}, h('b', null, '@' + agent.name), agent.role ? h('span', null, agent.role) : null))) : null,
						h('textarea', {
							ref: boxRef,
							onMouseUp: (event) => rememberTextareaDrag(event.currentTarget),
							value: draft,
							rows: 2,
							disabled,
							placeholder: mode === 'task' ? t('taskPlaceholder') : t('composer'),
							'aria-label': t('composerAria'),
							'aria-describedby': 'at-composer-keyboard-hint',
							onChange: (event) => { onDraft(event.target.value); track(event.target); },
							onClick: (event) => track(event.currentTarget),
							onBlur: () => setMention(null),
							onPaste: (event) => {
								const files = Array.from(event.clipboardData?.files ?? []);
								if (files.length > 0 && discuss) { event.preventDefault(); attach(files); }
							},
							onKeyDown: (event) => {
								if (event.nativeEvent?.isComposing || event.keyCode === 229) return;
								const modified = event.metaKey || event.ctrlKey;
								const plainEnter = event.key === 'Enter' && !modified && !event.shiftKey && !event.altKey;
								if (candidates.length > 0) {
									if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
										event.preventDefault();
										const step = event.key === 'ArrowDown' ? 1 : candidates.length - 1;
										setMention({ ...mention, index: (mention.index + step) % candidates.length });
										return;
									}
									if (plainEnter || event.key === 'Tab') {
										event.preventDefault();
										pick(candidates[mention.index] ?? candidates[0]);
										return;
									}
									if (event.key === 'Escape') { event.preventDefault(); setMention(null); return; }
								}
								if ((modified && event.key === 'Enter') || (discuss && plainEnter)) {
									event.preventDefault();
									send();
								}
							},
						}),
						pending.length > 0 ? h('div', { className: 'at-attachrow' }, pending.map((item) => h('div', {
							key: item.id,
							className: cx('at-attach', item.status === 'error' && 'at-attach-error', item.status === 'uploading' && 'at-attach-busy'),
							title: item.status === 'error' ? item.error : item.name,
						},
							item.preview ? h('img', { src: item.preview, alt: item.name }) : h(Ico, { name: 'file' }),
							h('span', { className: 'at-attachname' }, item.name),
							h('span', { className: 'at-attachsize' }, item.status === 'uploading' ? '…' : fmtBytes(item.size)),
							h('button', { type: 'button', className: 'at-attachx', 'aria-label': tf(t, 'attachRemove', { name: item.name }), onClick: () => onRemoveAttachment?.(item.id) }, '×')))) : null,
						pending.length > 0 && !discuss ? h('div', { className: 'at-hint' }, t('attachTaskMode')) : null,
						mode === 'task' ? h('div', { className: 'at-taskfields' },
							h('textarea', {
								className: 'at-taskdef',
								rows: 2,
								value: definition,
								disabled,
								placeholder: t('taskDefinitionPlaceholder'),
								'aria-label': t('taskDefinitionAria'),
								onChange: (event) => onDefinition(event.target.value),
							}),
							qaRequired ? h('textarea', {
								className: 'at-taskqa',
								rows: 2,
								value: qaChecklist,
								disabled,
								placeholder: t('qaChecklistPlaceholder'),
								'aria-label': t('qaChecklistAria'),
								onChange: (event) => onQaChecklist(event.target.value),
							}) : null) : null,
						h('div', { className: 'at-barrow' },
							h('button', { className: 'at-send', type: 'button', disabled: !canSend, onClick: send }, discuss ? t('send') : t('createTask')),
							onMode ? h('div', { className: 'at-mode', role: 'group', 'aria-label': t('modeAria') },
								h('button', { type: 'button', 'aria-pressed': mode === 'discuss', onClick: () => onMode('discuss') }, t('discuss')),
								h('button', { type: 'button', 'aria-pressed': mode === 'task', onClick: () => onMode('task') }, t('taskMode'))) : null,
							discuss ? h('button', { className: 'at-attachbtn', type: 'button', title: t('attachAdd'), 'aria-label': t('attachAdd'), disabled, onClick: () => fileRef.current?.click() }, h(Ico, { name: 'clip' })) : null,
							h('input', { ref: fileRef, type: 'file', multiple: true, hidden: true, onChange: (event) => { attach(event.target.files); event.target.value = ''; } }),
							mode === 'task' ? h('label', { className: 'at-qacheck' },
								h('input', { type: 'checkbox', checked: qaRequired, onChange: (event) => onQaRequired(event.target.checked) }),
								h('span', null, t('qaRequired'))) : null,
							h('span', { id: 'at-composer-keyboard-hint', className: 'at-hint' }, t(discuss ? 'discussEnterHint' : 'enterHint'))))));
		}

		function QuadrantCard({ t, meta, quadrant, tasks, items, count, onItem, onViewAll }) {
			const shown = (Array.isArray(items) ? items : []).slice(0, 5);
			const title = t(quadrant.name);
			return h('section', { className: cx('at-quad', 'at-quad-' + quadrant.key), role: 'group', 'aria-label': title + '，' + tf(t, 'itemCount', { n: count }) },
				h('div', { className: 'at-quadhead' },
					h('span', { className: 'at-qname' }, title),
					h('span', { className: 'at-qcount' }, count)),
				h('div', { className: 'at-qdef' }, t(quadrant.def)),
				quadrant.key === 'q4' && meta && meta.total > meta.count ? h('div', { className: 'at-qtotal' }, tf(t, 'q4Total', { n: meta.count, m: meta.total })) : null,
				shown.length
					? h('div', { className: 'at-qlist' }, shown.map((item) => {
						const blocked = dependencyRefs(item, tasks);
						const category = t(CATEGORY_LABEL[item.category] ?? 'catBlocked');
						const parts = [category];
						if (quadrant.key === 'q3') {
							if (blocked.length) parts.push(tf(t, 'waitOn', { ref: blocked.join('、') }));
							else if (item.handoffTo) parts.push(tf(t, 'waitOn', { ref: '@' + item.handoffTo }));
							else parts.push(t('waitDependency'));
						} else if (quadrant.key === 'q4') {
							if (item.doneAt) parts.push(fmtTime(item.doneAt));
							if (item.acceptedBy) parts.push(tf(t, 'acceptedBy', { name: item.acceptedBy }));
						} else if (item.assigneeName) {
							parts.push(item.assigneeName);
						} else if (item.ownerName) {
							parts.push(item.ownerName);
						}
						const hasNumber = Number.isFinite(item.taskNumber);
						const itemTitle = (hasNumber ? '#' + item.taskNumber + ' ' : '') + (item.title ?? '');
						const onKeyDown = (event) => {
							if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
							event.preventDefault();
							const nodes = Array.from(event.currentTarget.parentElement.querySelectorAll('[data-qitem]'));
							const index = nodes.indexOf(event.currentTarget);
							const next = nodes[index + (event.key === 'ArrowDown' ? 1 : -1)];
							if (next) next.focus();
						};
						return h('button', {
							key: item.id,
							className: 'at-qitem',
							type: 'button',
							'data-qitem': 'true',
							title: itemTitle,
							onClick: (event) => onItem(item, event),
							onKeyDown,
						},
						h('span', { className: 'at-qitemicon', 'aria-hidden': 'true' }, h(Ico, { name: quadrant.icon, size: 12 })),
						h('span', { className: 'at-qitembody' },
							h('span', { className: 'at-qtitle' }, itemTitle),
							h('span', { className: 'at-qitemmeta' }, parts.join(' · '))));
					}))
					: h('div', { className: 'at-qempty' }, t(quadrant.empty)),
				h('div', { className: 'at-qfoot' },
					h('button', { className: 'at-qmore', type: 'button', disabled: count === 0, onClick: () => onViewAll(quadrant.key) }, t('viewAll'))));
		}

		function ProjectOverview({ t, overview, counts, quadrants, tasks, agents, onViewAll, onTask, onAgent }) {
			const metrics = [
				{ key: 'accepted', label: 'overviewAccepted', value: overview.accepted },
				{ key: 'firstPass', label: 'overviewFirstPass', value: overview.sampleSize ? Math.round(100 * overview.firstPass / overview.sampleSize) + '%' : '—', samples: overview.sampleSize },
				{ key: 'cycle', label: 'overviewCycle', value: overview.medianMinutes === null ? '—' : tf(t, 'overviewMinutes', { minutes: overview.medianMinutes }), samples: overview.cycleSamples },
				{ key: 'attention', label: 'overviewAttention', value: quadrants.q1.count, onClick: () => onViewAll('q1') },
			];
			const flow = [['pending', counts.todo], ['in_progress', counts.in_progress], ['pending_acceptance', counts.pending_acceptance], ['done', counts.done]];
			const members = new Map(agents.map((agent) => [agent.id, agent]));
			const peak = Math.max(1, ...overview.collaboration.flatMap((row) => row.daily));
			const taskById = new Map(tasks.map((task) => [task.id, task]));
			const evidence = overview.evidenceTaskIds.map((id) => taskById.get(id)).filter(Boolean);
			return h(React.Fragment, null,
				h('div', { className: 'at-overview-section at-overview-grid', 'aria-label': t('tabSituation') }, metrics.map((metric) =>
					h(metric.onClick ? 'button' : 'div', { key: metric.key, className: 'at-overview-tile', 'data-overview-metric': metric.key,
						...(metric.onClick ? { type: 'button', onClick: metric.onClick } : {}),
					}, h('span', { className: 'at-overview-label' }, t(metric.label)), h('strong', { className: 'at-overview-value' }, metric.value),
						metric.samples !== undefined ? h('span', { className: 'at-overview-caption' }, tf(t, 'overviewSample', { n: metric.samples })) : null))),
				h('section', { className: 'at-overview-section', 'aria-labelledby': 'at-overview-delivery' },
					h('h2', { className: 'at-overview-heading', id: 'at-overview-delivery' }, t('overviewDelivery')),
					h('div', { className: 'at-overview-grid' }, flow.map(([status, count]) => h('button', {
						key: status, type: 'button', className: 'at-overview-tile at-overview-flow', 'data-status': status, onClick: () => onViewAll(status),
					}, h('span', { className: 'at-overview-label' }, t(statusMeta(status).label)), h('strong', { className: 'at-overview-value' }, count))))),
				overview.collaboration.length ? h('section', { className: 'at-overview-section', 'aria-labelledby': 'at-overview-collaboration' },
					h('h2', { className: 'at-overview-heading', id: 'at-overview-collaboration' }, t('overviewCollaboration')),
					h('div', { className: 'at-overview-grid at-overview-collaboration' }, overview.collaboration.map((row) => {
						const agent = members.get(row.memberId);
						if (!agent) return null;
						const skills = (agent.skills ?? []).join('、');
						return h('button', { key: agent.id, type: 'button', className: 'at-overview-tile', onClick: () => onAgent(agent) },
							h('span', { className: 'at-overview-cardtitle' }, agent.name),
							agent.role && agent.role !== agent.name ? h('span', { className: 'at-overview-caption' }, agent.role) : null,
							h('span', { className: 'at-overview-caption at-overview-memberstats' },
								h('span', null, tf(t, 'overviewActive', { n: row.active })), h('span', null, tf(t, 'overviewDelivered', { n: row.deliveries })), h('span', null, tf(t, 'overviewReviewed', { n: row.reviews }))),
							h('ol', { className: 'at-overview-spark', 'aria-label': t('overviewDaily') }, row.daily.map((count, index) => {
								const at = overview.dayEnds[index];
								const date = new Date(at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
								const label = tf(t, 'overviewDailyValue', { date, n: count });
							return h('li', { key: index, title: label, 'aria-label': label, 'data-count': count, style: { height: (100 * count / peak) + '%' } });
							})),
							skills ? h('span', { className: 'at-overview-caption at-overview-excerpt', title: skills }, tf(t, 'overviewSkills', { skills })) : null);
					}))) : null,
				h('section', { className: 'at-overview-section', 'aria-labelledby': 'at-overview-evidence' },
					h('h2', { className: 'at-overview-heading', id: 'at-overview-evidence' }, t('overviewEvidence')),
					evidence.length ? h('div', { className: 'at-overview-grid at-overview-evidence' }, evidence.map((task) => {
						const entry = task.submission?.evidence.find((item) => item.label.trim() || item.ref.trim());
						const excerpt = entry?.label.trim() || entry?.ref.trim();
						const meta = [task.acceptedBy ? tf(t, 'acceptedBy', { name: task.acceptedBy }) : '', tf(t, 'overviewEvidenceCount', { n: task.evidenceCount })].filter(Boolean);
						return h('button', { key: task.id, type: 'button', className: 'at-overview-tile', onClick: (event) => onTask(task, event) },
							h('span', { className: 'at-overview-cardtitle' }, '#' + (task.number ?? task.id) + ' ' + task.title),
							h('span', { className: 'at-overview-caption at-overview-excerpt' }, excerpt?.slice(0, 240)),
							h('span', { className: 'at-overview-caption' }, meta.join(' · ')));
					})) : h('div', { className: 'at-overview-caption' }, t('overviewEmptyEvidence'))));
		}

		function Situation({ t, quadrants, tasks, overview, counts, agents, onItem, onViewAll, onTask, onAgent }) {
			if (!quadrants) {
				return h('div', { className: 'at-situation', role: 'tabpanel', id: 'at-panel-situation', 'aria-labelledby': 'at-tab-situation' },
					h('div', { className: 'at-situationinner' },
						h(EmptyState, { t, icon: 'dot', title: t('situationAria'), body: '' })));
			}
			// R-04：「团队安静」与「团队停滞」必须是两种语感——安静是健康，
			// 停滞（等你/等验收/受阻）是要处理的事。
			const needsYou = quadrants.q1.count + quadrants.q3.count;
			const mood = needsYou > 0
				? tf(t, 'teamNeedsYou', { n: needsYou })
				: quadrants.q2.count > 0
					? tf(t, 'teamBusy', { n: quadrants.q2.count })
					: t('teamQuiet');
			return h('div', { className: 'at-situation', role: 'tabpanel', id: 'at-panel-situation', 'aria-labelledby': 'at-tab-situation' },
				h('div', { className: 'at-situationinner' },
					h('div', { className: 'at-qmeta' },
						h('span', null, mood),
						h('span', null, tf(t, 'overviewAsOf', { time: fmtTime(quadrants.generatedAt) }))),
					overview && counts ? h(ProjectOverview, { t, overview, counts, quadrants, tasks, agents, onViewAll, onTask, onAgent }) : null,
					h('h2', { className: 'at-overview-heading' }, t('overviewAttentionTitle')),
					h('div', { className: 'at-quadrants' }, QUADRANTS.map((quadrant) => {
						const block = quadrants[quadrant.key] ?? { count: 0, items: [] };
						return h(QuadrantCard, {
							key: quadrant.key,
							t,
							meta: block,
							quadrant,
							tasks,
							items: Array.isArray(block.items) ? block.items : [],
							count: block.count ?? (block.items?.length ?? 0),
							onItem,
							onViewAll,
						});
					}))));
		}

		function Skeleton({ t }) {
			return h('div', { className: 'at-root', 'aria-busy': 'true' },
				h('div', { className: 'at-top' },
					h('span', { className: 'at-brand' }, t('panel')),
					h('span', { className: 'at-spike' }, t('spike')),
					h('span', { className: 'at-sr', role: 'status' }, t('loading'))),
				h('div', { className: 'at-grid' },
					h('aside', { className: 'at-left' }, [0, 1, 2, 3, 4, 5].map((index) => h('div', { key: index, className: 'at-skel at-skel-line' }))),
					h('main', { className: 'at-center' },
						h('div', { className: 'at-chead' }, h('div', { className: 'at-skel at-skel-title' })),
						h('div', { className: 'at-stream' },
							h('div', { className: 'at-streaminner' },
								h('div', { className: 'at-skel at-skel-msg' }),
								h('div', { className: 'at-skel at-skel-msg' }),
								h('div', { className: 'at-skel at-skel-card' }))))));
		}

		class Boundary extends React.Component {
			constructor(props) { super(props); this.state = { error: null }; }
			static getDerivedStateFromError(error) { return { error }; }
			render() {
				if (this.state.error === null) return this.props.children;
				const t = typeof this.props.t === 'function' ? this.props.t : (key) => key;
				return h('div', { className: 'at-crash', role: 'alert' },
					h('div', { className: 'at-crashtitle' }, t('crashTitle')),
					h('pre', { className: 'at-crashbody' }, String(this.state.error?.message ?? this.state.error)),
					h('button', { className: 'at-btn at-btn-primary', type: 'button', onClick: () => this.setState({ error: null }) }, t('retry')));
			}
		}

		const DUTY_LABEL = { lead: 'dutyLead', qa: 'dutyQa', executor: 'dutyExecutor' };
		/** 人才 / 团队成员的卡片正文（人才市场、组队简介、新建项目的团队成员共用一份）。 */
		function TalentInfo({ t, talent, lead, full }) {
			const badge = talent.forked ? withIco('pen', t('talentForked'), 10)
				: talent.source === 'user' ? withIco('user', t('talentUser'), 10)
					: talent.source === 'official' ? withIco('cloud', t('talentOfficial'), 10) : null;
			return [
				h('div', { key: 'head', className: 'at-talenttop' },
				h(Avatar, { name: talent.name, seed: avatarSeed(talent.name), avatar: talent.avatar ?? AVATAR_FALLBACK, size: 40 }),
				h('div', { className: 'at-talenthead' },
					h('span', { className: 'at-talentname' }, talent.name),
					talent.role ? h('span', { className: 'at-talentrole' }, talent.role) : null,
					talent.duty ? h('span', { className: 'at-talentduty' }, t(DUTY_LABEL[talent.duty])) : null,
					lead ? h('span', { className: 'at-talentduty' }, withIco('check', t('teamLeadMark'), 10)) : null,
					badge ? h('span', { className: 'at-talentduty' }, badge) : null)),
				talent.description ? h('div', { key: 'desc', className: 'at-talentdesc' }, talent.description) : null,
				full && talent.personality ? h('div', { key: 'pers', className: 'at-modalmeta' }, talent.personality) : null,
				talent.skills?.length ? h('div', { key: 'skills', className: 'at-modalmeta' }, tf(t, 'talentSkills', { skills: talent.skills.join('、') })) : null,
			];
		}
		/** 「添加成员」弹窗的人才市场页：分类、搜索、卡片；点「招聘」按人才预填表单。 */
		function TalentMarket({ t, talents, error, query, onQuery, category, onCategory, onHire, onFork, onRestore, onCancel, catalog, catalogBusy, catalogNote, onSync, onClear }) {
			const categories = [...new Set((talents ?? []).map((talent) => talent.category).filter(Boolean))];
			const shown = filterTalents(talents, query, category);
			// Fragment：按钮栏直接挂在弹窗下，由弹窗的标题栏放到右上角。
			return h(React.Fragment, null,
				h('div', { className: 'at-modalactions' },
					onSync && catalog && onClear ? h('button', { type: 'button', className: 'at-btn', disabled: catalogBusy, onClick: onClear }, withIco('undo', t('catalogClear'))) : null,
					onSync ? h('button', { type: 'button', className: 'at-btn at-btn-accent', title: t('catalogSyncHint'), disabled: catalogBusy, onClick: onSync }, withIco('sync', catalogBusy ? t('catalogSyncing') : t('catalogSync'))) : null,
					h('span', { className: 'at-actsep', 'aria-hidden': 'true' }),
					h('button', { className: 'at-btn', type: 'button', onClick: onCancel }, withIco('close', t('cancel')))),
				h('div', { className: 'at-modalmeta' }, t('talentHint')),
				onSync ? h('div', { className: 'at-modalmeta at-catalogstate', role: 'status' }, h(Ico, { name: 'cloud', size: 13 }),
					(catalog ? tf(t, 'catalogAt', { version: catalog.version, time: catalog.syncedAt ? new Date(catalog.syncedAt).toLocaleString('ko-KR') : '' }) : t('catalogNone')) + (catalogNote ? ' · ' + catalogNote : '')) : null,
				h('input', { className: 'at-marketsearch', type: 'search', value: query, placeholder: t('talentSearch'), 'aria-label': t('talentSearch'), onChange: (event) => onQuery(event.target.value), autoFocus: true }),
				categories.length > 1 ? h('div', { className: 'at-marketcats', role: 'group', 'aria-label': t('talentMarket') },
					['', ...categories].map((name) => h('button', {
						key: name || '*',
						type: 'button',
						className: 'at-marketcat',
						'aria-pressed': category === name ? 'true' : 'false',
						onClick: () => onCategory(name),
					}, name || t('talentAll')))) : null,
				error ? h('div', { className: 'at-modalerror', role: 'alert' }, tf(t, 'talentLoadFailed', { error })) : null,
				talents === null ? h('div', { className: 'at-modalmeta' }, t('talentLoading'))
					: shown.length === 0 ? h('div', { className: 'at-modalmeta' }, t('talentEmpty'))
						: h('div', { className: 'at-marketgrid', role: 'list', 'aria-label': t('talentMarket') }, shown.map((talent) => h('div', { key: talent.id, className: 'at-talent', role: 'listitem' },
							h(TalentInfo, { t, talent }),
							h('div', { className: 'at-talentfoot' },
								h('span', { className: 'at-modalmeta' }, [talent.category, ...(talent.tags ?? [])].filter(Boolean).join(' · ')),
								h('span', { className: 'at-tcpick' },
									talent.source !== 'user' && onFork ? h('button', { type: 'button', className: 'at-btn at-btn-small', title: t('talentForkHint'), onClick: () => onFork(talent) }, withIco('copy', t('talentFork'), 12)) : null,
									talent.forked && onRestore ? h('button', { type: 'button', className: 'at-btn at-btn-small', onClick: () => onRestore(talent) }, withIco('undo', t('talentRestore'), 12)) : null,
									h('button', { type: 'button', className: 'at-btn at-btn-small at-btn-primary', onClick: () => onHire(talent) }, withIco('userPlus', t('talentHire'), 12))))))));
		}
		// <host-skill-import>
		const SKILL_PACK_LIMIT = 64 * 1024 * 1024;
		function hostSkillCatalogPath(projectId, memberId) {
			const params = new URLSearchParams();
			if (projectId) params.set('project', projectId);
			if (memberId) params.set('member', memberId);
			return '/ai-team/api/host-skills' + (params.size ? '?' + params : '');
		}
		function skillImportKind(file) {
			const name = file?.name ?? '';
			if (/\.(zip|skill)$/i.test(name)) return 'archive';
			if (/\.md$/i.test(name) || /^text\/(markdown|plain)$/.test(file?.type ?? '')) return 'markdown';
			return null;
		}
		function readSkillFileBase64(file) {
			return new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onerror = () => reject(reader.error);
				reader.onload = () => resolve(String(reader.result).split(',', 2)[1]);
				reader.readAsDataURL(file);
			});
		}
		async function skillPackRequest(mode, files) {
			const payload = {};
			if (mode === 'folder') {
				if (files.some((file) => !file.webkitRelativePath)) throw new Error('tcHostFolderType');
				payload.files = files.map((file) => ({ path: file.webkitRelativePath, contentBase64: '' }));
			} else {
				if (skillImportKind(files[0]) !== 'archive') throw new Error('tcHostArchiveType');
				payload.zipBase64 = '';
			}
			const metadataBytes = new TextEncoder().encode(JSON.stringify(payload)).length;
			const contentBytes = files.reduce((sum, file) => sum + Math.ceil(file.size / 3) * 4, 0);
			if (metadataBytes + contentBytes > SKILL_PACK_LIMIT) throw new Error('tcHostPackLarge');
			if (mode === 'folder') {
				for (const [index, file] of files.entries()) payload.files[index].contentBase64 = await readSkillFileBase64(file);
			} else {
				payload.zipBase64 = await readSkillFileBase64(files[0]);
			}
			return JSON.stringify(payload);
		}
		// </host-skill-import>

		/** 人才和成员共用的技能入口。宿主安装并确认 DSH 可调用后再分配。 */
		function HostSkillPicker({ t, projectId, memberId, selectedNames = [], disabled, onChoose, onImportMarkdown }) {
			const [open, setOpen] = React.useState(false);
			const [catalog, setCatalog] = React.useState(null);
			const [selected, setSelected] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const [progress, setProgress] = React.useState('');
			const [error, setError] = React.useState('');
			const trigger = React.useRef(null);
			const folderInput = React.useRef(null);
			const fileInput = React.useRef(null);
			const active = React.useRef(null);
			const path = hostSkillCatalogPath(projectId, memberId);
			async function readCatalog(signal) {
				const response = await fetch(path, { signal, headers: { accept: 'application/json' }, cache: 'no-store' });
				const body = await response.json().catch(() => null);
				if (!response.ok || !Array.isArray(body?.skills)) throw new Error('tcHostUnavailable');
				return body;
			}
			React.useEffect(() => {
				if (!open) return;
				const controller = new AbortController();
				const { signal } = controller;
				active.current = controller;
				readCatalog(signal).then((body) => {
					if (!signal.aborted) setCatalog(body);
				}).catch(() => {
					if (!signal.aborted) setCatalog(false);
				});
				return () => { controller.abort(); active.current = null; };
			}, [open, path]);
			const choices = (catalog?.skills ?? []).filter((skill) => !selectedNames.includes(skill.name));
			const choice = choices.find((skill) => skill.name === selected);
			const canImportPack = Boolean(catalog?.targetRoot);
			const importHint = catalog && !canImportPack ? 'tcHostNoRoot' : '';
			const title = t(onImportMarkdown ? 'tcImportSkill' : 'tcHostAdd');
			const fileLabel = t(onImportMarkdown ? (canImportPack ? 'tcImportSkillFiles' : 'tcImport') : 'tcHostArchive');
			const fileAccept = [onImportMarkdown && '.md,text/markdown,text/plain', canImportPack && '.zip,.skill,application/zip'].filter(Boolean).join(',');
			function show() {
				setCatalog(null);
				setSelected('');
				setError('');
				setOpen(true);
			}
			function dismiss() {
				setOpen(false);
				trigger.current?.focus({ preventScroll: true });
			}
			async function choose(name) {
				if (selectedNames.includes(name) || await onChoose(name) === false) throw new Error(t('tcSkillDup'));
			}
			async function perform(action) {
				const signal = active.current?.signal;
				if (busy || !signal) return;
				setBusy(true);
				setError('');
				try {
					if (await action(signal) === false) throw new Error(t('tcSkillDup'));
					if (!signal.aborted) dismiss();
				} catch (err) {
					const message = err?.message || String(err);
					if (!signal.aborted) setError(message.startsWith('tcHost') ? t(message) : message);
				} finally {
					if (!signal.aborted) { setBusy(false); setProgress(''); }
				}
			}
			function importSelected(event, isFolder) {
				const files = Array.from(event.target.files ?? []);
				event.target.value = '';
				if (!files.length) return;
				const mode = isFolder ? 'folder' : skillImportKind(files[0]);
				if (mode === 'markdown' && onImportMarkdown) {
					void perform(() => onImportMarkdown(files[0]));
					return;
				}
				if (mode !== 'folder' && mode !== 'archive') {
					setError(t(onImportMarkdown ? 'tcImportSkillType' : 'tcHostArchiveType'));
					return;
				}
				if (!canImportPack) {
					setError(t(importHint || 'tcHostUnavailable'));
					return;
				}
				void perform(async (signal) => {
					setProgress('tcHostImporting');
					const body = await skillPackRequest(mode, files);
					const response = await fetch(path, {
						method: 'POST', signal, headers: { 'content-type': 'application/json', accept: 'application/json' }, body,
					});
					const result = await response.json().catch(() => null);
					const failure = result?.error;
					const name = failure?.details?.name;
					if (response.status === 413) throw new Error('tcHostPackLarge');
					if (failure?.code === 'E_SKILL_WORKSPACE_REQUIRED') throw new Error('tcHostNoRoot');
					if (failure?.code === 'E_SKILL_EXISTS' && name) {
						const refreshed = await readCatalog(signal).catch(() => null);
						if (refreshed && !signal.aborted) setCatalog(refreshed);
						throw new Error(tf(t, 'tcHostConflict', { name }));
					}
					if (failure?.code === 'E_SKILL_NOT_VISIBLE' && name) throw new Error(tf(t, 'tcHostUnseen', { name }));
					if (!response.ok || typeof result?.skill?.name !== 'string' || !result.skill.name) {
						throw new Error(tf(t, 'tcHostImportFailed', { error: failure?.message || 'HTTP ' + response.status }));
					}
					if (!selectedNames.includes(result.skill.name)) await choose(result.skill.name);
				});
			}
			const close = () => { if (!busy) dismiss(); };
			return h(React.Fragment, null,
				h('button', { ref: trigger, type: 'button', className: 'at-btn', disabled, 'aria-haspopup': 'dialog', onClick: show }, withIco('plus', title)),
				open ? h(ModalBack, { onClose: close }, h('div', { className: 'at-modal at-hostskillpicker', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
					h('h2', { className: 'at-modaltitle' }, title),
					h('div', { className: 'at-modalactions' }, h('button', { type: 'button', className: 'at-btn', onClick: close, disabled: busy, autoFocus: true }, withIco('close', t('cancel')))),
					catalog === null ? h('div', { className: 'at-modalmeta', role: 'status' }, t('loading'))
						: catalog === false ? h('div', { className: 'at-modalerror', role: 'alert' }, t('tcHostUnavailable'))
							: h('div', { className: 'at-field' },
								h('select', { value: selected, 'aria-label': t('tcHostPick'), onChange: (event) => setSelected(event.target.value), disabled: busy || !choices.length },
									h('option', { value: '' }, t(choices.length ? 'tcHostPick' : 'tcHostEmpty')),
									choices.map((skill) => h('option', { key: skill.name, value: skill.name }, skill.name))),
								choice?.description ? h('div', { className: 'at-modalmeta' }, choice.description) : null,
								h('div', { className: 'at-tcpick' }, h('button', { type: 'button', className: 'at-btn at-btn-primary', disabled: !choice || busy, onClick: () => void perform(() => choose(choice.name)) }, t('tcAdd')))),
					importHint ? h('div', { className: 'at-modalmeta' }, t(importHint)) : null,
					fileAccept ? h('div', { className: 'at-field' },
						canImportPack ? h('div', { className: 'at-modalmeta' }, t(catalog.workspace ? 'tcHostProjectRoot' : 'tcHostUserRoot')) : null,
						canImportPack ? h('input', { ref: folderInput, type: 'file', webkitdirectory: '', multiple: true, hidden: true, 'aria-label': t('tcHostFolder'), onChange: (event) => importSelected(event, true) }) : null,
						h('input', { ref: fileInput, type: 'file', accept: fileAccept, hidden: true, 'aria-label': fileLabel, onChange: (event) => importSelected(event, false) }),
						h('div', { className: 'at-tcpick' },
							h('button', { type: 'button', className: 'at-btn', disabled: busy, onClick: () => fileInput.current?.click() }, fileLabel),
							canImportPack ? h('button', { type: 'button', className: 'at-btn', disabled: busy, onClick: () => folderInput.current?.click() }, withIco('folderPlus', t('tcHostFolder'))) : null)) : null,
					progress ? h('div', { className: 'at-modalmeta', role: 'status' }, t(progress)) : null,
					error ? h('div', { className: 'at-modalerror', role: 'alert' }, error) : null)) : null);
		}
		function TalentCreator({ t, initial, onSaved, onCancel }) {
			const seed = initial && initial.draft ? talentCreatorInit(initial) : null;
			const [form, setForm] = React.useState(() => (seed ? seed.form : blankTalentForm()));
			const [pending, setPending] = React.useState(() => (seed ? seed.pending : []));
			const [installable, setInstallable] = React.useState([]);
			const [pick, setPick] = React.useState('');
			const [pickFrom, setPickFrom] = React.useState('');
			const [skName, setSkName] = React.useState('');
			const [skBody, setSkBody] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const [error, setError] = React.useState('');
			const savedId = React.useRef('');
			const writtenSkills = React.useRef(new WeakSet());
			const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));
			React.useEffect(() => {
				let live = true;
				fetch('/ai-team/api/skills-install', { headers: { accept: 'application/json' } })
					.then((r) => r.json()).then((b) => { if (live) setInstallable(Array.isArray(b && b.skills) ? b.skills : []); })
					.catch(() => {});
				return () => { live = false; };
			}, []);
			function stage(skill) {
				if (pending.some((x) => x.name === skill.name)) { setError(t('tcSkillDup')); return false; }
				setPending((pp) => [...pp, skill]); setError(''); return true;
			}
			function addExisting() {
				const sep = String(pickFrom).indexOf('::'); if (sep < 0) return;
				const talent = pickFrom.slice(0, sep); const name = pickFrom.slice(sep + 2);
				if (stage({ name, kind: 'fork', fromTalent: talent, fromSkill: name })) { setPick(''); setPickFrom(''); }
			}
			function addWritten() {
				const name = skName.trim(); if (!name) return;
				if (stage({ name, kind: 'write', markdown: skBody })) { setPick(''); setSkName(''); setSkBody(''); }
			}
			async function importMarkdown(file) {
				const name = (file.name.replace(/\.md$/i, '').replace(/[^A-Za-z0-9._-]/g, '-').slice(0, 64)) || 'skill';
				const markdown = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onerror = () => reject(reader.error);
					reader.onload = () => resolve(String(reader.result ?? ''));
					reader.readAsText(file);
				});
				return stage({ name, kind: 'write', markdown });
			}
			async function save() {
				if (!form.name.trim() || busy) return;
				setBusy(true); setError('');
				try {
					const res = await fetch('/ai-team/api/talents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
						...talentFormToBody(form),
						...(seed?.model ? { model: seed.model } : {}),
						...(savedId.current ? { id: savedId.current, overwrite: true } : {}),
						skills: pending.filter((sk) => sk.kind === 'host' || writtenSkills.current.has(sk)).map((sk) => sk.name),
					}) });
					const body = await res.json().catch(() => null);
					if (!res.ok) throw new Error((body && body.error && body.error.message) || ('HTTP ' + res.status));
					savedId.current = body.talent.id;
					for (const sk of pending) {
						if (sk.kind === 'host' || writtenSkills.current.has(sk)) continue;
						const payload = sk.kind === 'fork' ? { name: sk.name, fromTalent: sk.fromTalent, fromSkill: sk.fromSkill } : sk.kind === 'member' ? { name: sk.name, fromProject: sk.fromProject, fromMember: sk.fromMember } : { name: sk.name, markdown: sk.markdown };
						const r2 = await fetch('/ai-team/api/talents/' + encodeURIComponent(savedId.current) + '/skills', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
						const b2 = await r2.json().catch(() => null);
						if (!r2.ok) throw new Error(((b2 && b2.error && b2.error.message) || ('HTTP ' + r2.status)) + '（' + sk.name + '）');
						writtenSkills.current.add(sk);
					}
					onSaved();
				} catch (err) {
					setError((err && err.message) || String(err));
				} finally {
					setBusy(false);
				}
			}
			return h(React.Fragment, null,
				h('div', { className: 'at-modalmeta' }, t('tcHint')),
				initial && initial.error ? h('div', { className: 'at-modalerror', role: 'alert' }, initial.error) : null,
				seed ? h('div', { className: 'at-modalmeta' }, tf(t, 'tcFromMember', { name: seed.sourceName })) : null,
				seed && seed.model ? h('div', { className: 'at-modalmeta' }, tf(t, 'tcModelKept', { model: [seed.model.provider, seed.model.model].filter(Boolean).join(' / ') })) : null,
				seed && seed.missing.length ? h('div', { className: 'at-modalmeta' }, tf(t, 'tcMissing', { skills: seed.missing.join('、') })) : null,
				h('div', { className: 'at-fieldgrid3' },
					h('label', { className: 'at-field' }, h('span', null, t('tcName')), h('input', { value: form.name, onChange: set('name'), autoFocus: true })),
					h('label', { className: 'at-field' }, h('span', null, t('tcRole')), h('input', { value: form.role, onChange: set('role') })),
					h('label', { className: 'at-field' }, h('span', null, t('tcDuty')), h('select', { value: form.duty, onChange: set('duty') }, ['executor', 'qa', 'lead'].map((d) => h('option', { key: d, value: d }, t(DUTY_LABEL[d]))))),
					h('label', { className: 'at-field' }, h('span', null, t('tcCategory')), h('input', { value: form.category, onChange: set('category') })),
					h('label', { className: 'at-field' }, h('span', null, t('tcTags')), h('input', { value: form.tags, onChange: set('tags'), placeholder: t('tcTagsHint') }))),
				h('div', { className: 'at-field' }, h('span', null, t('avatarTitle')),
					h(AvatarPicker, { t, value: form.avatar, seed: avatarSeed(form.name), onChange: (avatar) => setForm((prev) => ({ ...prev, avatar })) })),
				h('label', { className: 'at-field' }, h('span', null, t('tcPersonality')), h('textarea', { value: form.personality, onChange: set('personality'), placeholder: t('tcPersonalityHint') })),
				h('div', { className: 'at-field' }, h('span', null, t('tcSkills')),
					pending.length === 0 ? h('div', { className: 'at-modalmeta' }, t('tcEmpty')) : h('div', { className: 'at-tcskills' }, pending.map((sk) => h('span', { key: sk.name, className: 'at-tcskill' }, sk.name, h('button', { type: 'button', 'aria-label': t('tcRemove'), onClick: () => setPending((pp) => pp.filter((x) => x.name !== sk.name)) }, '×')))),
					h('div', { className: 'at-tcpick' },
						h(HostSkillPicker, { t, selectedNames: pending.map((skill) => skill.name), disabled: busy, onChoose: (name) => stage({ name, kind: 'host' }), onImportMarkdown: importMarkdown }),
						h('button', { type: 'button', className: 'at-btn', onClick: () => setPick(pick === 'existing' ? '' : 'existing') }, withIco('store', t('tcAddExisting'))),
						h('button', { type: 'button', className: 'at-btn', onClick: () => setPick(pick === 'write' ? '' : 'write') }, withIco('pen', t('tcWriteOwn')))),
					pick === 'existing' ? h('div', { className: 'at-tcpanel' }, h('select', { value: pickFrom, onChange: (e) => setPickFrom(e.target.value) }, h('option', { value: '' }, t('tcPick')), installable.map((sk) => h('option', { key: sk.talent + '::' + sk.name, value: sk.talent + '::' + sk.name }, sk.name + ' — ' + sk.talentName))), h('button', { type: 'button', className: 'at-btn at-btn-primary', onClick: addExisting }, t('tcAdd'))) : null,
					pick === 'write' ? h('div', { className: 'at-tcpanel' }, h('input', { value: skName, placeholder: t('tcSkillName'), onChange: (e) => setSkName(e.target.value) }), h('textarea', { value: skBody, placeholder: t('tcSkillBody'), onChange: (e) => setSkBody(e.target.value) }), h('button', { type: 'button', className: 'at-btn at-btn-primary', onClick: addWritten }, t('tcAdd'))) : null),
				error ? h('div', { className: 'at-modalerror', role: 'alert' }, error) : null,
				h('div', { className: 'at-modalactions' },
					h('button', { type: 'button', className: 'at-btn', onClick: onCancel }, withIco('close', t('cancel'))),
					h('button', { type: 'button', className: 'at-btn at-btn-primary', disabled: !form.name.trim() || busy, onClick: save }, withIco('check', busy ? t('tcSaving') : t('tcSave')))));
		}
		function TeamComposer({ t, talents, onSaved, onCancel }) {
			const [draft, setDraft] = React.useState({ name: '', description: '', members: [], lead: 0 });
			const [query, setQuery] = React.useState('');
			const [focus, setFocus] = React.useState('');
			const [busy, setBusy] = React.useState(false);
			const [error, setError] = React.useState('');
			const shown = filterTalents(talents, query, '');
			const byId = (id) => (talents || []).find((x) => x.id === id);
			const focused = byId(focus) || shown[0] || null;
			function add(talent) { setDraft((d) => ({ ...d, members: [...d.members, { talent: talent.id, name: '' }] })); }
			function remove(index) { setDraft((d) => ({ ...d, members: d.members.filter((_, i) => i !== index), lead: d.lead === index ? 0 : d.lead > index ? d.lead - 1 : d.lead })); }
			function rename(index, name) { setDraft((d) => ({ ...d, members: d.members.map((m, i) => (i === index ? { ...m, name } : m)) })); }
			async function save() {
				const body = teamDraftToBody(draft);
				if (!body.name || body.members.length === 0 || busy) return;
				setBusy(true); setError('');
				try {
					const res = await fetch('/ai-team/api/teams', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
					const out = await res.json().catch(() => null);
					if (!res.ok) throw new Error((out && out.error && out.error.message) || ('HTTP ' + res.status));
					onSaved(out.team);
				} catch (err) {
					setError((err && err.message) || String(err));
				} finally {
					setBusy(false);
				}
			}
			// 三栏：人才列表 → 选中人才的简介（加入）→ 已组的团队（改名、定负责人、移除）。按钮在弹窗右上角。
			return h(React.Fragment, null,
				h('div', { className: 'at-modalactions' },
					h('button', { type: 'button', className: 'at-btn', onClick: onCancel }, withIco('back', t('teamBack'))),
					h('button', { type: 'button', className: 'at-btn at-btn-primary', disabled: busy || !draft.name.trim() || draft.members.length === 0, onClick: save }, withIco('check', busy ? t('saving') : t('teamSave')))),
				h('div', { className: 'at-modalmeta' }, t('teamComposeHint')),
				h('div', { className: 'at-fieldrow' },
					h('label', { className: 'at-field' }, h('span', null, t('teamName')), h('input', { value: draft.name, onChange: (e) => setDraft({ ...draft, name: e.target.value }), autoFocus: true })),
					h('label', { className: 'at-field' }, h('span', null, t('teamDesc')), h('input', { value: draft.description, onChange: (e) => setDraft({ ...draft, description: e.target.value }) }))),
				error ? h('div', { className: 'at-modalerror', role: 'alert' }, error) : null,
				h('div', { className: 'at-teamcomposer' },
					h('div', { className: 'at-pane' },
						h('div', { className: 'at-panetitle' }, t('teamPick')),
						h('input', { className: 'at-marketsearch', type: 'search', value: query, placeholder: t('talentSearch'), 'aria-label': t('talentSearch'), onChange: (e) => setQuery(e.target.value) }),
						talents === null ? h('div', { className: 'at-modalmeta' }, t('talentLoading')) : h('div', { className: 'at-panelist', role: 'listbox', 'aria-label': t('teamPick') }, shown.map((talent) => h('button', {
							key: talent.id,
							type: 'button',
							role: 'option',
							className: 'at-pickrow',
							'aria-selected': focused && focused.id === talent.id ? 'true' : 'false',
							onClick: () => setFocus(talent.id),
							onDoubleClick: () => add(talent),
						}, h('span', { className: 'at-talenttop' }, h(Avatar, { name: talent.name, seed: avatarSeed(talent.name), avatar: talent.avatar, size: 22 }), h('span', null, talent.name, ' ', h('span', { className: 'at-pickrole' }, talent.role))), talent.duty ? h('span', { className: 'at-pickrole' }, t(DUTY_LABEL[talent.duty])) : null)))),
					h('div', { className: 'at-pane' },
						h('div', { className: 'at-panetitle' }, t('teamPickDetail')),
						focused ? h('div', { className: 'at-talent' },
							h(TalentInfo, { t, talent: focused, full: true }),
							h('div', { className: 'at-talentfoot' },
								h('span', { className: 'at-modalmeta' }, [focused.category, ...(focused.tags ?? [])].filter(Boolean).join(' · ')),
								h('span', { className: 'at-tcpick' }, h('button', { type: 'button', className: 'at-btn at-btn-small at-btn-primary', onClick: () => add(focused) }, withIco('plus', t('teamAdd'), 12)))))
							: h('div', { className: 'at-modalmeta' }, t('teamPickDetailEmpty'))),
					h('div', { className: 'at-pane' },
						h('div', { className: 'at-panetitle' }, t('teamMembers') + ' · ' + draft.members.length),
						draft.members.length === 0 ? h('div', { className: 'at-modalmeta' }, t('teamEmptyPick')) : h('div', { className: 'at-teamrows' }, draft.members.map((m, i) => {
							const talent = byId(m.talent) || { name: m.talent, role: '' };
							return h('div', { key: i, className: 'at-teamrow' },
								h(Avatar, { name: m.name || talent.name, seed: avatarSeed(m.name || talent.name), avatar: talent.avatar, size: 24 }),
								h('input', { value: m.name, placeholder: talent.name, 'aria-label': t('teamName'), onChange: (e) => rename(i, e.target.value), onFocus: () => setFocus(m.talent) }),
								h('span', { className: 'at-modalmeta' }, talent.role),
								h('label', { className: 'at-teamlead' }, h('input', { type: 'radio', name: 'team-lead', checked: draft.lead === i, onChange: () => setDraft({ ...draft, lead: i }) }), t('teamLead')),
								h('button', { type: 'button', className: 'at-btn at-btn-small at-iconbtn', 'aria-label': t('tcRemove'), title: t('tcRemove'), onClick: () => remove(i) }, h(Ico, { name: 'close', size: 12 })));
						})))));
		}
		function ModelFields({ t, catalog, provider, model, effort, onEffort, onProvider, onModel, error }) {
			const providers = Array.isArray(catalog?.providers) ? catalog.providers.slice() : [];
			// 推理等级按「提供商 + 模型」按需解析：不同模型支持的档位不同，宿主也随时可能
			// 换适配器，写死一份档位表必然漂移。查不到（服务/适配器报错）与「该模型没有档位」
			// 分开提示，前者不该让用户以为模型不支持推理。
			const [efforts, setEfforts] = React.useState(null);
			const [effortsError, setEffortsError] = React.useState('');
			const [effortsLoading, setEffortsLoading] = React.useState(false);
			React.useEffect(() => {
				let alive = true;
				const routeProvider = provider.trim();
				const routeModel = model.trim();
				if (routeProvider === '' || routeModel === '') {
					setEfforts(null);
					setEffortsError('');
					setEffortsLoading(false);
					return () => { alive = false; };
				}
				setEffortsLoading(true);
				const query = '?provider=' + encodeURIComponent(routeProvider) + '&model=' + encodeURIComponent(routeModel);
				fetch('/ai-team/api/model-efforts' + query, { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const body = await response.json().catch(() => null);
						if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
						return body;
					})
					.then((body) => {
						if (!alive) return;
						// 端点用 ok:false 表达「查不到」：不能当成「该模型没有档位」，否则用户
						// 会以为模型不支持推理，而实际是适配器没回答。
						if (body !== null && typeof body === 'object' && body.ok === false) {
							throw new Error(body?.error?.message ?? t('memberReasoningError'));
						}
						setEfforts({ efforts: Array.isArray(body?.efforts) ? body.efforts : [], defaultEffort: body?.defaultEffort ?? null });
						setEffortsError('');
					})
					.catch((cause) => {
						if (!alive) return;
						setEfforts({ efforts: [], defaultEffort: null });
						setEffortsError(cause?.message ?? String(cause));
					})
					.finally(() => { if (alive) setEffortsLoading(false); });
				return () => { alive = false; };
			}, [provider, model]);
			const availableEfforts = Array.isArray(efforts?.efforts) ? efforts.efforts : [];
			const effortOptions = availableEfforts.slice();
			// 账本里已有的档位若不在当前列表（模型换过/宿主改了档位），保留它以免静默改写。
			if (typeof effort === 'string' && effort !== '' && !effortOptions.some((entry) => entry.id === effort)) {
				effortOptions.push({ id: effort, name: effort });
			}
			const effortHint = effortsError
				? tf(t, 'memberReasoningError', { message: effortsError })
				: efforts !== null && availableEfforts.length === 0 && effortsLoading === false
					? t('memberReasoningNone')
					: '';
			if (provider !== '' && !providers.some((entry) => entry.id === provider)) {
				providers.unshift({ id: provider, name: provider, models: model === '' ? [] : [{ id: model, name: model }], modelCount: model === '' ? 0 : 1 });
			}
			const selected = providers.find((entry) => entry.id === provider);
			const models = Array.isArray(selected?.models) ? selected.models.slice() : [];
			if (model !== '' && !models.some((entry) => entry.id === model)) models.unshift({ id: model, name: model });
			const fallbackProvider = catalog?.defaultModel?.provider ?? '';
			const fallbackModel = catalog?.defaultModel?.model ?? '';
			const chooseProvider = (event) => {
				const next = event.target.value;
				onProvider(next);
				if (next === '') {
					onModel('');
					return;
				}
				if (fallbackProvider === next && fallbackModel !== '') {
					onModel(fallbackModel);
					return;
				}
				const entry = providers.find((candidate) => candidate.id === next);
				onModel(entry?.models?.[0]?.id ?? '');
			};
			const hint = error
				? error
				: catalog === null
					? t('memberModelsLoading')
					: providers.length === 0
						? t('memberNoProviders')
						: provider !== '' && models.length === 0
							? t('memberNoModels')
							: '';
			return h('div', { className: 'at-modelfields' },
				h('div', { className: 'at-fieldrow' },
					h('label', { className: 'at-field' }, h('span', null, t('memberProvider')),
						h('select', { value: provider, onChange: chooseProvider },
							h('option', { value: '' }, t('memberProviderDefault')),
							providers.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name + (entry.modelCount ? ' · ' + entry.modelCount : ''))),
						)
					),
					h('label', { className: 'at-field' }, h('span', null, t('memberModel')),
						h('select', {
							value: model,
							disabled: provider === '' || models.length === 0,
							onChange: (event) => onModel(event.target.value),
						},
							h('option', { value: '' }, t('memberModelDefault')),
							models.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name === entry.id ? entry.id : entry.name + ' · ' + entry.id)),
						)
					),
					h('label', { className: 'at-field' }, h('span', null, t('memberReasoning')),
						h('select', {
							value: typeof effort === 'string' ? effort : '',
							disabled: provider === '' || model === '' || effortsLoading,
							onChange: (event) => onEffort(event.target.value),
						},
							h('option', { value: '' }, t('memberReasoningDefault')),
							effortOptions.map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name === entry.id ? entry.id : entry.name + ' · ' + entry.id)),
						)
					)
				),
				hint ? h('div', { className: 'at-fieldhint' }, hint) : null,
				effortHint ? h('div', { className: 'at-fieldhint' }, effortHint) : null);
		}

		// <stream-follow>
		/**
		 * 主对话的「跟随最新」判定（#33：打开主对话总停在最早的消息，要手动拖到底）。
		 * 只读写传入元素的 scrollTop/scrollHeight/clientHeight，不碰 DOM 结构，便于单测。
		 *   - 打开主对话 / 切项目（reset）后贴底，内容晚到或变高时继续贴底；
		 *   - 用户停在底部附近（≤ threshold）即视为跟随，新消息到达自动贴底；
		 *   - 用户上翻后不动其位置（数据刷新不得改变用户滚动位置），只累计未读数，
		 *     由「↓ N 条新消息」按钮（jump）回到底部。
		 */
		function createStreamFollower({ threshold = 48 } = {}) {
			let pinned = true;
			let unseen = 0;
			let count = null;
			const distance = (el) => el.scrollHeight - el.scrollTop - el.clientHeight;
			const bottom = (el) => Math.max(0, el.scrollHeight - el.clientHeight);
			return {
				reset() { pinned = true; unseen = 0; count = null; },
				onScroll(el) {
					pinned = distance(el) <= threshold;
					if (pinned) unseen = 0;
					return unseen;
				},
				/** 消息数或内容变化后调用；返回 { scrollTo: number|null, unseen }。 */
				onContent(el, nextCount) {
					const grown = count === null ? 0 : Math.max(0, nextCount - count);
					count = nextCount;
					if (pinned) { unseen = 0; return { scrollTo: bottom(el), unseen }; }
					unseen += grown;
					return { scrollTo: null, unseen };
				},
				/** 布局变高（卡片展开、字体晚到）时调用：跟随中才贴底。 */
				onResize(el) { return pinned ? bottom(el) : null; },
				jump(el) { pinned = true; unseen = 0; return bottom(el); },
				get pinned() { return pinned; },
			};
		}
		// </stream-follow>

		// <textarea-fit>
		/**
		 * 输入框随内容长高（#65：输入框只显示一两行，长文看不全也拉不大）。
		 *   - 高度 = max(内容高度, 用户拖出来的高度)，封顶 maxHeight，超出才出滚动条；
		 *   - 用户拖动右下角改过高度（与上次自适应结果不同）即记为下限，清空发送后保持；
		 * 只读写传入元素的 style/dataset/scrollHeight/offsetHeight，便于单测。
		 */
		function fitTextarea(el, maxHeight) {
			if (el === null || el === undefined || el.style === undefined) return null;
			const floor = Number(el.dataset?.userHeight) || 0;
			el.style.height = 'auto';
			const want = Math.max(el.scrollHeight, floor);
			const height = Math.min(want, maxHeight);
			el.style.height = height + 'px';
			el.style.overflowY = want > maxHeight ? 'auto' : 'hidden';
			if (el.dataset) el.dataset.fitHeight = String(height);
			return height;
		}
		/** 拖动结束时调用：高度与自适应结果不同 = 用户手动调过，记为下限。 */
		function rememberTextareaDrag(el) {
			if (el === null || el === undefined || !el.dataset) return null;
			const fitted = Number(el.dataset.fitHeight) || 0;
			if (Math.abs(el.offsetHeight - fitted) <= 2) return null;
			el.dataset.userHeight = String(el.offsetHeight);
			return el.offsetHeight;
		}
		// </textarea-fit>

		/** 输入框自适应的 React 接线（主对话与任务回复共用）；封顶为窗口高度的 45%，至少 160px。 */
		function useFitTextarea(ref, value) {
			React.useLayoutEffect(() => {
				const viewport = Number(globalThis.innerHeight) || 800;
				fitTextarea(ref?.current, Math.max(160, Math.floor(viewport * 0.45)));
			}, [ref, value]);
		}

		// <member-copy>
		// 头像：插件本机按名字画（@suifei/hash-avatar 运行时从 npm 取 latest），人才与按原名招来的成员是同一张脸。
		const AVATAR_ROUTE = '/ai-team/api/avatar.svg';
		/** 库还没报上来之前认的取值（与 lib/domain/avatar.js 的 BASE_OPTIONS 同）。 */
		const AVATAR_BASE_OPTIONS = { genders: ['male', 'female', 'neutral'], ages: ['baby', 'teen', 'youth', 'middle', 'old'], races: ['asian', 'white', 'black', 'brown', 'auto'], groups: { human: ['asian', 'white', 'black', 'brown', 'auto'] }, arts: ['flat'] };
		/** 当前头像库：版本进图片地址（换版本即换地址，旧缓存不挡新图），可选值给挑选界面。由 /ai-team/api/avatar/meta 填。 */
		const AVATAR_META = { version: '', options: AVATAR_BASE_OPTIONS };
		function setAvatarMeta(body) {
			const o = body && body.options;
			const list = (value, fallback) => (Array.isArray(value) && value.length > 0 ? value.filter((x) => typeof x === 'string') : fallback);
			const groups = o && o.groups && typeof o.groups === 'object' ? Object.fromEntries(Object.entries(o.groups).filter(([, v]) => Array.isArray(v) && v.length > 0)) : {};
			AVATAR_META.version = body && typeof body.version === 'string' ? body.version : '';
			AVATAR_META.options = o ? { genders: list(o.genders, AVATAR_BASE_OPTIONS.genders), ages: list(o.ages, AVATAR_BASE_OPTIONS.ages), races: list(o.races, AVATAR_BASE_OPTIONS.races), groups: Object.keys(groups).length > 0 ? groups : AVATAR_BASE_OPTIONS.groups, arts: list(o.arts, AVATAR_BASE_OPTIONS.arts) } : AVATAR_BASE_OPTIONS;
			return AVATAR_META;
		}
		/** 选项的显示名：有翻译用翻译，库新增、还没配名字的显示原 id。 */
		function avatarLabel(t, key, prefix = 'avatar_') {
			const text = typeof t === 'function' ? t(prefix + key) : '';
			return typeof text === 'string' && text !== '' && !text.endsWith(prefix + key) ? text : key;
		}
		/** 挑选后的新参数；画风选回库的第一个（默认 flat）就不写进参数。 */
		function avatarPickNext(current, key, option) {
			const next = { ...current, [key]: option };
			if (key === 'art' && option === AVATAR_META.options.arts[0]) delete next.art;
			return next;
		}
		/** 没设过头像、也查不到来源人才的成员：亚洲人、青年、性别不指定。 */
		const AVATAR_FALLBACK = { gender: 'neutral', age: 'youth', race: 'asian' };
		/** 自建时的初始选项：亚洲人、青年、男。 */
		const AVATAR_PICK_DEFAULT = { gender: 'male', age: 'youth', race: 'asian' };
		/** 当前项目成员名 → { seed, avatar }，给只拿到名字的地方（消息、人员池）用。 */
		const AVATAR_INDEX = new Map();
		/** 画像种子就是名字：人才和按原名招来的成员同一张脸；改名换脸，参数不变。 */
		function avatarSeed(name) {
			return String(name ?? '').trim() || '?';
		}
		function avatarUrl(seed, avatar, size) {
			const o = AVATAR_META.options;
			const lists = { gender: o.genders, age: o.ages, race: o.races };
			const pick = (key) => (lists[key].includes(avatar && avatar[key]) ? avatar[key] : AVATAR_FALLBACK[key]);
			const px = Math.max(16, Math.min(1024, Math.round((Number(size) || 24) * 2)));
			const art = avatar && o.arts.includes(avatar.art) && avatar.art !== o.arts[0] ? '&art=' + avatar.art : '';
			const version = AVATAR_META.version ? '&v=' + encodeURIComponent(AVATAR_META.version) : '';
			return AVATAR_ROUTE + '?name=' + encodeURIComponent(String(seed ?? '')) + '&gender=' + pick('gender') + '&age=' + pick('age') + '&race=' + pick('race') + art + '&size=' + px + version;
		}
		/** 成员的头像参数：自己设过的 > 来源人才的 > 默认（负责人按中年）。 */
		function memberAvatarOf(agent, talents) {
			if (agent && agent.avatar) return agent.avatar;
			const talent = (Array.isArray(talents) ? talents : []).find((x) => x && x.id === (agent && agent.talent));
			if (talent && talent.avatar) return talent.avatar;
			return { ...AVATAR_FALLBACK, age: agent && agent.duty === 'lead' ? 'middle' : AVATAR_FALLBACK.age };
		}
		function rememberAvatars(agents, talents) {
			AVATAR_INDEX.clear();
			for (const agent of Array.isArray(agents) ? agents : []) {
				if (agent && agent.kind !== 'human' && agent.name) AVATAR_INDEX.set(agent.name, { seed: avatarSeed(agent.name), avatar: memberAvatarOf(agent, talents) });
			}
		}
		/**
		 * 复制成员（#65：想要两个「玄策」一起写代码，只能手工重填一遍）。
		 * 沿用角色、人格、运行配方、模型、输出上限与技能；不带笔记、会话与任务（那是原成员自己的经历）。
		 * 名字取「原名去掉尾部数字 + 最小未占用序号」：玄策 → 玄策2，再复制玄策2 → 玄策3。
		 */
		function copyMemberDraft(source, takenNames) {
			const taken = new Set((Array.isArray(takenNames) ? takenNames : []).map((name) => String(name ?? '').trim()));
			const base = String(source?.name ?? '').trim().replace(/\s*\d+$/, '') || 'agent';
			let n = 2;
			while (taken.has(base + n)) n += 1;
			const config = source?.config ?? {};
			const maxTokens = Number(config.maxTokens);
			return {
				name: base + n,
				role: typeof source?.role === 'string' ? source.role : '',
				personality: typeof source?.personality === 'string' ? source.personality : '',
				preset: config.preset ?? source?.preset ?? 'standard',
				provider: config.provider ?? '',
				model: config.model ?? '',
				reasoningEffort: config.reasoningEffort ?? '',
				maxTokens: Number.isSafeInteger(maxTokens) && maxTokens > 0 ? maxTokens : null,
				skills: (Array.isArray(source?.skills) ? source.skills : []).filter((skill) => typeof skill === 'string' && skill.trim() !== ''),
				sourceName: String(source?.name ?? ''),
				avatar: source?.avatar ?? null,
			};
		}
		/**
		 * 人才市场「招聘」：按人才预填新增成员表单（与复制成员同一份草稿形状），名字被占用时加序号；
		 * 记下来源人才与版本、职责，随 member.add 写进账本。
		 */
		function hireTalentDraft(talent, takenNames) {
			const taken = new Set((Array.isArray(takenNames) ? takenNames : []).map((name) => String(name ?? '').trim()));
			const base = String(talent?.name ?? '').trim() || 'agent';
			let name = base;
			for (let n = 2; taken.has(name); n += 1) name = base + n;
			const model = talent?.model ?? {};
			return {
				name,
				role: typeof talent?.role === 'string' ? talent.role : '',
				personality: typeof talent?.personality === 'string' ? talent.personality : '',
				preset: 'standard',
				provider: model.provider ?? '',
				model: model.model ?? '',
				reasoningEffort: model.reasoningEffort ?? '',
				maxTokens: null,
				skills: (Array.isArray(talent?.skills) ? talent.skills : []).filter((skill) => typeof skill === 'string' && skill.trim() !== ''),
				sourceName: base,
				talent: { id: String(talent?.id ?? ''), version: String(talent?.version ?? '') },
				duty: ['lead', 'qa', 'executor'].includes(talent?.duty) ? talent.duty : null,
				avatar: talent?.avatar ?? null,
			};
		}
		/** 人才市场筛选：分类精确匹配；关键词在名字、岗位、分类、标签、说明、技能里找（不分大小写）。 */
		function filterTalents(talents, query, category) {
			const q = String(query ?? '').trim().toLowerCase();
			return (Array.isArray(talents) ? talents : []).filter((talent) => {
				if (category && talent.category !== category) return false;
				if (q === '') return true;
				return [talent.name, talent.role, talent.category, talent.description, ...(talent.tags ?? []), ...(talent.skills ?? [])]
					.some((field) => String(field ?? '').toLowerCase().includes(q));
			});
		}
		function blankTalentForm() {
			return { name: '', role: '', duty: 'executor', category: '', tags: '', personality: '', avatar: { ...AVATAR_PICK_DEFAULT } };
		}
		/** 新建人才表单 → POST /api/talents 的请求体：标签按逗号/顿号/空白拆开，职责只认三种。 */
		function talentFormToBody(form) {
			const tags = String((form && form.tags) || '').split(/[,，、\s]+/).map((x) => x.trim()).filter(Boolean);
			return {
				name: String((form && form.name) || '').trim(),
				role: String((form && form.role) || '').trim(),
				duty: ['lead', 'qa', 'executor'].includes(form && form.duty) ? form.duty : 'executor',
				category: String((form && form.category) || '').trim(),
				tags,
				personality: String((form && form.personality) || '').trim(),
				...(form && form.avatar ? { avatar: form.avatar } : {}),
			};
		}
		/**
		 * 「存为人才」：保留宿主技能引用，暂存可从成员复制的技能，单列找不到的技能。
		 */
		function talentCreatorInit(initial) {
			const draft = (initial && initial.draft) || {};
			const skills = Array.isArray(draft.skills) ? draft.skills : [];
			return {
				form: { name: String(draft.name || ''), role: String(draft.role || ''), duty: ['lead', 'qa', 'executor'].includes(draft.duty) ? draft.duty : 'executor', category: String(draft.category || ''), tags: (Array.isArray(draft.tags) ? draft.tags : []).join(', '), personality: String(draft.personality || ''), avatar: draft.avatar ? { ...draft.avatar } : { ...AVATAR_PICK_DEFAULT } },
				pending: skills.filter((x) => x && x.found).map((x) => x.host === true
					? { name: x.name, kind: 'host' }
					: { name: x.name, kind: 'member', fromProject: initial.projectId, fromMember: initial.memberId }),
				missing: skills.filter((x) => x && !x.found).map((x) => x.name),
				model: draft.model && (draft.model.provider || draft.model.model) ? draft.model : null,
				sourceName: String(draft.name || ''),
			};
		}
		/** 组队草稿 → POST /api/teams 请求体：成员只带人才 id 与（改过的）名字；负责人按下标，越界退回第一位。 */
		function teamDraftToBody(draft) {
			const members = (Array.isArray(draft && draft.members) ? draft.members : []).filter((m) => m && m.talent).map((m) => (String(m.name || '').trim() ? { talent: m.talent, name: String(m.name).trim() } : { talent: m.talent }));
			const lead = Number.isInteger(draft && draft.lead) && draft.lead >= 0 && draft.lead < members.length ? draft.lead : 0;
			return { name: String((draft && draft.name) || '').trim(), description: String((draft && draft.description) || '').trim(), members, lead };
		}
		/** 团队一行摘要：负责人打星，其余按名字列出。 */
		function teamMembersLine(team) {
			return (Array.isArray(team && team.members) ? team.members : []).map((m) => (m.id === team.lead ? '★' : '') + m.name + (m.role ? '·' + m.role : '')).join('、');
		}
		// </member-copy>

		// <composer-rich>
		/**
		 * 输入框里的 @ 与附件（#65）。纯函数，便于单测；服务端用同一份花名册规则识别 @（rich-message.js）。
		 * mentionQuery：光标前最近的 @ 到光标之间没有空白、不超过 16 字时，返回 { start, query }。
		 */
		function mentionQuery(text, caret) {
			const before = String(text ?? '').slice(0, caret);
			const at = before.lastIndexOf('@');
			if (at === -1) return null;
			const query = before.slice(at + 1);
			if (/\s/.test(query) || query.length > 16) return null;
			return { start: at, query };
		}
		/** 在岗 agent 中名字以 query 开头的排前、包含的排后，最多 8 个。 */
		function mentionCandidates(agents, query) {
			const q = String(query ?? '').toLowerCase();
			const active = (Array.isArray(agents) ? agents : []).filter((agent) => agent?.status !== 'retired' && typeof agent?.name === 'string' && agent.name !== '');
			const starts = active.filter((agent) => agent.name.toLowerCase().startsWith(q));
			const contains = active.filter((agent) => !agent.name.toLowerCase().startsWith(q) && agent.name.toLowerCase().includes(q));
			return [...starts, ...contains].slice(0, 8);
		}
		/** 用「@名字 」替换 start..caret，返回新文本与新光标。 */
		function applyMention(text, start, caret, name) {
			const value = String(text ?? '');
			const inserted = '@' + name + ' ';
			return { text: value.slice(0, start) + inserted + value.slice(caret), caret: start + inserted.length };
		}
		const ATTACH_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
		/** 浏览器 File → 上传种类：宿主收的四种图片走 image（会规范化、给模型看），其余一律原样作为文件。 */
		function attachmentKind(file) {
			return ATTACH_IMAGE_TYPES.includes(file?.type) ? 'image' : 'file';
		}
		function fmtBytes(bytes) {
			const n = Number(bytes) || 0;
			if (n < 1024) return n + ' B';
			if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10 * 1024 ? 1 : 0) + ' KB';
			return (n / 1024 / 1024).toFixed(1) + ' MB';
		}
		// </composer-rich>

		/**
		 * 滚动容器「跟随最新」的 React 接线（主对话、任务记录共用这一份）。
		 *   key   变化即重置并贴底（切项目/标签/任务）；
		 *   shown 容器在场时才量尺寸；
		 *   count/tail 条目数与最后一条的标识，变化即按 follower 判定贴底或累计未读。
		 * 只用 useLayoutEffect：尺寸读写要在绘制前完成，避免先闪到顶部再跳到底。
		 */
		function useFollowLatest({ key, shown, count, tail }) {
			const ref = React.useRef(null);
			const followerRef = React.useRef(null);
			if (followerRef.current === null) followerRef.current = createStreamFollower();
			const [unseen, setUnseen] = React.useState(0);
			React.useLayoutEffect(() => {
				followerRef.current.reset();
				setUnseen(0);
			}, [key]);
			React.useLayoutEffect(() => {
				const el = ref.current;
				if (!shown || el === null || el === undefined) return;
				const step = followerRef.current.onContent(el, count);
				if (step.scrollTo !== null) el.scrollTop = step.scrollTo;
				setUnseen(step.unseen);
			}, [key, shown, count, tail]);
			React.useLayoutEffect(() => {
				const el = ref.current;
				if (!shown || el === null || el === undefined || typeof ResizeObserver !== 'function') return undefined;
				// 观察每个直接子块：容器自身高度固定，内容变高（卡片展开、字体晚到）只体现在子块上。
				const observer = new ResizeObserver(() => {
					const to = followerRef.current.onResize(el);
					if (to !== null) el.scrollTop = to;
				});
				for (const child of Array.from(el.children ?? [])) observer.observe(child);
				return () => observer.disconnect();
			}, [key, shown, count]);
			return {
				ref,
				unseen,
				onScroll: (event) => setUnseen(followerRef.current.onScroll(event.currentTarget)),
				jump: () => {
					const el = ref.current;
					if (el !== null && el !== undefined) el.scrollTop = followerRef.current.jump(el);
					setUnseen(0);
				},
			};
		}

		/** 「↓ N 条新消息」：零高度锚点 + 绝对定位按钮，不进文档流，不改变任何滚动位置。 */
		function JumpToLatest({ t, unseen, onJump }) {
			if (!(unseen > 0)) return null;
			return h('div', { className: 'at-streamjumpanchor' },
				h('button', { className: 'at-streamjump', type: 'button', onClick: onJump },
					h(Ico, { name: 'down', size: 12 }), tf(t, 'streamUnseen', { count: unseen })));
		}

		async function bootstrapResponseError(response, t) {
			const label = 'HTTP ' + response.status + ' for /ai-team/api/bootstrap';
			if (response.status !== 503) return new Error(label);
			let code;
			try { code = (await response.json())?.error?.code; } catch {}
			if (code === 'BOOT_FAILED') return new Error(label + ' (' + code + '). ' + t('bootFailure503'));
			if (code === 'E_TRUST_FENCE_UNAVAILABLE') return new Error(label + ' (' + code + '). ' + t('bootConnection503'));
			return new Error(label + '. ' + t('bootUnknown503'));
		}

		function Workbench({ t, ctx, initialBoardProject = '' }) {
			const [phase, setPhase] = React.useState('loading');
			const [data, setData] = React.useState(null);
			const [loadError, setLoadError] = React.useState('');
			const [projectId, setProjectId] = React.useState(initialBoardProject);
			const [scope, setScope] = React.useState('project');
			const [tab, setTab] = React.useState(initialBoardProject ? 'board' : 'main');
			const [selected, setSelected] = React.useState('');
			const [threadOpen, setThreadOpen] = React.useState(false);
			const [draftMode, setMode] = React.useState('discuss');
			const [qaTask, setQaTask] = React.useState(false);
			const [taskDefinition, setTaskDefinition] = React.useState('');
			const [qaChecklistText, setQaChecklistText] = React.useState('');
			const [draft, setDraft] = React.useState('');
			const [note, setNote] = React.useState('');
			const [toasts, setToasts] = React.useState([]);
			const [rightNote, setRightNote] = React.useState('');
			const [reply, setReply] = React.useState('');
			const [follows, setFollows] = React.useState({});
			const [doneOpen, setDoneOpen] = React.useState(true);
			const [boardFilter, setBoardFilter] = React.useState('all');
			const [converting, setConverting] = React.useState(false);
			const [cTitle, setCTitle] = React.useState('');
			const [cDod, setCDod] = React.useState('');
			const [acceptChecked, setAcceptChecked] = React.useState(false);
			const [qaChecks, setQaChecks] = React.useState([]);
			const [addOpen, setAddOpen] = React.useState(false);
			const [mCopy, setMCopy] = React.useState(null);
			// 人才市场（「添加成员」弹窗第一页）：可招聘的人才、筛选条件与当前页。
			const [mTab, setMTab] = React.useState('market');
			const [talents, setTalents] = React.useState(null);
			// 头像库 meta 到了就重画一遍（图片地址带上库版本、挑选界面换成库的可选值）。
			const [, setAvatarRev] = React.useState(0);
			const [talentError, setTalentError] = React.useState('');
			const [catalogInfo, setCatalogInfo] = React.useState(null);
			const [catalogBusy, setCatalogBusy] = React.useState(false);
			const [catalogNote, setCatalogNote] = React.useState('');
			const [talentQuery, setTalentQuery] = React.useState('');
			const [talentCategory, setTalentCategory] = React.useState('');
			// 「存为人才」：成员草稿（服务端生成），预填新建人才页。
			const [talentInit, setTalentInit] = React.useState(null);
			const [mName, setMName] = React.useState('');
			const [mRole, setMRole] = React.useState('');
			const [mAvatar, setMAvatar] = React.useState(null);
			const [mPrompt, setMPrompt] = React.useState('');
			const [mProvider, setMProvider] = React.useState('');
			const [mEffort, setMEffort] = React.useState('');
			const [mModel, setMModel] = React.useState('');
			const [modelCatalog, setModelCatalog] = React.useState(null);
			const [modelCatalogError, setModelCatalogError] = React.useState('');
			const [mOwner, setMOwner] = React.useState(false);
			const [mBusy, setMBusy] = React.useState(false);
			const [mError, setMError] = React.useState('');
			const [profileAgent, setProfileAgent] = React.useState(null);
			const [pName, setPName] = React.useState('');
			const [pRole, setPRole] = React.useState('');
			const [pAvatar, setPAvatar] = React.useState(null);
			const [pPersonality, setPPersonality] = React.useState('');
			const [pPreset, setPPreset] = React.useState('standard');
			const [pProvider, setPProvider] = React.useState('');
			const [pModel, setPModel] = React.useState('');
			const [pMaxTokens, setPMaxTokens] = React.useState('');
			const [pEffort, setPEffort] = React.useState('');
			const [pNote, setPNote] = React.useState('');
			const [pSkill, setPSkill] = React.useState('');
			const [pMessage, setPMessage] = React.useState('');
			const [pEvolve, setPEvolve] = React.useState('');
			const [pTab, setPTab] = React.useState('basic');
			// 人员池「配置模型」弹窗：选中的成员名（null = 关）。
			const [peopleModel, setPeopleModel] = React.useState(null);
			const [newOpen, setNewOpen] = React.useState(false);
			const [nName, setNName] = React.useState('');
			const [nGoal, setNGoal] = React.useState('');
			const [nWorkspace, setNWorkspace] = React.useState('');
			// 新建项目选团队（2d）：团队列表、所选团队、组队面板。
			const [teamList, setTeamList] = React.useState(null);
			const [nTeam, setNTeam] = React.useState('');
			const [teamLoadError, setTeamLoadError] = React.useState('');
			const [teamComposeOpen, setTeamComposeOpen] = React.useState(false);
			const [teamSwitching, setTeamSwitching] = React.useState(false);
			const projectSwitchRef = React.useRef(false);
			const teamLoadSeqRef = React.useRef(0);
			const selectedTeam = (teamList || []).find((entry) => !entry.broken && entry.id === nTeam) || null;
			const [workspaceOpen, setWorkspaceOpen] = React.useState(false);
			const [workspaceDraft, setWorkspaceDraft] = React.useState('');
			const [workspaceError, setWorkspaceError] = React.useState('');
			const [workspaceBusy, setWorkspaceBusy] = React.useState(false);
			const [workspacePicker, setWorkspacePicker] = React.useState(null);
			const workspacePickRequest = React.useRef(0);
			React.useEffect(() => {
				setWorkspacePicker((picker) => (picker && (picker.form === 'new' ? !newOpen : !workspaceOpen) ? null : picker));
				return () => { workspacePickRequest.current += 1; };
			}, [newOpen, workspaceOpen]);
			const [memberViewId, setMemberViewId] = React.useState(null);
			// 人员池（全局层）：进入该 scope 时拉取一次聚合视图。
			const [peopleData, setPeopleData] = React.useState(null);
			const [peopleError, setPeopleError] = React.useState('');
			const [peopleLoading, setPeopleLoading] = React.useState(false);
			// 人员池拉取序号：并发/乱序响应只认最新一次。
			const peopleSeqRef = React.useRef(0);
			// 风险清单（R-07）：进入收件箱时拉取当前项目三类风险。
			const [risksData, setRisksData] = React.useState(null);
			// R-18 任务事件历史。
			const [taskEventsData, setTaskEventsData] = React.useState(null);
			const riskSeqRef = React.useRef(0);
			// R-18 任务事件历史（只读）。
			function openTaskEvents(taskId) {
				fetch(`/ai-team/api/projects/${encodeURIComponent(projectId || '')}/tasks/${encodeURIComponent(taskId)}/events`, { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const payload = await response.json().catch(() => null);
						if (!response.ok) throw new Error(payload?.error?.message ?? ('HTTP ' + response.status));
						setTaskEventsData({ taskId, events: payload.events ?? [] });
					})
					.catch(() => setTaskEventsData(null));
			}
			// R-09 待验收跨项目队列。
			const [pendingRows, setPendingRows] = React.useState(null);
			// 拉取失败与「确实没有待验收」必须可区分（旧实现把失败写成空数组）。
			const [pendingError, setPendingError] = React.useState('');
			function loadPending() {
				fetch('/ai-team/api/pending-acceptance', { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const payload = await response.json().catch(() => null);
						if (!response.ok) throw new Error(payload?.error?.message ?? ('HTTP ' + response.status));
						setPendingRows(Array.isArray(payload?.rows) ? payload.rows : []);
						setPendingError('');
					})
					.catch((error) => setPendingError(error?.message ?? String(error)));
			}
			function loadRisks() {
				const seq = ++riskSeqRef.current;
				fetch('/ai-team/api/risks' + (projectId ? '?project=' + encodeURIComponent(projectId) : ''), { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const payload = await response.json().catch(() => null);
						if (!response.ok) throw new Error(payload?.error?.message ?? ('HTTP ' + response.status));
						if (seq !== riskSeqRef.current) return;
						setRisksData(payload?.risks ?? null);
					})
					.catch(() => { if (seq === riskSeqRef.current) setRisksData(null); })
					.finally(() => { /* 风险区自带空态，不复用 people 的 loading */ });
			}
			// 最新 scope 镜像：SSE 回调在 effect 闭包里拿不到最新值。
			const scopeRef = React.useRef(scope);
			// SSE 断流一次性提示：只提示一次，恢复后重置。
			const streamDownRef = React.useRef(false);
			// 发送在途守卫：双击按钮或连按 Ctrl+Enter 会重复提交同一条消息/回复。
			const sendingRef = React.useRef(false);
			scopeRef.current = scope;
			const [nBusy, setNBusy] = React.useState(false);
			const [nBlueprintMode, setNBlueprintMode] = React.useState(false);
			const [nIntake, setNIntake] = React.useState(emptyBlueprintIntake);
			const [blueprintOptions, setBlueprintOptions] = React.useState([]);
			const [blueprintPreview, setBlueprintPreview] = React.useState(null);
			const [blueprintOpen, setBlueprintOpen] = React.useState('');
			const newProjectBusy = React.useRef(false);
			const [nError, setNError] = React.useState('');
			const [pSuccessor, setPSuccessor] = React.useState('');
			const [pBusy, setPBusy] = React.useState(false);
			const [pError, setPError] = React.useState('');
			const [replyBase, setReplyBase] = React.useState(null);
			// R-06 决策回流高亮：主对话中被指认的 stream 消息 id。
			const [streamHighlight, setStreamHighlight] = React.useState(null);
			// P1b 批量取消的忙碌标志——必须位于 Skeleton early-return 之前
			// （React hooks 数量在渲染间必须恒定，否则 #310）。
			const [cancelAllBusy, setCancelAllBusy] = React.useState(false);
			// P17 同人绑定输入（同上：hooks 必须在 early-return 之前）。
			const [aliasName, setAliasName] = React.useState('');
			const [aliasTarget, setAliasTarget] = React.useState('');
			// 自绘确认/输入对话框（替代原生 prompt/confirm，观感与宿主一致）。
			// dialog: { mode: 'confirm'|'prompt'|'choice', title, body, placeholder,
			//           value, options, resolve } — resolve(false|null|字符串)。
			const [dialog, setDialog] = React.useState(null);
			const dialogSeqRef = React.useRef(0);
			// 每次打开新对话框自增 key：WorkbenchDialog 以全新实例挂载，
			// 输入框的初始值（useState 初值）随之生效。
			const askConfirm = (title, body) => new Promise((resolve) => {
				dialogSeqRef.current += 1;
				setDialog({ mode: 'confirm', title, body, resolve });
			});
			const askPrompt = (title, { placeholder = '', value = '', options = null, optional = false } = {}) => new Promise((resolve) => {
				dialogSeqRef.current += 1;
				setDialog({
					mode: options === null ? 'prompt' : 'choice',
					title,
					placeholder,
					value: value ?? (options && options.length > 0 ? options[0] : ''),
					options,
					optional,
					resolve,
				});
			});
			const rightRef = React.useRef(null);
			const replyRef = React.useRef(null);
			const triggerRef = React.useRef(null);
			const mobileRef = React.useRef(null);
			// #33 主对话跟随最新（useFollowLatest / createStreamFollower）。
			const streamItems = Array.isArray(data?.stream) ? data.stream : [];
			const mainFollow = useFollowLatest({
				key: projectId + '|' + scope + '|' + tab,
				shown: scope === 'project' && tab === 'main' && data !== null,
				count: streamItems.length,
				tail: streamItems.length > 0 ? streamItems[streamItems.length - 1]?.id ?? '' : '',
			});
			const streamRef = mainFollow.ref;
			const streamUnseen = mainFollow.unseen;
			const onStreamScroll = mainFollow.onScroll;
			const jumpToLatest = mainFollow.jump;
			// R-08 快捷键：composer 聚焦句柄 + `?` 帮助浮层开关。
			const composerInputRef = React.useRef(null);
			const [pendingFiles, setPendingFiles] = React.useState([]);
			const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
			const gPrefixRef = React.useRef(0);
			// Latest-data mirror for effects that must react to `selected` alone,
			// and a monotonically increasing load sequence so a stale bootstrap
			// response can never overwrite a newer one.
			const dataRef = React.useRef(null);
			const loadSeqRef = React.useRef(0);
			const applyData = (next) => {
				dataRef.current = next;
				setData(next);
				// 首次使用：默认项目没有工作目录时，插件还不完整可用——直接把「工作
				// 目录」编辑器打开，并把宿主建议的目录填进去，用户确认后才继续。
				if (next?.setupRequired === true && next?.project?.workspacePath === '') {
					setWorkspaceDraft(next.defaultWorkspace ?? '');
					setWorkspaceError('');
					setWorkspaceOpen(true);
				}
			};

			React.useEffect(() => {
				let alive = true;
				const controller = typeof AbortController === 'function' ? new AbortController() : null;
				// The package is @suifei/dsh-ai-team; the Host prefix is /ai-team.
				// 头像要按成员的来源人才取参数：进工作台（切项目）时顺带取人才列表（没设过头像的老成员靠它）。
				void loadTalents();
				// 头像库版本与可选值（首次启动时服务端会等库下载完，最多 15 秒）。
				void loadAvatarMeta();
				const query = projectId ? '?project=' + encodeURIComponent(projectId) : '';
				async function load() {
					const seq = ++loadSeqRef.current;
					let lastError = null;
					try {
						const response = await fetch('/ai-team/api/bootstrap' + query, {
							headers: { accept: 'application/json' },
							signal: controller ? controller.signal : undefined,
						});
						if (!response.ok) throw await bootstrapResponseError(response, t);
						const next = normalizePayload(await response.json());
						if (!next) throw new Error('invalid bootstrap payload');
						if (!alive || seq !== loadSeqRef.current) return;
						if (!dataRef.current && initialBoardProject && !next.projects.some((project) => project.id === initialBoardProject)) {
							throw new Error(t('archivedNote'));
						}
						applyData(next);
						setLoadError('');
						setPhase('ready');
						return;
					} catch (error) {
						lastError = error;
						if (!alive || (controller && controller.signal.aborted)) return;
					}
					if (seq !== loadSeqRef.current) return;
					// First load: an honest error state with retry. Refresh failure:
					// keep the current data, only record the diagnostic.
					if (dataRef.current === null) {
						console.error(PKG + ': bootstrap unavailable', lastError);
						setLoadError(lastError?.message ?? String(lastError ?? 'unknown'));
						setPhase('error');
					} else {
						console.error(PKG + ': bootstrap refresh failed, keeping current data', lastError);
					}
				}
				load();
				// Event-driven refresh only; the Host sends one frame per command and
				// no heartbeat/timer. A project is required — no magic fallback id here.
				// EventSource 只在**临时**失败时自动重连；一旦被判死（readyState
				// CLOSED，例如服务端返回 4xx/5xx），它不会再试，界面会永远停在
				// 「正在自动重连…」的假承诺上。这里自己接管重建，并在恢复后清掉提示。
				let source = null;
				let retryTimer = null;
				let retryDelay = 2000;
				const openStream = () => {
					if (!alive || typeof EventSource !== 'function' || !projectId) return;
					source = new EventSource('/ai-team/api/projects/' + encodeURIComponent(projectId) + '/events');
					source.addEventListener('change', (raw) => {
						if (!alive) return;
						retryDelay = 2000;
						if (streamDownRef.current) {
							streamDownRef.current = false;
							// 恢复后清掉断流提示；否则「正在自动重连」会一直挂着。
							say('');
							pushToast(t('streamUp'));
						}
						try {
							const frame = JSON.parse(raw.data);
							pushToast(notificationText(frame?.event));
						} catch (error) {
							console.error(PKG + ': malformed SSE frame', error);
						}
						// R-05：人员池驻留时，任何团队变化都触发重拉（无定时器，
						// 事件驱动刷新——与宿主 SSE 合帧节奏一致）。
						if (scopeRef.current === 'people') loadPeople();
						load();
					});
					source.addEventListener('error', () => {
						if (!alive) return;
						console.error(PKG + ': event stream unavailable');
						if (!streamDownRef.current) {
							streamDownRef.current = true;
							say(t('streamDown'));
						}
						// CONNECTING 时浏览器自己会重试，保持原样；CLOSED 表示已放弃，
						// 必须由我们按退避重建，否则永远不会恢复。
						if (source !== null && source.readyState === 2) {
							try { source.close(); } catch { /* already closed */ }
							source = null;
							if (retryTimer === null) {
								const delay = retryDelay;
								retryDelay = Math.min(retryDelay * 2, 30000);
								retryTimer = setTimeout(() => { retryTimer = null; openStream(); }, delay);
							}
						}
					});
				};
				openStream();
				return () => {
					alive = false;
					if (controller) controller.abort();
					if (retryTimer !== null) clearTimeout(retryTimer);
					if (source) source.close();
				};
			}, [projectId]);

			React.useEffect(() => {
				let alive = true;
				fetch('/ai-team/api/models', { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const body = await response.json().catch(() => null);
						if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
						return body;
					})
					.then((body) => {
						if (!alive) return;
						setModelCatalog({
							defaultModel: body?.defaultModel ?? null,
							providers: Array.isArray(body?.providers) ? body.providers : [],
						});
						if (body?.ok === false) setModelCatalogError(body?.error?.message ?? t('memberModelsError'));
					})
					.catch((error) => {
						if (alive) setModelCatalogError(error?.message ?? t('memberModelsError'));
					});
				return () => { alive = false; };
			}, []);

			React.useEffect(() => {
				if (!data) return;
				if (!data.projects.some((project) => project.id === projectId)) {
					const active = data.projects.find((project) => project.active);
					setProjectId(active?.id ?? data.projects[0]?.id ?? '');
				}
				if (selected && !data.tasks.some((task) => task.id === selected)) {
					setSelected(data.tasks[0]?.id ?? '');
				}
				if (!selected && data.tasks[0]) setSelected(data.tasks[0].id);
			}, [data, projectId, selected]);

			// Reset the right-panel editing state only when the selected Task
			// changes — a background refresh (SSE) must never wipe a draft the
			// user is typing or QA boxes they already ticked.
			React.useEffect(() => {
				const current = dataRef.current;
				const thread = threadFor(current, selected);
				// 宿主投影里没有 baseSeq：读 headSeq。否则 ConflictBanner 永不出现。
				setReplyBase(thread?.headSeq ?? null);
				setAcceptChecked(false);
				const nextTask = current?.tasks?.find((task) => task.id === selected) ?? current?.tasks?.[0];
				setQaChecks((nextTask?.qaChecklist ?? []).map((item) => ({ item, passed: false })));
				setConverting(false);
				setCTitle('');
				setCDod('');
				setRightNote('');
				// 换任务时清掉上一个任务的事件历史，避免张冠李戴（R-18）。放在既有
				// effect 里而不是新增一个：hook 顺序变化会让 headless 渲染夹具错位。
				setTaskEventsData(null);
			}, [selected]);

			React.useEffect(() => {
				if (!threadOpen) return;
				const node = replyRef.current ?? rightRef.current;
				if (node && typeof node.focus === 'function') node.focus({ preventScroll: true });
			}, [threadOpen, selected]);

			function closeThread() {
				setThreadOpen(false);
				setConverting(false);
				setRightNote('');
				const node = triggerRef.current;
				const focus = () => { try { if (node && node.isConnected) node.focus({ preventScroll: true }); } catch { /* ignore */ } };
				if (typeof requestAnimationFrame === 'function') requestAnimationFrame(focus); else focus();
			}

			React.useEffect(() => {
				if (!threadOpen) return undefined;
				const onKey = (event) => {
					if (event.key !== 'Escape') return;
					// Host overlays handle Escape first (defaultPrevented); don't swallow.
					if (event.defaultPrevented) return;
					// 插件自身的模态（确认/表单）是更上层：让位，先关模态。
					if (MODAL_STACK.length > 0) return;
					event.preventDefault();
					event.stopPropagation();
					if (converting) { setConverting(false); return; }
					closeThread();
				};
				window.addEventListener('keydown', onKey);
				return () => window.removeEventListener('keydown', onKey);
			}, [threadOpen, converting]);

			// R-08 快捷键体系（渐进增强）：`g` 前缀导航（i 收件箱 / b 看板 /
			// p 人员 / c 对话）、`/` 聚焦 composer、`?` 帮助浮层。规则：
			// ① 焦点在输入控件时旁路；② 模态栈非空时让位；③ 序列窗口 600ms。
			React.useEffect(() => {
				const onKey = (event) => {
					if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
					const tag = document.activeElement?.tagName;
					if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
					if (MODAL_STACK.length > 0) return;
					if (event.key === '/') {
						event.preventDefault();
						event.stopPropagation();
						if (composerInputRef.current && typeof composerInputRef.current.focus === 'function') composerInputRef.current.focus();
						return;
					}
					if (event.key === '?') {
						event.preventDefault();
						event.stopPropagation();
						setShortcutsOpen(true);
						return;
					}
					// g 前缀：先按 g 记录时间戳并返回；下一个键才做分发。
					// 旧实现把这两个动作写在同一个 `key !== 'g'` 判断之后，
					// 导致 i/b/p/c 永远走不到（g 前缀导航整体失效）。
					const key = event.key.toLowerCase();
					if (key === 'g') {
						gPrefixRef.current = Date.now();
						return;
					}
					if (Date.now() - gPrefixRef.current > 600) return;
					gPrefixRef.current = 0;
					if (key === 'i') { event.preventDefault(); switchInbox(); }
					else if (key === 'b') { event.preventDefault(); switchBoard(); }
					else if (key === 'p') { event.preventDefault(); openPeople(); }
					else if (key === 'c') { event.preventDefault(); goConversation(); }
				};
				window.addEventListener('keydown', onKey);
				return () => window.removeEventListener('keydown', onKey);
			}, []);

			if (phase === 'error' && !data) {
				return h('div', { className: 'at-root', role: 'alert' },
					h('div', { className: 'at-empty' },
						h('span', { className: 'at-emptyicon', 'aria-hidden': 'true' }, h(Ico, { name: 'alert', size: 28 })),
						h('div', { className: 'at-emptytitle' }, t('loadFailedTitle')),
						h('div', { className: 'at-emptybody' }, loadError || t('loadFailedBody')),
						h('button', { className: 'at-btn', type: 'button', onClick: () => { setPhase('loading'); location.reload(); } }, t('retry'))));
			}
			if (phase === 'loading' || !data) return h(Skeleton, { t });

			const projectRecord = data.projects.find((item) => item.id === projectId) ?? data.projects[0] ?? null;
			const project = projectRecord === null ? null : {
				...projectRecord,
				workspacePath: projectRecord.workspacePath || (data.project?.id === projectRecord.id ? data.project.workspacePath ?? '' : ''),
			};
			const blueprintProgress = data.project?.id === project?.id ? data.blueprint ?? null : null;
			const mode = blueprintProgress ? 'discuss' : draftMode;
			const humanId = (data.members ?? []).find((member) => member.kind === 'human')?.id ?? null;
			const tasks = data.tasks;
			const blueprintTask = blueprintProgress ? tasks.find((task) => task.id === blueprintProgress.taskId) : null;
			const blueprintDecisions = blueprintProgress ? data.inbox.filter((item) => item.projectId === project.id
				&& item.ref?.blueprintDecision === true && item.ref.taskId === blueprintProgress.taskId
				&& (item.state === 'unread' || item.state === 'read')) : [];
			const blueprintDecision = blueprintDecisions.find((item) => item.ref.humanOnly) ?? blueprintDecisions[0];
			const boardTaskCount = tasks.filter((task) => ['pending', 'in_progress', 'pending_acceptance', 'done'].includes(task.status)).length;
			const selectedTask = tasks.find((task) => task.id === selected) ?? tasks[0] ?? null;
			const thread = threadFor(data, selectedTask?.id);
			const quadrants = deriveQuadrants(data);
			// P1b：批量取消全部待处理（逐卡 task.cancel，Human-only；汇总结果）。
			async function cancelAllPending(pendingTasks) {
				if (!Array.isArray(pendingTasks) || pendingTasks.length === 0) return;
				setCancelAllBusy(true);
				let done = 0; let failed = 0;
				try {
					for (const task of pendingTasks) {
						try {
							await runCommand('task.cancel', { taskId: task.id, expectedRevision: task.revision, reason: t('cancelAllHint') });
							done += 1;
						} catch { failed += 1; }
					}
					sayRight(tf(t, 'cancelAllDone', { done, failed }));
					await reloadData();
				} finally {
					setCancelAllBusy(false);
				}
			}
			async function archiveCurrentProject() {
				if (!project) return;
				const answer = await askConfirm(t('archiveConfirmTitle'), tf(t, 'archiveConfirmBody', { name: project.name }));
				if (answer !== true) return;
				try {
					await runCommand('project.archive', { archived: true });
					say(t('archiveDone'));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			// P17：人员池同人绑定（把另一个名字并到某人）——host 路由
			// POST /ai-team/api/people-aliases，绑定后聚合按 personId 合并。
			function bindAlias(personName) {
				const other = aliasName.trim();
				const target = (personName ?? aliasTarget).trim();
				if (!other || !target || other === target) { say(t('aliasRequired')); return; }
				fetch('/ai-team/api/people-aliases', {
					method: 'POST',
					headers: { 'content-type': 'application/json', accept: 'application/json' },
					body: JSON.stringify({ name: other, personId: target }),
				}).then(async (response) => {
					const payload = await response.json().catch(() => null);
					if (!response.ok) throw new Error(payload?.error?.message ?? ('HTTP ' + response.status));
					say(tf(t, 'aliasSaved', { name: other, person: target }));
					setAliasName('');
					loadPeople();
				}).catch((error) => sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) })));
			}
			// P2：人员池配置模型——选中的成员在其所在的全部项目逐个 member.config.update（批量；单人也走这里）。
			// 成员资料里的单独设置保留，不受影响（以后再单独改即可）。
			function configPersonModel(names) {
				if (!Array.isArray(names) || names.length === 0) return;
				setPeopleModel(names);
			}
			async function applyPeopleModel(names, patch) {
				const chosen = new Set(names);
				let done = 0; let failed = 0;
				for (const person of peopleData ?? []) {
					if (!chosen.has(person.name)) continue;
					for (const row of person.projects ?? []) {
						for (const memberId of Array.isArray(row.memberIds) ? row.memberIds : []) {
							try {
								await runCommand('member.config.update', { memberId, patch, reason: 'people pool model' }, row.projectId);
								done += 1;
							} catch {
								failed += 1;
							}
						}
					}
				}
				setPeopleModel(null);
				sayRight(tf(t, 'peopleModelDone', { people: chosen.size, model: patch.model, done, failed }));
				await reloadData();
				loadPeople();
			}
			// P6：项目运行态（启动/停止）+ 交接文档落盘。
			const runStopped = (project?.runState ?? 'running') === 'stopped';
			async function toggleRunState() {
				try {
					await runCommand('project.runState', { runState: runStopped ? 'running' : 'stopped' });
					say(runStopped ? t('runStarted') : t('runStopped'));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function makeHandoff() {
				if (!project) return;
				try {
					const result = await runCommand('project.handoff', {});
					sayRight(tf(t, 'handoffDone', { path: result.filePath ?? '' }));
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			const inboxItems = (data.inbox ?? []).filter((item) => !isInformationalInboxItem(item));
			// R-13 老化分档（纯前端派生）：决策项 >24h 加深、>72h 升错误色。
			const inboxAge = (item) => {
				const created = item.createdAt ?? 0;
				if (!Number.isFinite(created) || created <= 0) return '';
				const age = Date.now() - created;
				return age > 72 * 60 * 60 * 1000 ? 'at-inboxstale2' : age > 24 * 60 * 60 * 1000 ? 'at-inboxstale' : '';
			};
			const inboxUnread = inboxItems.filter((item) => item.state === 'unread').length;
			const q1Extra = inboxItems.filter((item) => item.requiresDecision === true && item.state === 'unread').length;
			const threadHead = thread?.headSeq ?? thread?.entries?.length ?? 0;
			const followingOf = (card) => (Object.prototype.hasOwnProperty.call(follows, card.id) ? follows[card.id] : Boolean(card.following));

			function say(text) { setNote(text); }
			function sayRight(text) {
				setRightNote(text);
				// 右侧提示只在 Thread 面板打开时可见：交接文档路径、归档失败、批量取消
				// 汇总这类消息在面板关闭时等于丢失。同一句话再走 toast，保证用户看得到。
				try { pushToast(String(text ?? '')); } catch { /* toast is best effort */ }
			}
			function pushToast(text) {
				if (!text) return;
				const id = Date.now() + ':' + Math.random().toString(36).slice(2, 6);
				setToasts((prev) => [...prev.slice(-3), { id, text }]);
				setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 7000);
			}
			function notificationText(event) {
				if (!event) return '';
				switch (event.type) {
					case 'task/created': return t('notifyTaskCreated');
					case 'task/claimed': return t('notifyTaskClaimed');
					case 'task/submitted': return t('notifyTaskSubmitted');
					case 'task/accepted': return t('notifyTaskAccepted');
					case 'task/changes-requested': return t('notifyTaskChanges');
					case 'thread/posted': return t('notifyThread');
					case 'inbox/item-created': return t('notifyInbox');
					case 'wake/delivered': return t('notifyWake');
					case 'stream/posted': return t('notifyStream');
					default: return '';
				}
			}
			async function toggleFollow(card) {
				if (!card) return;
				const next = !followingOf(card);
				const text = next ? tf(t, 'followedTask', { n: taskNo(card) }) : tf(t, 'unfollowedTask', { n: taskNo(card) });
				try {
					await runCommand('task.follow', { taskId: card.id, following: next });
					setFollows((prev) => ({ ...prev, [card.id]: next }));
					if (threadOpen && selectedTask && selectedTask.id === card.id) sayRight(text); else say(text);
					await reloadData();
				} catch (error) {
					if (threadOpen && selectedTask && selectedTask.id === card.id) sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
					else say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			function openTask(card, event) {
				if (!card) return;
				if (event && event.currentTarget) triggerRef.current = event.currentTarget;
				setSelected(card.id);
				setThreadOpen(true);
				setRightNote('');
			}
			function openTaskById(taskId, event) {
				if (typeof taskId !== 'string' || taskId === '') { say(t('quadrantMissing')); return; }
				const card = (Array.isArray(tasks) ? tasks : []).find((item) => item.id === taskId);
				if (!card) { say(t('quadrantMissing')); return; }
				triggerRef.current = event?.currentTarget ?? null;
				setSelected(card.id);
				setThreadOpen(true);
				setRightNote('');
			}
			function openQuadrantItem(item, event) {
				if (!item) return;
				if (item.taskId) {
					openTaskById(item.taskId, event);
					return;
				}
				if (item.kind === 'inbox') {
					closeMobile();
					setScope('inbox');
					setThreadOpen(false);
					setNote(t('inboxTitle'));
					return;
				}
				say(t('quadrantMissing'));
			}
			function viewQuadrant(key) {
				setBoardFilter(key);
				setTab('board');
				setNote('');
				if (key === 'q4' || key === 'done') setDoneOpen(true);
			}
			function goConversation() {
				closeMobile();
				setMemberViewId(null);
				setScope('project');
				setTab('main');
				setThreadOpen(false);
				setNote('');
			}
			function closeMobile() {
				const node = mobileRef.current;
				if (node) node.open = false;
			}
			function switchInbox() {
				closeMobile();
				setMemberViewId(null);
				setScope('inbox');
				setThreadOpen(false);
				setNote('');
				loadPending();
				loadRisks();
			}
			function openTeam() {
				closeMobile();
				setMemberViewId(null);
				setScope('team');
				setThreadOpen(false);
				setNote('');
				void loadTeams(nTeam);
			}
			function openTeamComposer() {
				setTeamComposeOpen(true);
				void loadTalents();
			}
			function openPeople() {
				closeMobile();
				setMemberViewId(null);
				setScope('people');
				setThreadOpen(false);
				setNote('');
				loadPeople();
			}
			// R-05：可复用的拉取（页头刷新按钮与 toast 触发共用），序号守卫防乱序。
			function loadPeople() {
				const seq = ++peopleSeqRef.current;
				setPeopleLoading(true);
				setPeopleError('');
				fetch('/ai-team/api/people', { headers: { accept: 'application/json' } })
					.then(async (response) => {
						const payload = await response.json().catch(() => null);
						if (!response.ok) throw new Error(payload?.error?.message ?? ('HTTP ' + response.status));
						if (seq !== peopleSeqRef.current) return;
						setPeopleData(Array.isArray(payload?.people) ? payload.people : []);
					})
					.catch((error) => {
						if (seq === peopleSeqRef.current) setPeopleError(error?.message ?? String(error));
					})
					.finally(() => {
						if (seq === peopleSeqRef.current) setPeopleLoading(false);
					});
			}
			function switchBoard() {
				closeMobile();
				setScope('project');
				setTab('board');
				setBoardFilter('all');
				setNote('');
			}
			async function switchProject(next, nextScope = 'project') {
				closeMobile();
				if (next.id === projectId && scope === nextScope) return true;
				if (projectSwitchRef.current) return false;
				projectSwitchRef.current = true;
				if (nextScope === 'team') setTeamSwitching(true);
				try {
					await runCommand('project.activate', { projectId: next.id }, projectId || next.id);
					if (nextScope !== 'team' || scopeRef.current === 'team') setScope(nextScope);
					setTab('main');
					setMemberViewId(null);
					setBoardFilter('all');
					setThreadOpen(false);
					setReply('');
					await reloadData(next.id);
					setProjectId(next.id);
					say(next.archived ? t('archivedNote') : t('projectSwitched'));
					return true;
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
					return false;
				} finally {
					projectSwitchRef.current = false;
					if (nextScope === 'team') setTeamSwitching(false);
				}
			}
			function openNewProject() {
				setNName('');
				setNGoal('');
				// 默认工作目录由宿主给出（与初装默认项目同源）：留空会让新项目没有
				// 工作目录，成员只能在插件数据目录里跑，workspace attach 也会被拒。
				setNWorkspace(data?.defaultWorkspace ?? '');
				setNError('');
				setNTeam('');
				setNBlueprintMode(false);
				setNIntake(emptyBlueprintIntake());
				setBlueprintPreview(null);
				setTeamComposeOpen(false);
				void loadTeams();
				setNewOpen(true);
			}
			async function togglePmo() {
				if (!project) return;
				try {
					await runCommand('project.pmo.update', { pmoAuto: project.pmoAuto === false }, project.id);
					say(project.pmoAuto === false ? t('pmoEnabled') : t('pmoDisabled'));
					await reloadData();
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function pickWorkspacePath() {
				const service = ctx?.get?.('uiWorkspace') ?? ctx?.uiWorkspace;
				if (typeof service?.pickDirectory === 'function') {
					try {
						return { path: await service.pickDirectory() };
					} catch (error) {
						// Harness rc.5 retains only the message from the native pick RPC failure.
						const unavailable = (error?.code ?? error?.rpcError?.code) === 'directory-picker/unavailable'
							|| error?.message === 'directory picker failed: directoryPicker.pick needs the native capability; the composed picker serves "browse"';
						if (!unavailable) {
							console.warn('[ai-team] directory picker failed', error);
							return { error: 'failed' };
						}
					}
				}
				return typeof service?.listDirectory === 'function' ? { browse: service } : { error: 'unavailable' };
			}
			async function applyWorkspacePick(form, draft, setPath, setError) {
				const request = ++workspacePickRequest.current;
				const picked = await pickWorkspacePath();
				if (workspacePickRequest.current !== request) return;
				const unavailable = t('workspacePickUnavailable');
				const failed = t('workspacePickFailed');
				const onPick = (path) => {
					setPath(path);
					setError((previous) => previous === unavailable || previous === failed ? '' : previous);
				};
				if (picked.browse) {
					setWorkspacePicker({ form, service: picked.browse, initialPath: draft.trim() || undefined, onPick });
				} else if (picked.path) {
					onPick(picked.path);
				} else if (picked.error) {
					setError(picked.error === 'unavailable' ? unavailable : failed);
				}
			}
			async function pickNewWorkspace() {
				await applyWorkspacePick('new', nWorkspace, setNWorkspace, setNError);
			}
			function openWorkspaceEditor() {
				setWorkspaceDraft(project?.workspacePath ?? '');
				setWorkspaceError('');
				setWorkspaceOpen(true);
			}
			async function pickProjectWorkspace() {
				await applyWorkspacePick('edit', workspaceDraft, setWorkspaceDraft, setWorkspaceError);
			}
			async function saveWorkspace() {
				if (!project || workspaceBusy || !workspaceDraft.trim()) return;
				setWorkspaceBusy(true);
				setWorkspaceError('');
				try {
					await runCommand('project.workspace.update', { workspacePath: workspaceDraft.trim() }, project.id);
					setWorkspaceOpen(false);
					say(t('workspaceSaved'));
					await reloadData();
				} catch (error) {
					setWorkspaceError(error?.message ?? String(error));
				} finally {
					setWorkspaceBusy(false);
				}
			}
			/** 每次打开新建项目现取团队列表：刚组的队、刚改的 team.yml 立刻可选。select 留空表示沿用设置里的默认团队。 */
			async function loadTeams(select) {
				const seq = ++teamLoadSeqRef.current;
				setTeamLoadError('');
				try {
					const response = await fetch('/ai-team/api/teams', { headers: { accept: 'application/json' } });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error((body && body.error && body.error.message) || ('HTTP ' + response.status));
					if (seq !== teamLoadSeqRef.current) return;
					setTeamList(Array.isArray(body && body.teams) ? body.teams : []);
					setBlueprintOptions(Array.isArray(body?.blueprintUseCases) ? body.blueprintUseCases : []);
					const available = Array.isArray(body?.teams) ? body.teams.filter((entry) => !entry.broken) : [];
					const wanted = select || body?.defaultTeam || 'default';
					setNTeam(available.some((team) => team.id === wanted) ? wanted : available[0]?.id ?? '');
				} catch (error) {
					if (seq !== teamLoadSeqRef.current) return;
					setTeamList([]);
					setTeamLoadError(tf(t, 'teamLoadFailed', { error: (error && error.message) || String(error) }));
				}
			}
			async function removeTeam(team, onError = setNError) {
				if (team.source !== 'user') return;
				if (!(await askConfirm(t('teamDelete'), tf(t, 'teamDeleteConfirm', { name: team.name })))) return;
				try {
					const response = await fetch('/ai-team/api/teams/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: team.id }) });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error((body && body.error && body.error.message) || ('HTTP ' + response.status));
					await loadTeams();
				} catch (error) {
					onError((error && error.message) || String(error));
				}
			}
			async function createProject() {
				if (!nName.trim() || !nWorkspace.trim() || newProjectBusy.current) return;
				newProjectBusy.current = true;
				setNBusy(true);
				setNError('');
				try {
					const input = { name: nName.trim(), goal: nGoal.trim(), workspacePath: nWorkspace.trim() };
					if (nBlueprintMode) {
						input.blueprint = {
							...nIntake,
							weeklyHours: Number(nIntake.weeklyHours),
							opportunities: nIntake.opportunities.map((item) => ({ ...item, minutes: Number(item.minutes), perWeek: Number(item.perWeek) })),
						};
						if (!blueprintPreview) {
							setBlueprintPreview(await runCommand('project.blueprint.preview', input));
							return;
						}
						input.blueprintId = blueprintPreview.id;
						input.blueprintFingerprint = blueprintPreview.fingerprint;
					} else if (nTeam) {
						input.team = nTeam;
					}
					const result = await runCommand('project.create', input);
					const next = result.project;
					setNewOpen(false);
					setScope('project');
					setTab('main');
					setMode('discuss');
					await reloadData(next.id);
					setProjectId(next.id);
					if (nBlueprintMode) setBlueprintOpen(next.id);
					say(tf(t, 'projectCreated', { name: next.name }));
				} catch (error) {
					setNError(error?.message ?? String(error));
				} finally {
					newProjectBusy.current = false;
					setNBusy(false);
				}
			}
			function selectTab(next) {
				setTab(next);
				setNote('');
			}
			function tabKeyDown(event) {
				const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
				if (!keys.includes(event.key)) return;
				event.preventDefault();
				const index = TABS.indexOf(tab);
				let next = null;
				if (event.key === 'Home') next = TABS[0];
				if (event.key === 'End') next = TABS[TABS.length - 1];
				if (event.key === 'ArrowRight') next = TABS[(index + 1) % TABS.length];
				if (event.key === 'ArrowLeft') next = TABS[(index + TABS.length - 1) % TABS.length];
				if (!next) return;
				setTab(next);
				const buttons = event.currentTarget.querySelectorAll('[role="tab"]');
				buttons.forEach((button) => { if (button.dataset.tab === next) button.focus(); });
			}
			async function reloadData(forProject = projectId) {
				const seq = ++loadSeqRef.current;
				const query = forProject ? '?project=' + encodeURIComponent(forProject) : '';
				const response = await fetch('/ai-team/api/bootstrap' + query, { headers: { accept: 'application/json' } });
				if (!response.ok) throw new Error('HTTP ' + response.status);
				const next = normalizePayload(await response.json());
				// A stale response (superseded by a newer load) must not land.
				if (next && seq === loadSeqRef.current) applyData(next);
			}
			async function runCommand(type, payload, targetProject = projectId) {
				if (!targetProject) throw new Error(t('noProject'));
				const response = await fetch('/ai-team/api/projects/' + encodeURIComponent(targetProject) + '/commands', {
					method: 'POST',
					headers: { 'content-type': 'application/json', accept: 'application/json' },
					body: JSON.stringify({ type, payload }),
				});
				const body = await response.json().catch(() => null);
				if (!response.ok) {
					const error = new Error(body?.error?.message ?? ('HTTP ' + response.status));
					error.code = body?.error?.code;
					error.details = body?.error?.details;
					throw error;
				}
				return body;
			}
			function openAddAgent() {
				const defaults = modelCatalog?.defaultModel ?? data?.runtime?.defaultModel ?? {};
				setMName('');
				setMRole('');
				setMPrompt('');
				setMProvider(defaults.provider ?? '');
				setMModel(defaults.model ?? '');
				setMEffort(defaults.reasoningEffort ?? '');
				setMOwner((data?.agents ?? []).length === 0);
				setMAvatar({ ...AVATAR_PICK_DEFAULT });
				setMCopy(null);
				setMError('');
				setMTab('market');
				setTalentInit(null);
				setTalentQuery('');
				setTalentCategory('');
				setAddOpen(true);
				setCatalogNote('');
				loadTalents();
				loadCatalogInfo();
			}
			/** 每次打开弹窗现取：用户刚改了 talent.yml 也能立刻看到。 */
			async function loadAvatarMeta() {
				try {
					const response = await fetch('/ai-team/api/avatar/meta?wait=15000', { headers: { accept: 'application/json' } });
					const body = await response.json().catch(() => null);
					if (!response.ok || !body) return;
					setAvatarMeta(body);
					setAvatarRev((n) => n + 1);
				} catch {
					// 取不到就用默认可选值；图片照样按名字取，失败退回首字母。
				}
			}
			async function loadTalents() {
				setTalentError('');
				try {
					const response = await fetch('/ai-team/api/talents', { headers: { accept: 'application/json' } });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
					setTalents(Array.isArray(body?.talents) ? body.talents : []);
				} catch (error) {
					setTalents([]);
					setTalentError(error?.message ?? String(error));
				}
			}
			/** 第 3 步：在线人才库的本机状态（版本、同步时间）。 */
			async function loadCatalogInfo() {
				try {
					const response = await fetch('/ai-team/api/catalog', { headers: { accept: 'application/json' } });
					const body = await response.json().catch(() => null);
					if (response.ok) setCatalogInfo(body?.official ?? null);
				} catch {}
			}
			/** 同步官方在线人才库：成功后重读人才列表；失败保留现有的并提示原因。 */
			async function syncCatalog() {
				setCatalogBusy(true);
				setCatalogNote('');
				try {
					const response = await fetch('/ai-team/api/catalog/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
					const body = await response.json().catch(() => null);
					if (body && 'official' in body) setCatalogInfo(body.official ?? null);
					if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
					setCatalogNote(body.updated ? tf(t, 'catalogUpdated', { version: body.version, files: body.files }) : tf(t, 'catalogLatest', { version: body.version }));
					await loadTalents();
				} catch (error) {
					setCatalogNote(tf(t, 'catalogFailed', { error: error?.message ?? String(error) }));
				} finally {
					setCatalogBusy(false);
				}
			}
			async function clearCatalog() {
				if (!(await askConfirm(t('catalogClear'), t('catalogClearConfirm')))) return;
				setCatalogBusy(true);
				try {
					await fetch('/ai-team/api/catalog/clear', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
					setCatalogInfo(null);
					setCatalogNote('');
					await loadTalents();
				} catch (error) {
					setCatalogNote(tf(t, 'catalogFailed', { error: error?.message ?? String(error) }));
				} finally {
					setCatalogBusy(false);
				}
			}
			/** 2c：内置人才 fork 成可编辑副本（同 id 遮盖内置，已招成员下次激活读副本）。 */
			async function forkTalent(talent) {
				try {
					const response = await fetch('/ai-team/api/talents/' + encodeURIComponent(talent.id) + '/fork', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
					await loadTalents();
				} catch (error) {
					setTalentError(error?.message ?? String(error));
				}
			}
			/** 删掉可编辑副本，恢复内置版（副本里改过的技能一并丢弃）。 */
			async function restoreTalent(talent) {
				if (!(await askConfirm(t('talentRestore'), tf(t, 'talentRestoreConfirm', { name: talent.name })))) return;
				try {
					const response = await fetch('/ai-team/api/talents/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: talent.id }) });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
					await loadTalents();
				} catch (error) {
					setTalentError(error?.message ?? String(error));
				}
			}
			/** 2c：技能「进化」——服务端必要时先 fork 人才，再私信成员按 SkillOpt 两步优化这份技能。 */
			async function evolveSkill(agent, name) {
				setPEvolve('');
				try {
					const response = await fetch('/ai-team/api/projects/' + encodeURIComponent(projectId) + '/members/' + encodeURIComponent(agent.id) + '/skills/evolve', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
					setPEvolve(tf(t, body.forked ? 'skillEvolveForked' : 'skillEvolveSent', { name: agent.name, skill: body.skill, talent: body.talent || '' }));
				} catch (error) {
					setPEvolve(tf(t, 'skillEvolveFailed', { error: error?.message ?? String(error) }));
				}
			}
			/** 招聘：按人才预填表单，切到自定义页让 Human 改名、换模型后再确认。 */
			function hireTalent(talent) {
				const draft = hireTalentDraft(talent, (data?.agents ?? []).map((agent) => agent.name));
				const defaults = modelCatalog?.defaultModel ?? data?.runtime?.defaultModel ?? {};
				setMName(draft.name);
				setMRole(draft.role);
				setMProvider(draft.provider || defaults.provider || '');
				setMModel(draft.model || defaults.model || '');
				setMEffort(draft.reasoningEffort || defaults.reasoningEffort || '');
				setMAvatar(draft.avatar ? { ...draft.avatar } : { ...AVATAR_PICK_DEFAULT });
				setMCopy(draft);
				setMError('');
				setMTab('custom');
			}
			/** #65：从成员资料「复制成员」——新增表单按原成员预填，人格/配方/上限/技能随创建一并写入。 */
			function openCopyAgent(source) {
				const draft = copyMemberDraft(source, (data?.agents ?? []).map((agent) => agent.name));
				setMName(draft.name);
				setMRole(draft.role);
				setMPrompt('');
				setMProvider(draft.provider);
				setMModel(draft.model);
				setMEffort(draft.reasoningEffort);
				setMOwner(false);
				setMAvatar({ ...memberAvatarOf(source, talents) });
				setMCopy(draft);
				setMError('');
				setAddOpen(true);
			}
			/** 存为人才：取服务端草稿（职责按身份判定、标出找不到正文的技能），在「新建人才」页预填。 */
			async function openSaveAsTalent(source) {
				try {
					const response = await fetch('/ai-team/api/projects/' + encodeURIComponent(projectId) + '/members/' + encodeURIComponent(source.id) + '/talent-draft', { headers: { accept: 'application/json' } });
					const body = await response.json().catch(() => null);
					if (!response.ok) throw new Error((body && body.error && body.error.message) || ('HTTP ' + response.status));
					setTalentInit(body);
				} catch (error) {
					setTalentInit({ error: tf(t, 'tcDraftFailed', { error: (error && error.message) || String(error) }) });
				}
				setMCopy(null);
				setMTab('create');
				setAddOpen(true);
				loadTalents();
			}
			async function createAgent() {
				if (!mName.trim() || mBusy) return;
				setMBusy(true);
				setMError('');
				try {
					const added = await runCommand('member.add', {
						name: mName.trim(),
						role: mRole.trim(),
						kind: 'agent',
						status: 'provisioning',
						...(mCopy?.personality ? { personality: mCopy.personality } : {}),
						...(mCopy?.talent?.id ? { talent: mCopy.talent.id, talentVersion: mCopy.talent.version } : {}),
						...(mCopy?.duty ? { duty: mCopy.duty } : {}),
						...(mAvatar ? { avatar: mAvatar } : {}),
					});
					const memberId = added.member.id;
					const patch = {
						...(mProvider.trim() ? { provider: mProvider.trim() } : {}),
						...(mModel.trim() ? { model: mModel.trim() } : {}),
						...(mEffort.trim() ? { reasoningEffort: mEffort.trim() } : {}),
						...(mCopy && mCopy.preset !== 'standard' ? { preset: mCopy.preset } : {}),
						...(mCopy?.maxTokens ? { maxTokens: mCopy.maxTokens } : {}),
					};
					if (Object.keys(patch).length > 0) {
						await runCommand('member.config.update', {
							memberId,
							patch,
							reason: mCopy?.talent ? 'workbench hire talent' : mCopy ? 'workbench copy member' : 'workbench add member',
						});
					}
					for (const skill of mCopy?.skills ?? []) {
						await runCommand('member.skill', { memberId, name: skill });
					}
					await runCommand('member.activate', {
						memberId,
						prompt: mPrompt.trim() || (mOwner
							? '프로젝트 책임자입니다. 사용자의 메인 대화 메시지를 기다리세요. 메시지를 받으면 team 도구의 create로 작업 카드를 만들고 진행하세요. 관련 없는 파일은 수정하지 마세요.'
							: 'AI 팀에 합류했습니다. 팀 이벤트를 기다린 뒤 tasks/inbox를 먼저 확인하고 진행하세요. 관련 없는 파일은 수정하지 마세요.'),
					});
					if (mOwner) {
						await runCommand('project.owner.update', { ownerMemberId: memberId, reason: 'workbench add member' });
					}
					setAddOpen(false);
					say(t('memberAdded'));
					await reloadData();
				} catch (error) {
					setMError(error?.message ?? String(error));
				} finally {
					setMBusy(false);
				}
			}
			function openMemberView(agent) {
				closeMobile();
				setMemberViewId(agent.id);
				setScope('project');
				setTab('main');
				setThreadOpen(false);
				setNote('');
			}
			function closeMemberView() {
				setMemberViewId(null);
			}
			async function openAgentChat(agent) {
				closeMobile();
				if (blueprintProgress && agent.duty !== 'lead') {
					say(t('blueprintLeadContact'));
					openProfile(agent);
					return;
				}
				const service = ctx?.get?.('uiWorkspace') ?? ctx?.uiWorkspace;
				if (service?.openSession === undefined) {
					say(t('agentChatUnavailable'));
					openProfile(agent);
					return;
				}
				if (agent.sessionId) {
					try {
						service.openSession(agent.sessionId);
					} catch (error) {
						say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
						openProfile(agent);
					}
					return;
				}
				try {
					say(t('agentChatOpening'));
					const activated = await runCommand('member.activate', {
						memberId: agent.id,
						prompt: '사용자와 직접 대화 중입니다. 자신의 역할과 담당 업무를 한국어로 간단히 소개하세요. 사용자가 명시적으로 요청할 때만 작업을 만드세요.',
					});
					await reloadData();
					if (activated?.sessionId) service.openSession(activated.sessionId);
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
					openProfile(agent);
				}
			}
			function openTaskAgentChat(task) {
				const memberId = task?.assigneeId ?? task?.ownerId;
				const agent = data.agents.find((candidate) => candidate.id === memberId) ?? null;
				if (agent === null) {
					say(t('agentChatUnavailable'));
					return;
				}
				void openAgentChat(agent);
			}
			function openProfile(agent) {
				setProfileAgent(agent);
				setPEvolve('');
				setPTab('basic');
				setPName(agent.name ?? '');
				setPRole(agent.role ?? '');
				setPAvatar({ ...memberAvatarOf(agent, talents) });
				setPPersonality(agent.personality ?? '');
				setPPreset(agent.preset ?? agent.config?.preset ?? 'standard');
				setPProvider(agent.config?.provider ?? '');
				setPModel(agent.config?.model ?? '');
				setPMaxTokens(agent.config?.maxTokens ?? '');
				setPEffort(agent.config?.reasoningEffort ?? '');
				setPNote('');
				setPSkill('');
				setPMessage('');
				const successor = (data?.agents ?? []).find((candidate) => candidate.id !== agent.id && candidate.status !== 'retired');
				setPSuccessor(successor?.id ?? '');
				setPError('');
			}
			async function saveProfile() {
				if (!profileAgent || pBusy) return;
				setPBusy(true);
				setPError('');
				try {
					await runCommand('member.profile.update', {
						memberId: profileAgent.id,
						name: pName.trim(),
						role: pRole.trim(),
						personality: pPersonality,
						...(pAvatar ? { avatar: pAvatar } : {}),
						reason: 'workbench profile',
					});
					const config = profileAgent.config ?? {};
					const patch = {};
					if (pPreset !== (config.preset ?? profileAgent.preset ?? 'standard')) patch.preset = pPreset;
					if (pProvider.trim() !== (config.provider ?? '')) patch.provider = pProvider.trim();
					if (pModel.trim() !== (config.model ?? '')) patch.model = pModel.trim();
					// 空串 = 跟随模型默认，显式写 null 才能真正清掉账本里的旧档位。
					const nextEffort = pEffort.trim();
					if (nextEffort !== (config.reasoningEffort ?? '')) patch.reasoningEffort = nextEffort === '' ? null : nextEffort;
					const maxTokens = Number(pMaxTokens);
					if (Number.isSafeInteger(maxTokens) && maxTokens > 0 && maxTokens !== config.maxTokens) patch.maxTokens = maxTokens;
					if (Object.keys(patch).length > 0) {
						await runCommand('member.config.update', {
							memberId: profileAgent.id,
							patch,
							reason: 'workbench config',
						});
					}
					setProfileAgent(null);
					say(t('profileSaved'));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			async function sendMemberMessage() {
				if (!profileAgent || !pMessage.trim()) return;
				try {
					await runCommand('member.message', { memberId: profileAgent.id, body: pMessage.trim() });
					setPMessage('');
					say(t('messageSent'));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				}
			}
			async function addNote() {
				if (!profileAgent || !pNote.trim()) return;
				try {
					const result = await runCommand('member.note', { memberId: profileAgent.id, text: pNote.trim() });
					setPNote('');
					setProfileAgent(result.member);
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				}
			}
			async function addSkill(name) {
				const memberId = profileAgent?.id;
				name = name.trim();
				if (!memberId || !name) return false;
				setPError('');
				const result = await runCommand('member.skill', { memberId, name });
				setProfileAgent((current) => current?.id === memberId ? result.member : current);
				void reloadData().catch((error) => setPError(error?.message ?? String(error)));
				return true;
			}
			async function addTypedSkill() {
				if (pBusy) return;
				setPBusy(true);
				try {
					if (await addSkill(pSkill)) setPSkill('');
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			async function retryProfile() {
				if (!profileAgent || pBusy) return;
				setPBusy(true);
				setPError('');
				try {
					await runCommand('member.retry', { memberId: profileAgent.id });
					const result = await runCommand('member.activate', {
						memberId: profileAgent.id,
						prompt: '재시도를 요청받았습니다. tasks/inbox를 먼저 확인하고 끝나지 않은 작업을 이어가세요. 관련 없는 파일은 수정하지 마세요.',
					});
					setProfileAgent(result.member);
					say(t('retried'));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			// 会话重建（reseat）：旧会话 cwd 是创建时钉死的（历史账本目录兜底
			// 或先建项目后设目录的成员），resume 不覆盖；force 重建让新会话落
			// 在当前项目工作目录。
			async function reseatProfile() {
				if (!profileAgent || pBusy) return;
				if (!(await askConfirm(t('reseatSession'), t('reseatConfirm')))) return;
				setPBusy(true);
				setPError('');
				try {
					const result = await runCommand('member.activate', {
						memberId: profileAgent.id,
						force: true,
						prompt: '현재 프로젝트 디렉터리에 세션을 다시 만들었습니다. tasks/inbox와 프로젝트 요약을 읽고 끝나지 않은 작업을 이어가세요. 관련 없는 파일은 수정하지 마세요.',
					});
					setProfileAgent(result.member);
					say(t('reseatDone'));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			async function distillProfile() {
				if (!profileAgent || pBusy) return;
				setPBusy(true);
				setPError('');
				try {
					const result = await runCommand('member.distill', {
						memberId: profileAgent.id,
						mode: 'model',
						reason: 'workbench re-distill',
					});
					setPPersonality(result.member.personality);
					setProfileAgent(result.member);
					say(t('profileDistilled'));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			async function leaveProfile() {
				if (!profileAgent || pBusy) return;
				if (!(await askConfirm(t('leaveTeam'), t('leaveConfirm')))) return;
				setPBusy(true);
				setPError('');
				try {
					const result = await runCommand('member.leave', { memberId: profileAgent.id, reason: 'workbench leave' });
					const unfinished = result.unfinishedTasks ?? [];
					let handed = 0;
					if (pSuccessor && unfinished.length > 0) {
						const taken = await runCommand('member.takeover', {
							fromMemberId: profileAgent.id,
							toMemberId: pSuccessor,
							reason: 'workbench successor',
						});
						handed = taken.tasks?.length ?? 0;
					}
					setProfileAgent(null);
					say(handed > 0 ? tf(t, 'leftTeamHanded', { n: handed }) : tf(t, 'leftTeam', { n: unfinished.length }));
					await reloadData();
				} catch (error) {
					setPError(error?.message ?? String(error));
				} finally {
					setPBusy(false);
				}
			}
			async function recruit(agent) {
				try {
					await runCommand('member.rejoin', { memberId: agent.id, reason: 'workbench recruit' });
					await runCommand('member.activate', {
						memberId: agent.id,
						prompt: '인재 풀에서 팀으로 돌아왔습니다. tasks/inbox를 먼저 확인하세요. 남은 업무의 인계 여부는 사용자 또는 새 책임자가 결정합니다. 관련 없는 파일은 수정하지 마세요.',
					});
					say(t('recruited'));
					await reloadData();
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			/**
			 * 加人建议涉及几张卡、几个人：每张卡一个按钮（写卡号），停摆的成员各一个「恢复」按钮（打开成员资料窗，「重试」就在那里），
			 * 而不是只给一个打开第一张卡的「打开 Task」。旧条目没有卡号时按序号写。
			 */
			function staffingAdviceActions(item) {
				const ids = Array.isArray(item.ref?.taskIds) && item.ref.taskIds.length ? item.ref.taskIds : item.ref?.taskId ? [item.ref.taskId] : [];
				const numbers = item.ref?.taskNumbers ?? {};
				const here = !item.projectId || item.projectId === projectId;
				const cards = ids.slice(0, 5).map((taskId, index) => {
					const number = numbers[taskId] ?? (here ? tasks.find((task) => task.id === taskId)?.number : undefined);
					return h('button', { key: taskId, className: 'at-btn at-btn-small', type: 'button', onClick: () => openInboxTask({ ...item, ref: { ...item.ref, taskId } }) },
						number ? tf(t, 'inboxOpenCard', { number }) : tf(t, 'inboxOpenCardN', { n: index + 1 }));
				});
				const people = (item.ref?.action === 'recover' && here ? item.ref.memberIds ?? [] : [])
					.map((memberId) => data.agents.find((agent) => agent.id === memberId))
					.filter(Boolean)
					.map((agent) => h('button', { key: agent.id, className: 'at-btn at-btn-small at-btn-warn', type: 'button', onClick: () => openProfile(agent) }, tf(t, 'inboxRecoverMember', { name: agent.name })));
				return [...people, ...cards];
			}
			async function openInboxTask(item) {
				if (item.projectId && item.projectId !== projectId) {
					const switched = await switchProject({ id: item.projectId, name: item.projectName });
					// 切换失败（含 project.activate 被拒）时中止：不把 selected 指向
					// 本项目里不存在的任务卡（否则 effect 会误开第一张卡）。
					if (!switched) return;
				}
				setScope('project');
				setSelected(item.ref?.taskId ?? '');
				setThreadOpen(true);
				setRightNote('');
			}
			async function answerDecision(item, answers, note) {
				try {
					await runCommand('decision.answer', { itemId: item.id, answers, ...(note ? { note } : {}) }, item.projectId ?? projectId);
					say(t('decisionSubmitted'));
					await reloadData();
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			// R-06 决策回流：切到决策所在项目 → 主对话 → 高亮决策之后的首条非 Human
			// 消息（团队接下来的动作）。不做滚动（全局规格 #6），只用左缘强调条。
			async function followUpDecision(item) {
				if (item.projectId && item.projectId !== projectId) {
					const switched = await switchProject({ id: item.projectId, name: item.projectName });
					if (!switched) return;
				}
				setScope('project');
				setTab('main');
				setMemberViewId(null);
				setThreadOpen(false);
				const anchorAt = item.ackedAt ?? item.updatedAt ?? item.createdAt ?? 0;
				const hit = (data.stream ?? []).find((entry) => (entry.at ?? 0) >= anchorAt && entry.author?.kind !== 'human');
				setStreamHighlight(hit?.id ?? null);
			}
			async function reopenDecision(item) {
				try {
					await runCommand('decision.request', {
						title: (item.ref?.title || t('inboxDecisionTitle')) + ' · ' + t('decisionReopenSuffix'),
						questions: item.ref?.questions ?? [],
						taskId: item.ref?.taskId ?? null,
						source: item.ref?.source ?? 'reopen',
					}, item.projectId ?? projectId);
					say(t('decisionReopened'));
					await reloadData();
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function ackInbox(item) {
				try {
					await runCommand('inbox.ack', { itemId: item.id, disposition: 'read' }, item.projectId ?? projectId);
					say(t('inboxAcked'));
					await reloadData();
				} catch (error) {
					say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			/** #65：选中/粘贴/拖入的文件立即上传进 DSH 附件存储；发送时只带已上传好的块。 */
			function attachFiles(files) {
				for (const file of files) {
					const id = 'att-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
					const kind = attachmentKind(file);
					const preview = kind === 'image' && typeof URL?.createObjectURL === 'function' ? URL.createObjectURL(file) : null;
					const name = file.name || (kind === 'image' ? 'image' : 'file');
					setPendingFiles((list) => [...list, { id, kind, name, size: file.size, preview, status: 'uploading', block: null, error: '' }]);
					const query = new URLSearchParams({ kind, name, ...(kind === 'image' ? { type: file.type } : {}) });
					fetch('/ai-team/api/attachments?' + query.toString(), { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: file })
						.then(async (response) => {
							const body = await response.json().catch(() => null);
							if (!response.ok || !body?.block) throw new Error(body?.error?.message ?? ('HTTP ' + response.status));
							setPendingFiles((list) => list.map((item) => item.id === id ? { ...item, status: 'ready', block: body.block } : item));
						})
						.catch((error) => {
							const message = error?.message ?? String(error);
							setPendingFiles((list) => list.map((item) => item.id === id ? { ...item, status: 'error', error: message } : item));
							say(tf(t, 'attachFailed', { name, message }));
						});
				}
			}
			function removeAttachment(id) {
				setPendingFiles((list) => {
					const gone = list.find((item) => item.id === id);
					if (gone?.preview && typeof URL?.revokeObjectURL === 'function') URL.revokeObjectURL(gone.preview);
					return list.filter((item) => item.id !== id);
				});
			}
			async function send() {
				const text = draft.trim();
				const withFiles = mode !== 'task' && pendingFiles.some((item) => item.status === 'ready');
				if (!text && !withFiles) return;
				if (mode !== 'task' && pendingFiles.some((item) => item.status === 'uploading')) { say(t('attachUploading')); return; }
				if (sendingRef.current) return;
				sendingRef.current = true;
				try {
					await sendOnce(text);
				} finally {
					sendingRef.current = false;
				}
			}
			async function sendOnce(text) {
				// 目录门槛只拦"要动手"的任务：讨论与建卡无需工作目录（11-管理视角
				// §3）；激活/认领由 Host fail-closed，并把用户引导到目录设置。
				if (!project?.workspacePath && mode === 'task') {
					say(t('workspaceRequired'));
					openWorkspaceEditor();
					return;
				}
				try {
					if (mode === 'task') {
						const definition = taskDefinition.trim();
						const checklist = qaChecklistText.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
						if (definition === '') { say(t('taskDefinitionRequired')); return; }
						if (qaTask && checklist.length === 0) { say(t('qaNeedsChecklist')); return; }
						await runCommand('task.create', {
							title: text,
							resultDefinition: definition,
							qaRequired: qaTask,
							...(qaTask ? { qaChecklist: checklist } : {}),
						});
						setTaskDefinition('');
						setQaChecklistText('');
					} else {
						const blocks = pendingFiles.filter((item) => item.status === 'ready').map((item) => item.block);
						await runCommand('stream.post', { body: text, ...(blocks.length > 0 ? { attachments: blocks } : {}) });
						for (const item of pendingFiles) if (item.preview && typeof URL?.revokeObjectURL === 'function') URL.revokeObjectURL(item.preview);
						setPendingFiles([]);
					}
					setDraft('');
					say(mode === 'task' ? t('taskSent') : t('discussSent'));
					await reloadData();
				} catch (error) {
					if (error?.code === 'E_CONFLICT' && error.details?.taskId) {
						setSelected(error.details.taskId);
						setThreadOpen(true);
						say(tf(t, 'duplicateTask', { number: error.details.number ?? '' }));
					} else if (error?.message?.includes('qaChecklist')) {
						say(t('qaNeedsChecklist'));
					} else {
						say(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
					}
				}
			}
			async function sendReply() {
				const text = reply.trim();
				if (!text || !selectedTask) return;
				// 与发送共用同一个在途守卫：连按 Ctrl+Enter 会写出两条相同回复。
				if (sendingRef.current) return;
				sendingRef.current = true;
				try {
					const result = await runCommand('thread.post', {
						taskId: selectedTask.id,
						baseSeq: replyBase ?? threadHead ?? 0,
						body: text,
					});
					setReply('');
					// 发送成功后把基线推进到新 headSeq，避免自己的回复触发冲突横幅。
					setReplyBase(typeof result.entry?.seq === 'number' ? result.entry.seq : null);
					sayRight(tf(t, 'replySent', { seq: result.entry?.seq ?? '' }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'replyFailed', { message: error?.message ?? String(error) }));
				} finally {
					sendingRef.current = false;
				}
			}
			function openConvert() {
				if (converting) { setConverting(false); return; }
				if (!selectedTask) return;
				if (!cTitle.trim()) {
					const source = thread?.entries?.[0]?.body ?? selectedTask.title;
					setCTitle(firstSentence(source).slice(0, 40));
				}
				setConverting(true);
			}
			async function submitConvert() {
				if (!selectedTask || !cTitle.trim() || !cDod.trim()) return;
				// FR-049 trigger ②: the whole Thread converts, anchored on the
				// ledger event ids of its entries (dedupe + audit by the Host).
				const sources = (thread?.entries ?? []).map((entry) => entry.eventId).filter(Boolean);
				if (sources.length === 0) { sayRight(t('convertNoSource')); return; }
				try {
					const result = await runCommand('task.convert', {
						sourceEventIds: sources,
						title: cTitle.trim(),
						doneCriteria: cDod.trim(),
					});
					setConverting(false);
					setCTitle('');
					setCDod('');
					sayRight(tf(t, 'convertDone', { n: taskNo(result.task) }));
					await reloadData();
				} catch (error) {
					if (error?.details?.taskId) {
						const card = tasks.find((task) => task.id === error.details.taskId);
						if (card) openTaskById(card.id);
					}
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function acceptTask() {
				if (!selectedTask) return;
				try {
					await runCommand('task.accept', {
						taskId: selectedTask.id,
						expectedRevision: selectedTask.revision,
						note: t('acceptNote'),
						confirmed: acceptChecked,
						checks: qaChecks,
					});
					sayRight(tf(t, 'acceptDone', { n: taskNo(selectedTask) }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'acceptFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function requestChanges() {
				if (!selectedTask) return;
				const note = reply.trim();
				if (!note) {
					sayRight(t('changesNeedNote'));
					return;
				}
				try {
					await runCommand('task.request_changes', {
						taskId: selectedTask.id,
						expectedRevision: selectedTask.revision,
						note,
					});
					setReply('');
					sayRight(tf(t, 'changesDone', { n: taskNo(selectedTask) }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'changesFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function reassignSelected() {
				if (!selectedTask) return;
				const options = (data?.agents ?? []).filter((agent) => agent.status !== 'retired');
				if (options.length === 0) {
					sayRight(t('reassignNoTarget'));
					return;
				}
				const answer = await askPrompt(t('reassignPrompt'), {
					options: options.map((agent) => agent.name),
					value: options[0].name,
				});
				if (answer === null) return;
				const target = options.find((agent) => agent.name === answer.trim() || agent.id === answer.trim());
				if (target === undefined) {
					sayRight(t('reassignNoTarget'));
					return;
				}
				try {
					await runCommand('task.reassign', {
						taskId: selectedTask.id,
						expectedRevision: selectedTask.revision,
						ownerId: target.id,
						reason: 'workbench reassign',
					});
					sayRight(tf(t, 'reassignDone', { n: taskNo(selectedTask), name: target.name }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function cancelSelected() {
				if (!selectedTask) return;
				const reason = await askPrompt(t('cancelPrompt'), { optional: true });
				if (reason === null) return;
				try {
					await runCommand('task.cancel', { taskId: selectedTask.id, expectedRevision: selectedTask.revision, reason });
					sayRight(tf(t, 'cancelDone', { n: taskNo(selectedTask) }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function reopenSelected() {
				if (!selectedTask) return;
				const reason = await askPrompt(t('reopenPrompt'), { optional: true });
				if (reason === null) return;
				try {
					await runCommand('task.reopen', { taskId: selectedTask.id, expectedRevision: selectedTask.revision, reason });
					sayRight(tf(t, 'reopenDone', { n: taskNo(selectedTask) }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			async function deleteSelected() {
				if (!selectedTask) return;
				if (!(await askConfirm(t('actDelete'), t('deleteConfirm')))) return;
				try {
					await runCommand('task.delete', { taskId: selectedTask.id, expectedRevision: selectedTask.revision });
					sayRight(tf(t, 'deleteDone', { n: taskNo(selectedTask) }));
					await reloadData();
				} catch (error) {
					sayRight(tf(t, 'sendFailed', { message: error?.message ?? String(error) }));
				}
			}
			function continueFromLatest() {
				const latest = threadHead;
				setReplyBase(latest);
				sayRight(tf(t, 'conflictContinued', { head: latest }));
			}

			const actions = [];
			if (selectedTask) {
				const status = selectedTask.status;
				if (status !== 'done' && status !== 'cancelled') actions.push({ label: t('actCancel'), onClick: cancelSelected });
				if (status === 'done' || status === 'pending_acceptance') actions.push({ label: t('actReopen'), onClick: reopenSelected });
				if (status !== 'done' && status !== 'cancelled') actions.push({ label: t('actReassign'), onClick: reassignSelected });
				if (status === 'pending' && !selectedTask.assignee && !selectedTask.replies) actions.push({ label: t('actDelete'), onClick: deleteSelected });
			}

			const inInbox = scope === 'inbox';
			const inPeople = scope === 'people';
			const inTeam = scope === 'team';
			const teamProject = project && project.id === projectId && data.project?.id === projectId && !project.archived ? project : null;
			const memberViewAgent = data.agents.find((agent) => agent.id === memberViewId) ?? null;
			const memberViewTasks = memberViewAgent === null ? [] : tasks.filter((task) => task.ownerId === memberViewAgent.id || task.assigneeId === memberViewAgent.id);
			const headerTitle = inTeam ? t('teamManagement') : inPeople ? t('peopleTitle') : inInbox ? t('inboxTitle') : project ? '# ' + project.name : t('noProject');
			// 只拿到名字的地方（消息、人员池、批量配置）按这张表找成员的头像参数。
			rememberAvatars(data?.agents, talents);
			const headerGoal = inTeam ? t('teamManageGoal') : inPeople ? t('peopleGoal') : inInbox ? t('inboxGoal') : (project?.goal ?? '');
			const unread = inboxUnread > 99 ? '99+' : inboxUnread;

			const leftProps = {
				t,
				data,
				projectId,
				scope,
				tab,
				inboxUnread,
				onBack: () => { closeMobile(); goConversation(); },
				onInbox: switchInbox,
				onBoard: switchBoard,
				onPeople: openPeople,
				onTeam: openTeam,
				peopleActive: scope === 'people',
				onProject: switchProject,
				onNewProject: () => { closeMobile(); openNewProject(); },
				onAgentMore: (agent) => { closeMobile(); openProfile(agent); },
				onAgentChat: openAgentChat,
				onAddAgent: () => { closeMobile(); openAddAgent(); },
				onRecruit: (agent) => { closeMobile(); recruit(agent); },
			};

			const body = inTeam
				? h(TeamManagementPage, {
					t, project: teamProject, projects: data.projects.filter((entry) => !entry.archived), agents: teamProject ? data.agents : [],
					switching: teamSwitching, onProject: (next) => switchProject(next, 'team'),
					onAdd: openAddAgent, onAgent: openProfile, onChat: openAgentChat, onRecruit: recruit,
					teams: teamList?.filter((entry) => !entry.broken) ?? null, selectedTeam, error: teamLoadError, onSelectTeam: setNTeam,
					onLoad: () => void loadTeams(nTeam), onCompose: openTeamComposer, onDelete: (team) => removeTeam(team, setTeamLoadError),
				})
				: inPeople
				? h(PeoplePage, {
					t,
					people: peopleData,
					error: peopleError,
					loading: peopleLoading,
					onRefresh: loadPeople,
					localNames: new Set((data.agents ?? []).map((agent) => agent.name)),
					onOpenPerson: (personName) => {
						const agent = data.agents.find((candidate) => candidate.name === personName);
						if (agent) { closeMobile(); openProfile(agent); } else say(t('quadrantMissing'));
					},
					onChatPerson: (personName) => {
						const agent = data.agents.find((candidate) => candidate.name === personName);
						if (agent) { closeMobile(); void openAgentChat(agent); } else say(t('quadrantMissing'));
					},
					onOpenProject: (targetId) => {
						const target = data.projects.find((project) => project.id === targetId);
						if (target) void switchProject(target);
						else say(t('quadrantMissing'));
					},
					onConfigModel: configPersonModel,
					onBindAlias: bindAlias,
					aliasDraft: { name: aliasName, target: aliasTarget, onName: setAliasName, onTarget: setAliasTarget },
				})
				: inInbox
				? h('div', { className: 'at-stream', role: 'region', 'aria-label': t('inboxTitle') },
					h('div', { className: 'at-streaminner' },
						// 失败必须可见：不能把「拉取失败」渲染成「没有待验收」。
						pendingError !== '' ? h('div', { className: 'at-peoplefail', role: 'status' }, tf(t, 'loadFailedBody') + (pendingError ? '（' + pendingError + '）' : '')) : null,
			// R-09 待验收跨项目队列。
						pendingRows !== null && pendingRows.length > 0
							? h('details', { className: 'at-people', open: true },
								h('summary', { className: 'at-peoplesum' },
									h('span', { className: 'at-peoplename' }, t('pendingTitle')),
									h('span', { className: 'at-peoplebadges' }, tf(t, 'peopleProjects', { n: new Set(pendingRows.map((row) => row.projectId)).size }))),
								h('div', { className: 'at-peopleprojects' },
									pendingRows.map((row) => h('div', { key: row.taskId + ':' + row.projectId, className: 'at-peopleproject' },
										h('span', { className: 'at-peopleprojectname' }, '#' + (row.taskNumber ?? row.taskId) + ' ' + row.title),
										row.category === 'irreversible' ? h('span', { className: 'at-peoplefail' }, t('irreversibleBadge')) : null,
										h('span', { className: 'at-peoplestate' }, row.projectName),
										h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => openInboxTask({ ref: { taskId: row.taskId }, projectId: row.projectId }) }, t('inboxOpenTask'))))))
							: null,
						// R-07 风险分区（三类需要 Human 注意的风险，进入收件箱时拉取）。
						risksData && (risksData.counts.blocked + risksData.counts.failures + risksData.counts.staleDecisions) > 0
							? h('details', { className: 'at-people', open: true },
								h('summary', { className: 'at-peoplesum' },
									h('span', { className: 'at-peoplename' }, t('riskTitle')),
									h('span', { className: 'at-peoplebadges' }, tf(t, 'riskCounts', {
										blocked: risksData.counts.blocked,
										failures: risksData.counts.failures,
										stale: risksData.counts.staleDecisions,
									}))),
								h('div', { className: 'at-peopleprojects' },
									risksData.blocked.map((row) => h('div', { key: 'b' + row.taskId, className: 'at-peopleproject' },
										h('span', { className: 'at-peopleprojectname' }, '#' + (row.taskNumber ?? row.taskId) + ' ' + row.title),
										h('span', { className: 'at-peoplestate' }, t('riskBlocked')),
										h('span', { className: 'at-peoplefail' }, t('dependsOn') + ' ' + row.blockedBy.map((id) => '#' + id).join('、')),
										h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => openInboxTask({ ref: { taskId: row.taskId }, projectId: projectId }) }, t('inboxOpenTask')))),
									risksData.failures.map((row) => h('div', { key: 'f' + row.memberId, className: 'at-peopleproject' },
										h('span', { className: 'at-peopleprojectname' }, row.name),
										h('span', { className: 'at-peoplefail', title: row.message ?? '' }, failureHuman(t, row.category ?? 'unknown')),
										h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => {
											const agent = data.agents.find((candidate) => candidate.name === row.name);
											if (agent) { closeMobile(); openProfile(agent); } else say(t('quadrantMissing'));
										} }, t('memberProfileTitle')))),
									risksData.staleDecisions.map((row) => h('div', { key: 's' + row.itemId, className: 'at-peopleproject' },
										h('span', { className: 'at-peopleprojectname' }, row.title),
										h('span', { className: 'at-peoplefail' }, tf(t, 'riskStaleHours', { n: row.waitingHours })),
										row.taskId ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => openInboxTask({ ref: { taskId: row.taskId }, projectId: projectId }) }, t('inboxOpenTask')) : null))))
							: null,
						inboxItems.length
							? inboxItems.map((item) => h('div', { key: item.id, className: cx('at-inboxitem', inboxAge(item), item.state !== 'unread' && 'at-inboxdone') },
								h('div', { className: 'at-inboxbody' },
									h('div', { className: 'at-inboxtitle' },
										item.type === 'decision_required'
											? (item.ref?.title || t('inboxDecisionTitle'))
											: item.type === 'followed_task_update'
												? tf(t, 'inboxCompletedTitle', { title: item.ref?.title ?? item.ref?.taskId ?? '' })
												: t('inboxItemTitle')),
									Array.isArray(item.ref?.questions) && item.ref.questions.length
										? item.state === 'unread'
											? h(InboxDecision, { t, item, onSubmit: (target, answers, note) => answerDecision(target, answers, note) })
											: h('ol', { className: 'at-inboxquestions' }, item.ref.questions.map((question, index) => h('li', { key: question.id ?? index },
												h('span', { className: 'at-inboxquestion' }, question.text),
												Array.isArray(question.options) && question.options.length
													? h('span', { className: 'at-inboxoptions' }, question.options.join(' / '))
													: null,
												question.recommendation ? h('span', { className: 'at-inboxrecommend' }, t('decisionRecommend') + '：' + question.recommendation) : null)))
										: null,
									h('div', { className: 'at-inboxmeta' },
										item.projectName ? item.projectName + ' · ' : '',
										item.ref?.category
											? failureHuman(t, item.ref.category) + ' · '
											: '',
										item.ref?.memberName ?? (item.ref?.memberId ? item.ref.memberId : ''),
										' · ',
										fmtTime(item.createdAt)),
									item.state !== 'unread' ? h('div', { className: 'at-inboxstate' }, inboxStateLabel(t, item.state)) : null),
								h('div', { className: 'at-inboxactions' },
									item.ref?.kind === 'staffing_advice'
										? staffingAdviceActions(item)
										: item.ref?.taskId ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => openInboxTask(item) }, t('inboxOpenTask')) : null,
									item.type === 'decision_required' && item.state !== 'unread' && Array.isArray(item.ref?.questions) && item.ref.questions.length
										? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => reopenDecision(item) }, t('decisionReopen'))
										: null,
									// R-06 决策回流：处理完回到项目现场，看团队接下来的动作。
									item.state !== 'unread' ? h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => { void followUpDecision(item); } }, t('decisionFollowUp')) : null,
									item.state === 'unread' && !(item.type === 'decision_required' && Array.isArray(item.ref?.questions) && item.ref.questions.length)
										? h('button', { className: 'at-btn at-btn-small at-btn-primary', type: 'button', onClick: () => ackInbox(item) }, t('inboxAck'))
										: null)))
							: h(EmptyState, {
								t,
								icon: 'inbox',
								title: t('inboxEmptyTitle'),
								body: t('inboxEmptyBody'),
								action: { label: t('inboxEmptyAction'), onClick: switchBoard },
							})))
				: memberViewAgent && tab === 'main'
					? h(MemberView, {
						t,
						agent: memberViewAgent,
						tasks: memberViewTasks,
						onBack: closeMemberView,
						onOpenTask: openTask,
						onOpenChat: (agent) => { void openAgentChat(agent); },
						onOpenProfile: openProfile,
					})
				: tab === 'board'
					? h(Board, {
						t,
						tasks,
						selected,
						follows: followingOf,
						doneOpen,
						onToggleDone: () => setDoneOpen((value) => !value),
						onOpen: openTask,
						onToggleFollow: toggleFollow,
						filter: boardFilter,
						onClearFilter: () => setBoardFilter('all'),
						q1Extra,
						onOpenInbox: switchInbox,
						onBackMain: () => setTab('main'),
						humanId,
					})
					: tab === 'situation'
						? h(Situation, { t, quadrants, tasks, overview: data.overview, counts: data.board?.counts, agents: data.agents,
							onItem: openQuadrantItem, onViewAll: viewQuadrant, onTask: openTask, onAgent: openProfile })
						: h(React.Fragment, null, h('div', { className: 'at-stream', role: 'tabpanel', id: 'at-panel-main', 'aria-labelledby': 'at-tab-main', ref: streamRef, onScroll: onStreamScroll },
							h('div', { className: 'at-streaminner', role: 'log', 'aria-live': 'polite', 'aria-label': t('streamAria') },
								blueprintProgress ? null : h(TeamPulse, { t, agents: data.agents, tasks, onOpen: openTask, onCancelAllPending: cancelAllPending, cancelBusy: cancelAllBusy }),
								data.stream.length
									? data.stream.map((item) => h(StreamMessage, {
										key: item.id,
										t,
										item,
										data,
										tasks,
										selected,
										follows: followingOf,
										highlight: streamHighlight === item.id,
										onOpenProfile: openProfile,
										onChat: (agent) => { closeMobile(); void openAgentChat(agent); },
										onOpen: openTask,
										onToggleFollow: toggleFollow,
									}))
									: h(Onboarding, {
										t,
										project,
										agents: data.agents,
										onSetWorkspace: openWorkspaceEditor,
										onExample: () => setDraft(t('emptyStreamExample')),
									}))),
							h(JumpToLatest, { t, unseen: streamUnseen, onJump: jumpToLatest }));

			return h('div', { className: 'at-root', role: 'region', 'aria-label': t('panel') },
				h('div', { className: 'at-top' },
					h('span', { className: 'at-brand' }, t('panel')),
					h('span', { className: 'at-spike', title: t('spikeTitle') }, t('spike')),
					inboxUnread > 0 ? h('button', { className: 'at-pending', type: 'button', onClick: switchInbox }, t('pendingHuman') + ' · ' + unread) : null,
					h('details', { className: 'at-mobile', ref: mobileRef },
						h('summary', { className: 'at-mobilesummary', 'aria-label': t('menuAria') }, h(Ico, { name: 'menu', size: 14 }), h('span', null, t('menu'))),
						h('div', { className: 'at-mobilepop' }, h(LeftPanel, leftProps))),
					h('span', { className: 'at-topproject', title: headerTitle }, inInbox ? t('inboxTitle') + (unread ? ' · ' + unread : '') : inTeam ? t('teamManagement') : (project?.name ?? ''))),
				h(ToastStack, { t, toasts, onClose: (id) => setToasts((prev) => prev.filter((toast) => toast.id !== id)) }),
				h('div', { className: cx('at-grid', threadOpen && selectedTask && 'at-withthread') },
					h('aside', { className: 'at-left', role: 'region', 'aria-label': t('projectsAria') }, h(LeftPanel, leftProps)),
					h('main', { className: 'at-center' },
						h('header', { className: 'at-chead' },
							h('div', { className: 'at-title', title: headerTitle }, headerTitle),
							headerGoal ? h('div', { className: 'at-goal', title: headerGoal }, headerGoal) : null,
							!inInbox && !inPeople && !inTeam && project ? h('div', { className: 'at-workspacebar' },
								h('span', { className: 'at-workspacepath', title: project.workspacePath || t('workspaceHint') },
									project.workspacePath ? t('workspace') + '：' + project.workspacePath : t('workspaceUnset')),
								h('button', { className: 'at-workspacebtn', type: 'button', onClick: openWorkspaceEditor }, project.workspacePath ? t('workspaceChange') : t('workspaceChoose')),
								h('button', {
									className: cx('at-pmobtn', project.pmoAuto !== false && 'at-pmo-on'),
									type: 'button',
									title: t(blueprintProgress ? 'blueprintPmoHint' : 'pmoHint'),
									'aria-pressed': project.pmoAuto !== false,
									onClick: togglePmo,
								}, project.pmoAuto !== false ? t('pmoOn') : t('pmoOff')),
								h('button', {
									className: cx('at-pmobtn', !runStopped && 'at-pmo-on'),
									type: 'button',
									title: t('runStateHint'),
									'aria-pressed': !runStopped,
									onClick: () => { void toggleRunState(); },
								}, !runStopped ? t('runOn') : t('runOff')),
								h('button', {
									className: 'at-workspacebtn',
									type: 'button',
									title: t('handoffHint'),
									onClick: () => { void makeHandoff(); },
								}, t('handoffBtn')),
								h('button', {
									className: 'at-workspacebtn',
									type: 'button',
									title: t('archiveHint'),
									onClick: () => { void archiveCurrentProject(); },
								}, t('archiveProject'))) : null,
							inInbox || inPeople || inTeam ? null : h('div', { className: 'at-tabs', role: 'tablist', 'aria-label': t('tabsAria'), onKeyDown: tabKeyDown },
								h('button', {
									className: cx('at-tab', tab === 'main' && 'at-on'),
									type: 'button',
									role: 'tab',
									id: 'at-tab-main',
									'data-tab': 'main',
									'aria-selected': tab === 'main',
									'aria-controls': 'at-panel-main',
									tabIndex: tab === 'main' ? 0 : -1,
									onClick: () => selectTab('main'),
								}, t('main')),
								h('button', {
									className: cx('at-tab', tab === 'board' && 'at-on'),
									type: 'button',
									role: 'tab',
									id: 'at-tab-board',
									'data-tab': 'board',
									'aria-selected': tab === 'board',
									'aria-controls': 'at-panel-board',
									tabIndex: tab === 'board' ? 0 : -1,
									onClick: () => selectTab('board'),
								}, t('boardTab'), h('span', { className: 'at-tabcount' }, boardTaskCount)),
								h('button', {
									className: cx('at-tab', tab === 'situation' && 'at-on'),
									type: 'button',
									role: 'tab',
									id: 'at-tab-situation',
									'data-tab': 'situation',
									'aria-selected': tab === 'situation',
									'aria-controls': 'at-panel-situation',
									tabIndex: tab === 'situation' ? 0 : -1,
									onClick: () => selectTab('situation'),
								}, t('tabSituation')))),
						blueprintProgress && scope === 'project' && !memberViewAgent ? h(BlueprintProcess, {
							t, progress: blueprintProgress, task: blueprintTask, agents: data.agents, stopped: runStopped,
							pmoAuto: project.pmoAuto !== false, decision: blueprintDecision,
							onManage: () => setBlueprintOpen(project.id), onTask: (event) => openTask(blueprintTask, event), onInbox: switchInbox, onAgent: openProfile,
						}) : null,
						note ? h('div', { className: 'at-notewrap' },
							h('div', { className: 'at-note', role: 'status' },
								h('span', { className: 'at-notetext' }, note),
								h('button', { className: 'at-noteclose', type: 'button', 'aria-label': t('dismiss'), title: t('dismiss'), onClick: () => setNote('') }, h(Ico, { name: 'close', size: 12 })))) : null,
						body,
						scope === 'project' && tab === 'main' && !memberViewAgent ? h(Composer, {
							t,
							mode,
							draft,
							// R-04：无目录只限制「任务」模式（执行需要工作目录），讨论仍可发；
							// 输入框本体不禁用，保持轻入口可用。
							disabled: mode === 'task' && (!project || !project.workspacePath),
							qaRequired: qaTask,
							definition: taskDefinition,
							qaChecklist: qaChecklistText,
							onQaRequired: setQaTask,
							onDefinition: setTaskDefinition,
							onQaChecklist: setQaChecklistText,
							onMode: blueprintProgress ? null : setMode,
							onDraft: setDraft,
							onSend: send,
							inputRef: composerInputRef,
							agents: (data?.agents ?? []).filter((agent) => agent.status !== 'retired'),
							attachments: pendingFiles,
							onAttach: attachFiles,
							onRemoveAttachment: removeAttachment,
						}) : null),
					threadOpen && selectedTask ? h(ThreadPanel, {
						t,
						task: selectedTask,
						thread,
						project,
						following: followingOf(selectedTask),
						onToggleFollow: () => toggleFollow(selectedTask),
						onClose: closeThread,
						onChat: () => openTaskAgentChat(selectedTask),
						converting,
						convert: {
							onOpen: openConvert,
							title: cTitle,
							dod: cDod,
							onTitle: setCTitle,
							onDod: setCDod,
							onCancel: () => setConverting(false),
							onSubmit: submitConvert,
						},
						reply,
						onReplyChange: setReply,
						onReplySend: sendReply,
						replyBase,
						onContinue: continueFromLatest,
						note: rightNote,
						onDismissNote: () => setRightNote(''),
						acceptChecked,
						onAcceptChecked: setAcceptChecked,
						qaChecks,
						onQaCheck: (index, passed) => setQaChecks((prev) => prev.map((entry, i) => i === index ? { ...entry, passed } : entry)),
						onAccept: acceptTask,
						onChanges: requestChanges,
						actions,
						panelRef: rightRef,
						replyRef,
						taskEventsData,
						onLoadEvents: openTaskEvents,
					}) : null,
					addOpen ? h(ModalBack, { onClose: () => setAddOpen(false) },
						h('form', {
							className: 'at-modal at-modal-wide',
							role: 'dialog',
							'aria-modal': 'true',
							'aria-label': t('addAgentTitle'),
							onSubmit: (event) => { event.preventDefault(); createAgent(); },
						},
							h('h2', { className: 'at-modaltitle' }, withIco(mCopy && !mCopy.talent ? 'copy' : 'userPlus', mCopy && !mCopy.talent ? t('memberCopy') : t('addAgentTitle'), 16)),
							mCopy && !mCopy.talent ? null : h('div', { className: 'at-mode at-addtabs', role: 'group', 'aria-label': t('addAgentTitle') },
								h('button', { type: 'button', 'aria-pressed': mTab === 'market' ? 'true' : 'false', onClick: () => setMTab('market') }, withIco('store', t('talentMarket'), 12)),
								h('button', { type: 'button', 'aria-pressed': mTab === 'custom' ? 'true' : 'false', onClick: () => setMTab('custom') }, withIco('pen', t('talentCustom'), 12)),
								h('button', { type: 'button', 'aria-pressed': mTab === 'create' ? 'true' : 'false', onClick: () => setMTab('create') }, withIco('plus', t('talentCreate'), 12))),
							mTab === 'market' && !(mCopy && !mCopy.talent) ? h(TalentMarket, {
								t,
								talents,
								error: talentError,
								query: talentQuery,
								onQuery: setTalentQuery,
								category: talentCategory,
								onCategory: setTalentCategory,
								onHire: hireTalent,
								onFork: (talent) => void forkTalent(talent),
								onRestore: (talent) => void restoreTalent(talent),
								catalog: catalogInfo,
								catalogBusy,
								catalogNote,
								onSync: () => void syncCatalog(),
								onClear: () => void clearCatalog(),
								onCancel: () => setAddOpen(false),
							}) : mTab === 'create' && !(mCopy && !mCopy.talent) ? h(TalentCreator, { key: talentInit && talentInit.memberId ? 'm:' + talentInit.memberId : 'blank', t, initial: talentInit, onSaved: () => { loadTalents(); setTalentInit(null); setMTab('market'); }, onCancel: () => { setAddOpen(false); setTalentInit(null); } }) : [
							mCopy?.talent ? h('div', { key: 'from', className: 'at-modalmeta' }, tf(t, 'memberHireFrom', { name: mCopy.sourceName, version: mCopy.talent.version })) : null,
							mCopy && !mCopy.talent ? h('div', { key: 'from', className: 'at-modalmeta' }, tf(t, 'memberCopyFrom', { name: mCopy.sourceName })) : null,
							h('div', { key: 'nr', className: 'at-fieldrow' },
								h('label', { className: 'at-field' }, h('span', null, t('memberName')),
									h('input', { value: mName, onChange: (event) => setMName(event.target.value), autoFocus: true })),
								h('label', { className: 'at-field' }, h('span', null, t('memberRole')),
									h('input', { value: mRole, onChange: (event) => setMRole(event.target.value) }))),
							h(AvatarPicker, { key: 'av', t, value: mAvatar, seed: avatarSeed(mName), onChange: setMAvatar }),
							h('label', { key: 'prompt', className: 'at-field' }, h('span', null, t('memberPrompt')),
								h('textarea', {
									value: mPrompt,
									onChange: (event) => setMPrompt(event.target.value),
									placeholder: t('memberPromptHint'),
								})),
							h('div', { key: 'model', className: 'at-fieldgrid3' }, h(ModelFields, {
								t,
								catalog: modelCatalog,
								provider: mProvider,
								effort: mEffort,
								onEffort: setMEffort,
								model: mModel,
								onProvider: setMProvider,
								onModel: setMModel,
								error: modelCatalogError,
							})),
							h('label', { key: 'owner', className: 'at-check' },
								h('input', { type: 'checkbox', checked: mOwner, onChange: (event) => setMOwner(event.target.checked) }),
								h('span', null, t('memberOwner'))),
							h('div', { key: 'perm', className: 'at-modalmeta' }, t('permissionNote')),
							mError ? h('div', { key: 'err', className: 'at-modalerror', role: 'alert' }, mError) : null,
							h('div', { key: 'actions', className: 'at-modalactions' },
								h('button', { className: 'at-btn', type: 'button', onClick: () => setAddOpen(false), disabled: mBusy }, withIco('close', t('cancel'))),
								h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: mBusy || !mName.trim() }, withIco('userPlus', mBusy ? t('memberAdding') : t('memberCreate'))))])) : null,
					profileAgent ? h(ModalBack, { onClose: () => setProfileAgent(null) },
						h('form', {
							className: 'at-modal at-modal-wide',
							role: 'dialog',
							'aria-modal': 'true',
							'aria-label': t('memberProfileTitle'),
							onSubmit: (event) => { event.preventDefault(); saveProfile(); },
						},
							h('h2', { className: 'at-modaltitle' }, h(Avatar, { name: profileAgent.name, size: 28 }), tf(t, 'memberProfileTitleName', { name: profileAgent.name })),
							// 右上角按钮按用途分组：去看（任务 / 对话）· 复用（复制 / 存为人才）· 会话维护（重试 / 重置 / 重新蒸馏，黄）· 离开（红）· 取消 / 保存。
							h('div', { className: 'at-modalactions' },
								h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => { const target = profileAgent; setProfileAgent(null); openMemberView(target); } }, withIco('board', t('memberTasks'), 12)),
								h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: () => { const target = profileAgent; setProfileAgent(null); void openAgentChat(target); } }, withIco('reply', t('agentChat'), 12)),
								h('span', { className: 'at-actsep', 'aria-hidden': 'true' }),
								h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: () => { const source = profileAgent; setProfileAgent(null); openCopyAgent(source); }, disabled: pBusy }, withIco('copy', t('memberCopy'), 12)),
								h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: () => { const source = profileAgent; setProfileAgent(null); void openSaveAsTalent(source); }, disabled: pBusy }, withIco('store', t('memberSaveAsTalent'), 12)),
								h('span', { className: 'at-actsep', 'aria-hidden': 'true' }),
								profileAgent.status === 'failed' ? h('button', { className: 'at-btn at-btn-small at-btn-warn', type: 'button', onClick: retryProfile, disabled: pBusy }, withIco('sync', t('retry'), 12)) : null,
								profileAgent.sessionId ? h('button', { className: 'at-btn at-btn-small at-btn-warn', type: 'button', title: t('reseatConfirm'), onClick: reseatProfile, disabled: pBusy }, withIco('undo', t('reseatSession'), 12)) : null,
								h('button', { className: 'at-btn at-btn-small at-btn-warn', type: 'button', onClick: distillProfile, disabled: pBusy }, withIco('spark', t('redistill'), 12)),
								h('button', { className: 'at-btn at-btn-small at-btn-danger', type: 'button', onClick: leaveProfile, disabled: pBusy }, withIco('block', t('leaveTeam'), 12)),
								h('span', { className: 'at-actsep', 'aria-hidden': 'true' }),
								h('button', { className: 'at-btn', type: 'button', onClick: () => setProfileAgent(null), disabled: pBusy }, withIco('close', t('cancel'))),
								h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: pBusy || !pName.trim() }, withIco('check', pBusy ? t('saving') : t('save')))),
							h('div', { className: 'at-modalmeta' },
								tf(t, 'memberProfileMeta', {
									status: t(AGENT_STATUS[profileAgent.status] ?? 'agentIdle'),
									version: profileAgent.profileVersion ?? 1,
									distill: profileAgent.distillVersion ?? 0,
								})),
							// R-02 权限可见性：把守卫背后的运行事实亮给用户（P6 诚实边界）。
							h('div', { className: 'at-permbadge', title: t('permissionNote') },
								t('permissionBadge') + ' @ ' + (project?.workspacePath || '—')),
							pError ? h('div', { className: 'at-modalerror', role: 'alert' }, pError) : null,
							// 仿系统设置：按用途分页签，一页只放一类设置。
							h('div', { className: 'at-mode at-addtabs', role: 'tablist', 'aria-label': t('memberProfileTitle') },
								[['basic', 'user', 'profileTabBasic'], ['model', 'layers', 'profileTabModel'], ['skills', 'spark', 'profileTabSkills'], ['collab', 'reply', 'profileTabCollab']].map(([id, icon, key]) => h('button', {
									key: id,
									type: 'button',
									role: 'tab',
									'aria-selected': pTab === id ? 'true' : 'false',
									'aria-pressed': pTab === id ? 'true' : 'false',
									onClick: () => setPTab(id),
								}, withIco(icon, t(key), 12)))),
							pTab === 'basic' ? [
								h(AvatarPicker, { key: 'av', t, value: pAvatar, seed: avatarSeed(pName.trim() || profileAgent.name), onChange: setPAvatar }),
								h('div', { key: 'nr', className: 'at-fieldrow' },
									h('label', { className: 'at-field' }, h('span', null, t('memberName')),
										h('input', { value: pName, onChange: (event) => setPName(event.target.value), autoFocus: true })),
									h('label', { className: 'at-field' }, h('span', null, t('memberRole')),
										h('input', { value: pRole, onChange: (event) => setPRole(event.target.value) }))),
								h('div', { key: 'pn', className: 'at-profilebasic' },
									h('label', { className: 'at-field' }, h('span', null, t('memberPersonality')),
										h('textarea', { value: pPersonality, rows: 12, onChange: (event) => setPPersonality(event.target.value) })),
									h('div', { className: 'at-field' }, h('span', null, t('profileNotes')),
										h('div', { className: 'at-inlineadd' },
											h('input', { value: pNote, onChange: (event) => setPNote(event.target.value), placeholder: t('notePlaceholder') }),
											h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: addNote, disabled: !pNote.trim() }, withIco('plus', t('addNote'), 12))),
										profileAgent.notes?.length ? h('div', { className: 'at-notesbox' }, profileAgent.notes.slice(-3).reverse().join('\n\n')) : h('div', { className: 'at-modalmeta' }, t('profileNotesEmpty')))),
							] : null,
							pTab === 'model' ? h('div', { className: 'at-fieldgrid3' },
								h('label', { className: 'at-field' }, h('span', null, t('memberPreset')),
									h('select', { value: pPreset, onChange: (event) => setPPreset(event.target.value) },
										h('option', { value: 'standard' }, t('presetStandard')),
										h('option', { value: 'ptc' }, t('presetPtc')),
										h('option', { value: 'minimal' }, t('presetMinimal')),
										h('option', { value: 'cordis' }, t('presetCordis')))),
								h('label', { className: 'at-field' }, h('span', null, t('memberMaxTokens')),
									h('input', { value: pMaxTokens, onChange: (event) => setPMaxTokens(event.target.value), inputMode: 'numeric' })),
								h('span', { 'aria-hidden': 'true' }),
								h(ModelFields, {
									t,
									catalog: modelCatalog,
									provider: pProvider,
									effort: pEffort,
									onEffort: setPEffort,
									model: pModel,
									onProvider: setPProvider,
									onModel: setPModel,
									error: modelCatalogError,
								})) : null,
							pTab === 'skills' ? [
								profileAgent.skills?.length
									? h('div', { key: 'list', className: 'at-tcskills', 'aria-label': t('memberSkills') },
										profileAgent.skills.map((name) => h('span', { key: name, className: 'at-tcskill' }, name,
											h('button', { type: 'button', className: 'at-btn at-btn-small', title: t('skillEvolveHint'), onClick: () => void evolveSkill(profileAgent, name) }, withIco('spark', t('skillEvolve'), 12)))))
									: h('div', { key: 'none', className: 'at-modalmeta' }, t('profileSkillsEmpty')),
								pEvolve ? h('div', { key: 'ev', className: 'at-modalmeta', role: 'status' }, pEvolve) : null,
								h('div', { key: 'dsh-' + projectId + '/' + profileAgent.id, className: 'at-tcpick' },
									h(HostSkillPicker, { t, projectId, memberId: profileAgent.id, selectedNames: profileAgent.skills, disabled: pBusy, onChoose: addSkill })),
								h('div', { key: 'add', className: 'at-inlineadd' },
									h('input', { value: pSkill, onChange: (event) => setPSkill(event.target.value), placeholder: t('skillPlaceholder') }),
									h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: addTypedSkill, disabled: pBusy || !pSkill.trim() }, withIco('plus', t('addSkill'), 12))),
							] : null,
							pTab === 'collab' ? [
								h('label', { key: 'succ', className: 'at-field' }, h('span', null, t('successor')),
									h('select', {
										value: pSuccessor,
										onChange: (event) => setPSuccessor(event.target.value),
									},
										h('option', { value: '' }, t('noSuccessor')),
										(data?.agents ?? []).filter((candidate) => candidate.id !== profileAgent.id && candidate.status !== 'retired')
											.map((candidate) => h('option', { key: candidate.id, value: candidate.id }, candidate.name + (candidate.qa ? ' · QA' : ''))))),
								h('div', { key: 'msg', className: 'at-inlineadd' },
									h('input', {
										value: pMessage,
										onChange: (event) => setPMessage(event.target.value),
										placeholder: t('messagePlaceholder'),
									}),
									h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: sendMemberMessage, disabled: !pMessage.trim() }, withIco('reply', t('sendMessage'), 12))),
								// 成员作为 DSH 子智能体管理：从「管理的子智能体」面板可直接对话；
								// 此私信写入同一会话，成员下一轮回复。
								h('div', { key: 'hint', className: 'at-modalmeta' }, t('routingHint')),
							] : null)) : null,
					workspaceOpen ? h(ModalBack, { onClose: () => setWorkspaceOpen(false) },
						h('form', {
							className: 'at-modal',
							role: 'dialog',
							'aria-modal': 'true',
							'aria-label': t('workspaceDialogTitle'),
							onSubmit: (event) => { event.preventDefault(); saveWorkspace(); },
						},
							h('h2', { className: 'at-modaltitle' }, t('workspaceDialogTitle')),
							h('p', { className: 'at-modalmeta' }, t('workspaceDialogHint')),
							h('label', { className: 'at-field' }, h('span', null, t('workspace')),
								h('div', { className: 'at-inlineadd' },
									h('input', { value: workspaceDraft, onChange: (event) => setWorkspaceDraft(event.target.value), placeholder: data?.workspaceExample ?? t('workspacePathPlaceholder'), autoFocus: true }),
									h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: pickProjectWorkspace }, t('workspaceChoose')))),
							workspaceError ? h('div', { className: 'at-modalerror', role: 'alert' }, workspaceError) : null,
							h('div', { className: 'at-modalactions' },
								h('button', { className: 'at-btn', type: 'button', onClick: () => setWorkspaceOpen(false), disabled: workspaceBusy }, t('cancel')),
								h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: workspaceBusy || !workspaceDraft.trim() }, workspaceBusy ? t('saving') : t('workspaceSave'))))) : null,
					newOpen ? h(ModalBack, { onClose: () => { if (!newProjectBusy.current) setNewOpen(false); } },
						h('form', {
							className: cx('at-modal at-modal-wide', nBlueprintMode && 'at-blueprint-setup'),
							role: 'dialog',
							'aria-modal': 'true',
							'aria-label': t('newProjectTitle'),
							onSubmit: (event) => { event.preventDefault(); createProject(); },
						},
							h('h2', { className: 'at-modaltitle' }, withIco('folderPlus', t('newProjectTitle'), 16)),
							h('div', { className: 'at-modalactions' },
								h('button', { className: 'at-btn', type: 'button', onClick: () => setNewOpen(false), disabled: nBusy }, withIco('close', t('cancel'))),
								blueprintPreview ? h('button', { className: 'at-btn', type: 'button', disabled: nBusy, onClick: () => { setBlueprintPreview(null); setNError(''); } }, t('blueprintEdit')) : null,
								h('button', { className: 'at-btn at-btn-primary', type: 'submit', disabled: nBusy || !nName.trim() || !nWorkspace.trim() || (nBlueprintMode && blueprintOptions.length === 0) },
									withIco('check', t(nBusy ? 'saving' : !nBlueprintMode ? 'projectCreate' : blueprintPreview ? 'blueprintConfirm' : 'blueprintPreview')))),
							nError ? h('div', { className: 'at-modalerror', role: 'alert' }, nError) : null,
							blueprintPreview ? h('pre', { className: 'at-blueprint-doc' }, blueprintPreview.markdown) : h('div', { className: 'at-mode at-addtabs', role: 'group', 'aria-label': t('projectTeam') },
								h('button', { type: 'button', disabled: nBusy, 'aria-pressed': !nBlueprintMode, onClick: () => { setNBlueprintMode(false); setNError(''); } }, t('blueprintPreset')),
								h('button', { type: 'button', disabled: nBusy, 'aria-pressed': nBlueprintMode, onClick: () => { setNBlueprintMode(true); setNError(''); } }, t('blueprintMode'))),
							blueprintPreview ? null : h('div', { className: 'at-split' },
								h('div', { className: 'at-pane' },
									h('label', { className: 'at-field' }, h('span', null, t('projectName')),
										h('input', { value: nName, onChange: (event) => setNName(event.target.value), autoFocus: true })),
									h('label', { className: 'at-field' }, h('span', null, t(nBlueprintMode ? 'blueprintGoal' : 'projectGoal')),
										h('textarea', { value: nGoal, rows: nBlueprintMode ? 3 : 5, required: nBlueprintMode, maxLength: nBlueprintMode ? 500 : undefined, onChange: (event) => setNGoal(event.target.value) })),
									h('label', { className: 'at-field' }, h('span', null, t('workspace')),
										h('div', { className: 'at-inlineadd' },
											h('input', { value: nWorkspace, onChange: (event) => setNWorkspace(event.target.value), placeholder: data?.workspaceExample ?? t('workspacePathPlaceholder') }),
											h('button', { className: 'at-btn at-btn-small', type: 'button', onClick: pickNewWorkspace }, withIco('folderPlus', t('workspaceChoose'), 12)))),
									nBlueprintMode ? null : h('label', { className: 'at-field' }, h('span', null, t('projectTeam')),
										teamList === null ? h('div', { className: 'at-modalmeta' }, t('talentLoading'))
											: h('select', { value: nTeam, onChange: (event) => setNTeam(event.target.value) }, teamList.filter((entry) => !entry.broken).map((entry) => h('option', { key: entry.id, value: entry.id }, entry.name + '（' + entry.members.length + '）' + (entry.source === 'user' ? ' · ' + t('talentUser') : ''))))),
									teamLoadError ? h('div', { className: 'at-modalerror', role: 'alert' }, teamLoadError) : null,
									nBlueprintMode ? null : h('div', { className: 'at-tcpick' },
										h('button', { className: 'at-btn at-btn-small at-btn-accent', type: 'button', onClick: openTeamComposer }, withIco('users', t('teamCompose'), 12)),
										selectedTeam && selectedTeam.source === 'user' ? h('button', { className: 'at-btn at-btn-small at-btn-danger', type: 'button', onClick: () => void removeTeam(selectedTeam) }, withIco('close', t('teamDelete'), 12)) : null)),
								// 右栏：选中团队的成员卡片（名字、岗位、职责、简介、技能；负责人标出来）。
								nBlueprintMode ? h(BlueprintIntake, { t, intake: nIntake, onChange: setNIntake, useCases: blueprintOptions }) : h('div', { className: 'at-pane' },
									selectedTeam ? h('div', { className: 'at-panetitle', title: teamMembersLine(selectedTeam) }, selectedTeam.name + ' · ' + tf(t, 'projectTeamMembers', { n: selectedTeam.members.length })) : null,
									selectedTeam && selectedTeam.description ? h('div', { className: 'at-modalmeta' }, selectedTeam.description) : null,
									selectedTeam ? h('div', { className: 'at-marketgrid', role: 'list' }, selectedTeam.members.map((member) => h('div', { key: member.id, className: 'at-talent', role: 'listitem' },
										h(TalentInfo, { t, talent: member, lead: member.id === selectedTeam.lead })))) : null)))) : null,
					blueprintProgress && blueprintOpen === project?.id ? h(BlueprintRunDialog, {
						key: project.id, t, progress: blueprintProgress, stopped: runStopped, pmoAuto: project.pmoAuto !== false,
						decisionPending: Boolean(blueprintDecision),
						onClose: () => setBlueprintOpen(''),
						onCommand: async (type, payload) => { await runCommand(type, payload, project.id); await reloadData(project.id); },
						onTask: (taskId) => { setBlueprintOpen(''); openTaskById(taskId); },
						onInbox: () => { setBlueprintOpen(''); switchInbox(); },
					}) : null,
					teamComposeOpen ? h(ModalBack, { onClose: () => setTeamComposeOpen(false) },
						h('div', { className: 'at-modal at-modal-wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('teamComposeTitle') },
							h('h2', { className: 'at-modaltitle' }, withIco('users', t('teamComposeTitle'), 16)),
							h(TeamComposer, { t, talents, onSaved: (team) => { setTeamComposeOpen(false); void loadTeams(team && team.id); }, onCancel: () => setTeamComposeOpen(false) }))) : null,
					peopleModel ? h(PeopleModelDialog, { t, catalog: modelCatalog, catalogError: modelCatalogError, people: peopleData ?? [], initial: peopleModel, onApply: applyPeopleModel, onClose: () => setPeopleModel(null) }) : null,
					workspacePicker && (workspacePicker.form === 'new' ? newOpen : workspaceOpen) ? h(WorkspaceDirectoryBrowser, {
						t, service: workspacePicker.service, initialPath: workspacePicker.initialPath,
						onPick: (path) => { workspacePicker.onPick(path); setWorkspacePicker(null); },
						onClose: () => setWorkspacePicker(null),
					}) : null,
					dialog ? h(WorkbenchDialog, { key: dialogSeqRef.current, t, dialog, onDismiss: () => setDialog(null) }) : null,
					shortcutsOpen ? h(ModalBack, { onClose: () => setShortcutsOpen(false) },
						h('div', { className: 'at-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('shortcutTitle') },
							h('h2', { className: 'at-modaltitle' }, t('shortcutTitle')),
							h('table', { className: 'at-shortcuts' },
								h('tbody', null,
									[['g i', 'shortcutInbox'], ['g b', 'shortcutBoard'], ['g p', 'shortcutPeople'], ['g c', 'shortcutHome'], ['/', 'shortcutComposer'], ['Esc', 'shortcutClose']].map(([keys, key]) => h('tr', { key: keys },
										h('td', null, h('kbd', null, keys)),
										h('td', null, t(key)))))),
							h('div', { className: 'at-modalactions' },
								h('button', { className: 'at-btn', type: 'button', onClick: () => setShortcutsOpen(false) }, t('close'))))) : null));
		}

		function PavilionMark({ size = 18 }) {
			return h('svg', {
				width: size,
				height: size,
				viewBox: '0 0 24 24',
				fill: 'none',
				stroke: 'currentColor',
				strokeWidth: 1.8,
				strokeLinecap: 'round',
				strokeLinejoin: 'round',
				'aria-hidden': 'true',
				focusable: 'false',
			},
				h('path', { d: 'M5 8l7-4 7 4' }),
				h('path', { d: 'M7 11h10' }),
				h('path', { d: 'M4 14h16' }),
				h('path', { d: 'M9 14v3' }),
				h('path', { d: 'M15 14v3' }),
				h('path', { d: 'M4 20c2.5-1.5 5.5-1.5 8 0s5.5 1.5 8 0' }));
		}

		function PanelIcon() {
			return h('span', { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'inherit' } }, h(PavilionMark, { size: 18 }));
		}

		function SessionBoardShortcut({ sessionId, useSession, t, openBoard }) {
			const running = useSession((snapshot) => snapshot.running);
			const [target, setTarget] = React.useState(null);
			React.useEffect(() => {
				if (!sessionId) return;
				const controller = new AbortController();
				fetch('/ai-team/api/session-project?session=' + encodeURIComponent(sessionId), {
					headers: { accept: 'application/json' },
					signal: controller.signal,
				})
					.then((response) => response.ok ? response.json() : null)
					.then((project) => {
						if (!controller.signal.aborted) setTarget(project?.projectId ? { ...project, sessionId } : null);
					})
					.catch((error) => {
						if (!controller.signal.aborted) console.error(PKG + ': session board lookup failed', error);
					});
				return () => controller.abort();
			}, [sessionId]);
			if (!target || target.sessionId !== sessionId) return null;
			const label = target.projectName ? tf(t, 'sessionProjectBoard', { project: target.projectName }) : t('sessionBoard');
			return h('button', {
				className: 'at-session-board',
				type: 'button',
				title: label,
				'aria-label': label,
				'data-running': running || undefined,
				onClick: () => openBoard(target.projectId),
			}, h(PavilionMark, { size: 18 }));
		}

		function apply(ctx) {
			ctx.effect(() => {
				const tag = document.createElement('style');
				tag.dataset.plugin = PKG;
				tag.textContent = CSS;
				document.head.append(tag);
				return () => tag.remove();
			}, `${PKG}: styles`);
			// This edition uses Korean in its own panel even when the DSH shell uses a built-in language.
			ctx.effect(() => ctx.locale.register(NS, { ko, en: ko, zh: ko }), `${PKG}: locale`);
			const t = ctx.locale.bind(NS);
			// 宿主以 main slot 的 key 切换面板，跳转意图在工作台挂载时消费一次。
			let boardEntry = null;
			const layout = () => ctx.get?.('layout');
			const openBoard = (projectId) => {
				const entry = { projectId };
				boardEntry = entry;
				try {
					layout().selectPanel('ai-team');
				} catch (error) {
					if (boardEntry === entry) boardEntry = null;
					console.error(PKG + ': opening session board failed', error);
				}
			};
			function TeamPanel() {
				const [entry] = React.useState(() => boardEntry);
				React.useEffect(() => {
					if (entry === boardEntry) boardEntry = null;
				}, [entry]);
				return h(Boundary, { t }, h(Workbench, { t, ctx, initialBoardProject: entry?.projectId }));
			}
			ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
				name: 'sidebar.panellist', id: 'ai-team', order: 25, label: () => ctx.locale.bind(NS)('panel'),
			}, PanelIcon));
			ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'ai-team' }, () => h(TeamPanel)));
			ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
				name: 'conversation.session.header.actions', id: 'ai-team-board', order: 25,
			}, (props) => typeof layout()?.selectPanel === 'function' && h(SessionBoardShortcut, { ...props, t, openBoard })));
		}

		return { inject: ['slots', 'locale'], apply };
	},
});
