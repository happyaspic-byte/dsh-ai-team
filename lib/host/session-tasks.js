import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { activeSessionMembers, memberLabel, resolveName, selectSessionProject, workspaceProject } from './session-project.js';

const USAGE = {
	任务: '/ai-team 任务 [项目ID] 标题 | 执行人 | 交付标准 [| 独立验收项]（一行一张）',
	分派: '/ai-team 分派 [项目ID] #任务编号 执行人',
};

export const taskHelp = Object.values(USAGE).join('\n');
export const isTaskAction = (action) => Object.hasOwn(USAGE, action);

function planTasks(input, assigneeFor) {
	return input.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean).map((line, index) => {
		const fields = line.split(/[|｜]/u).map((field) => field.trim());
		const [title, executor, resultDefinition, checks] = fields;
		if (fields.length > 4 || !title || !executor || !resultDefinition || checks === '') {
			fail(ERRORS.INVALID_ARGUMENT, `第 ${index + 1} 行须提供标题、执行人和交付标准。用 ${USAGE.任务}。`);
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
	if (!match) fail(ERRORS.INVALID_ARGUMENT, `用 ${USAGE.分派}。`);
	const [, reference, executor] = match;
	const task = reference.startsWith('#')
		? Object.values(state.tasks).find(({ number }) => number === Number(reference.slice(1)))
		: state.tasks[reference];
	if (!task || task.tombstone) fail(ERRORS.NOT_FOUND, `同一项目中找不到任务 ${reference}。`);
	const assignee = assigneeFor(executor);
	const previous = state.members?.[task.assigneeId];
	return [{
		command: { type: 'task.assign', payload: { taskId: task.id, expectedRevision: task.revision, assigneeId: assignee.id } },
		assignee: memberLabel(assignee),
		previous: previous ? memberLabel(previous) : task.assigneeId ?? '未分派',
		title: task.title,
	}];
}

export function createSessionTasks({ runtimes, isAvailable, actor }) {
	return async function prepareTasks({ action, argument, workspacePath }) {
		const input = argument.trim();
		const explicit = /^(prj_\S+)(?:\s+|$)/u.exec(input);
		const body = input.slice(explicit?.[0].length ?? 0);
		if (body === '') fail(ERRORS.INVALID_ARGUMENT, `用 ${USAGE[action]}。`);
		const usage = USAGE[action].replace('[项目ID]', '项目ID');
		const selection = await selectSessionProject({ runtimes, isAvailable, workspacePath, projectId: explicit?.[1], usage });
		if (selection.text) return selection;
		const { runtime, project } = selection;
		const projectId = project.id;
		const creating = action === '任务';
		const readPlan = () => {
			const current = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
			if (!current) fail(ERRORS.NOT_FOUND, '项目或工作目录已变化。');
			const state = runtime.service.state;
			const members = activeSessionMembers(state);
			const assigneeFor = (value) => state.members[resolveName(members, value, '执行人')];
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
				if (error instanceof DomainError) fail(ERRORS.REVISION, `${error.message} 请重新生成任务草稿。`);
				throw error;
			}
			if (JSON.stringify(current) !== signature) fail(ERRORS.REVISION, '项目、执行人或任务已变化，请重新生成任务草稿。');
		};
		const draft = { actor, projectId, verifyDraft, commands: plan.entries.map(({ command }) => command) };
		const preview = await runtime.service.dispatchTaskDraft(draft, { preview: true });
		const lines = preview.flatMap(({ task }, index) => {
			const { assignee, command, previous } = plan.entries[index];
			if (!creating) return [`任务　#${task.number} ${task.title}`, `当前执行人　${previous}`, `新执行人　${assignee}`];
			if (task.qaChecklist.length !== command.payload.qaChecklist.length) {
				fail(ERRORS.INVALID_ARGUMENT, `每张任务最多填写 ${task.qaChecklist.length} 项独立验收。`);
			}
			return [
				`- ${task.title} → ${assignee}`,
				`  交付标准　${task.resultDefinition}`,
				...(task.qaRequired ? [`  独立验收　${task.qaChecklist.join('；')}`] : []),
			];
		});
		return {
			projectId, action, cancelMessage: '已取消任务草稿。', details: { tasks: preview.length },
			lines: [
				`${creating ? '建卡草稿' : '分派草稿'}　${plan.projectName}（${projectId}）`,
				...(creating && plan.owner ? [`任务负责人　${plan.owner}`] : []),
				...lines,
				'确认后写入看板，按项目现有规则派发。',
			],
			async apply(correlationId) {
				const results = await runtime.service.dispatchTaskDraft({ ...draft, correlationId });
				return [
					creating ? `已建卡并分派 ${results.length} 张任务。` : '已分派原任务。',
					...results.map(({ task }, index) => `- #${task.number} ${task.title} → ${plan.entries[index].assignee}`),
				].join('\n');
			},
		};
	};
}
