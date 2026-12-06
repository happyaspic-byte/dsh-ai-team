import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { activeSessionMembers, memberLabel, resolveName, selectSessionProject, workspaceProject } from './session-project.js';

const USAGE = {
	任务: '/ai-team 작업 [프로젝트ID] 제목 | 실행자 | 완료 기준 [| 독립 검수 항목] (한 줄에 작업 한 개)',
	分派: '/ai-team 배정 [프로젝트ID] #작업번호 실행자',
};

export const taskHelp = Object.values(USAGE).join('\n');
export const isTaskAction = (action) => Object.hasOwn(USAGE, action);

const FIRST_SAMPLES = {
	docs: { talent: 'tech-writer', output: '용도, 사용 예시와 확인이 필요한 사실을 담은 문서 한 절' },
	content: { talent: 'copywriter', output: '독자, 요점과 출처가 명시된 짧은 글 한 편' },
	education: { talent: 'curriculum-designer', output: '학습 목표, 연습 문제 한 개, 정답과 근거를 담은 수업 예시' },
	video: { talent: 'scriptwriter', output: '시작과 끝, 필요한 자료를 명시한 짧은 장면 대본' },
	game: { talent: 'game-designer', output: '초기 상태, 한 번의 조작과 예상 결과를 담은 게임 규칙 설명' },
	'rea-regression': { talent: 'executor', output: '로컬 빌드에서 관찰한 입력 조건, 기대값, 실제값과 근거 위치를 담은 REA 분석 기록' },
};

/** 首发先跑一张可验收的样稿，沿用现有岗位与看板验收。 */
export function planFirstTask(preset, goal) {
	if (goal === '') fail(ERRORS.INVALID_ARGUMENT, '만들 결과물을 입력하세요. 예: API 사용 설명서 작성');
	const sample = preset.source === 'user' ? undefined : FIRST_SAMPLES[preset.id];
	const executors = preset.team.members.filter(({ id, duty }) => duty === 'executor' && id !== preset.team.lead);
	const executor = executors.find(({ talent }) => talent.id === sample?.talent) ?? executors[0];
	if (!executor) fail(ERRORS.INVALID_ARGUMENT, '독립적으로 작업할 실행 담당자가 있는 팀을 선택하세요.');
	const scope = Array.from(goal.replace(/\s+/gu, ' '));
	const label = scope.slice(0, 80).join('');
	const output = sample?.output ?? '사례 한 개와 항목별로 확인할 수 있는 결과를 담은 초안';
	return {
		title: `첫 작업 초안 · ${label}${scope.length > 80 ? '…' : ''}`,
		assigneeId: executor.id,
		resultDefinition: `프로젝트에서 검증할 수 있는 가장 작은 예시를 고르세요. 기존 자료로 만들 결과물: ${output}. 범위, 원본 출처와 확인이 필요한 사항을 함께 적으세요.`,
		qaRequired: true,
		qaChecklist: ['초안이 선택한 예시를 다루며 결과물을 항목별로 확인할 수 있음', '출처를 추적할 수 있고 부족한 자료와 미확인 사항이 명시됨'],
	};
}

export function taskDraftLines(task, assignee) {
	return [
		`- ${task.title} → ${assignee}`,
		`  완료 기준 · ${task.resultDefinition}`,
		...(task.qaRequired ? [`  독립 검수 · ${task.qaChecklist.join('；')}`] : []),
	];
}

function planTasks(input, assigneeFor) {
	return input.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean).map((line, index) => {
		const fields = line.split(/[|｜]/u).map((field) => field.trim());
		const [title, executor, resultDefinition, checks] = fields;
		if (fields.length > 4 || !title || !executor || !resultDefinition || checks === '') {
			fail(ERRORS.INVALID_ARGUMENT, `${index + 1}행에 제목, 실행자, 완료 기준을 입력하세요. 사용법: ${USAGE.任务}`);
		}
		const qaChecklist = checks?.split(/[；;]/u).map((check) => check.trim()).filter(Boolean) ?? [];
		const assignee = assigneeFor(executor);
		return {
			command: { type: 'task.create', payload: { title, resultDefinition, assigneeId: assignee.id, qaRequired: checks !== undefined, qaChecklist } },
			assignee: memberLabel(assignee),
		};
	});
}

function planAssignment(input, state, assigneeFor) {
	const match = /^(#\d+|tsk_\S+)\s+(.+)$/u.exec(input);
	if (!match) fail(ERRORS.INVALID_ARGUMENT, `사용법: ${USAGE.分派}`);
	const [, reference, executor] = match;
	const task = reference.startsWith('#')
		? Object.values(state.tasks).find(({ number }) => number === Number(reference.slice(1)))
		: state.tasks[reference];
	if (!task || task.tombstone) fail(ERRORS.NOT_FOUND, `이 프로젝트에 ${reference} 작업이 없습니다.`);
	const assignee = assigneeFor(executor);
	const previous = state.members?.[task.assigneeId];
	return [{
		command: { type: 'task.assign', payload: { taskId: task.id, expectedRevision: task.revision, assigneeId: assignee.id } },
		assignee: memberLabel(assignee),
		previous: previous ? memberLabel(previous) : task.assigneeId ?? '미배정',
		title: task.title,
	}];
}

export function createSessionTasks({ runtimes, isAvailable, actor }) {
	return async function prepareTasks({ action, argument, workspacePath }) {
		const input = argument.trim();
		const explicit = /^(prj_\S+)(?:\s+|$)/u.exec(input);
		const body = input.slice(explicit?.[0].length ?? 0);
		if (body === '') fail(ERRORS.INVALID_ARGUMENT, `사용법: ${USAGE[action]}`);
		const usage = USAGE[action].replace('[프로젝트ID]', '프로젝트ID');
		const selection = await selectSessionProject({ runtimes, isAvailable, workspacePath, projectId: explicit?.[1], usage });
		if (selection.text) return selection;
		const { runtime, project } = selection;
		const projectId = project.id;
		const creating = action === '任务';
		const readPlan = () => {
			const current = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
			if (!current) fail(ERRORS.NOT_FOUND, '프로젝트 또는 작업 디렉터리가 변경되었습니다.');
			const state = runtime.service.state;
			const members = activeSessionMembers(state);
			const assigneeFor = (value) => state.members[resolveName(members, value, '실행자')];
			const entries = creating ? planTasks(body, assigneeFor) : planAssignment(body, state, assigneeFor);
			const ownerId = creating ? current.ownerMemberId ?? current.ownerId : null;
			const owner = state.members?.[ownerId];
			return { entries, projectName: current.name, owner: owner ? memberLabel(owner) : ownerId };
		};
		const plan = readPlan();
		const signature = JSON.stringify(plan);
		const verifyDraft = () => {
			let current;
			try {
				current = readPlan();
			} catch (error) {
				if (error instanceof DomainError) fail(ERRORS.REVISION, `${error.message} 작업 초안을 다시 만드세요.`);
				throw error;
			}
			if (JSON.stringify(current) !== signature) fail(ERRORS.REVISION, '프로젝트, 실행자 또는 작업이 변경되었습니다. 초안을 다시 만드세요.');
		};
		const draft = { actor, projectId, verifyDraft, commands: plan.entries.map(({ command }) => command) };
		const preview = await runtime.service.dispatchTaskDraft(draft, { preview: true });
		const lines = preview.flatMap(({ task }, index) => {
			const { assignee, command, previous } = plan.entries[index];
			if (!creating) return [`작업 #${task.number} ${task.title}`, `현재 실행자 · ${previous}`, `새 실행자 · ${assignee}`];
			if (task.qaChecklist.length !== command.payload.qaChecklist.length) {
				fail(ERRORS.INVALID_ARGUMENT, `작업당 독립 검수 항목은 최대 ${task.qaChecklist.length}개입니다.`);
			}
			return taskDraftLines(task, assignee);
		});
		return {
			projectId, action, cancelMessage: '작업 초안을 취소했습니다.', details: { tasks: preview.length },
			lines: [
				`${creating ? '작업 생성 초안' : '배정 초안'} · ${plan.projectName}（${projectId}）`,
				...(creating && plan.owner ? [`작업 책임자 · ${plan.owner}`] : []),
				...lines,
				'확인하면 프로젝트 규칙에 따라 보드에 기록하고 작업을 배정합니다.',
			],
			async apply(correlationId) {
				const results = await runtime.service.dispatchTaskDraft({ ...draft, correlationId });
				return [
					creating ? `작업 ${results.length}개를 만들고 배정했습니다.` : '기존 작업을 배정했습니다.',
					...results.map(({ task }, index) => `- #${task.number} ${task.title} → ${plan.entries[index].assignee}`),
				].join('\n');
			},
		};
	};
}
