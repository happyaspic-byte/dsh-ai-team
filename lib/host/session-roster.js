import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { listTalents } from '../domain/catalog.js';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { unfinishedTasksFor } from '../domain/member-profile.js';

const USAGE = {
	编制: '/ai-team 编制 [项目ID]',
	人才: '/ai-team 人才 [关键词]',
	增员: '/ai-team 增员 项目ID 人才ID',
	改岗位: '/ai-team 改岗位 项目ID 成员ID 新岗位',
	离队: '/ai-team 离队 项目ID 成员ID [接手人ID]',
};

export const rosterHelp = Object.values(USAGE).join('\n');
export const isRosterAction = (action) => Object.hasOwn(USAGE, action);

function workspaceProject(runtime, workspacePath) {
	const project = runtime.service.state.projects?.[runtime.id];
	if (!project || project.status === 'archived' || typeof project.workspacePath !== 'string' || !isAbsolute(project.workspacePath)) return null;
	try {
		return realpathSync(project.workspacePath) === workspacePath ? project : null;
	} catch {
		return null;
	}
}

const memberLabel = (member) => `${member.name}（${member.id}）`;

function describeRoster(runtime, project) {
	const state = runtime.service.state;
	const members = Object.values(state.members ?? {}).filter((member) => member.kind === 'agent');
	return [
		`「${project.name}」的编制（${project.id}）`,
		...members.map((member) => {
			const unfinished = unfinishedTasksFor(state, member.id).length;
			const role = member.role ? ` · ${member.role}` : '';
			const departed = member.status === 'retired' ? ' · 已离队' : '';
			return `- ${memberLabel(member)}${role}${departed} · ${unfinished} 张未收口任务`;
		}),
		'使用 /ai-team 人才查看可选人才。',
	].join('\n');
}

function planChange(runtime, action, target, value, catalog) {
	const reason = '会话编制草稿确认';
	if (action === '增员') {
		const talent = catalog().talents.get(target);
		if (!talent) fail(ERRORS.NOT_FOUND, '人才库中找不到该人才。使用 /ai-team 人才 查看可选人才。');
		return {
			type: 'member.add',
			payload: {
				name: talent.name, role: talent.role, duty: talent.duty,
				personality: talent.personality, skills: talent.skills, avatar: talent.avatar,
				talent: talent.id, talentVersion: talent.version,
			},
			lines: [`增员　${talent.name} · ${talent.role}（${talent.id}）`],
		};
	}
	if (action === '改岗位') {
		const member = runtime.service.state.members?.[target];
		if (member?.kind !== 'agent' || member.status === 'retired') fail(ERRORS.NOT_FOUND, '同一项目中找不到这位在队成员。');
		if (member.role === value) fail(ERRORS.INVALID_ARGUMENT, '该成员已经是这个岗位。');
		return {
			type: 'member.profile.update', payload: { memberId: target, role: value, reason },
			lines: [`岗位　${memberLabel(member)} 从「${member.role || '未设置'}」改为「${value}」`],
		};
	}
	const payload = { memberId: target, ...(value ? { successorId: value } : {}), reason };
	const { member, successor, unfinished } = runtime.service.describeMemberDeparture(runtime.id, payload, { reviewed: true });
	return {
		type: 'member.leave', payload,
		lines: [
			`离队　${memberLabel(member)}进入人才池`,
			...(successor === null ? [] : [`接手人　${memberLabel(successor)}`]),
			...(unfinished.length === 0 ? ['该成员没有未收口任务。'] : unfinished.map((task) => `- #${task.number} ${task.title}（${task.status}）`)),
		],
		taskRevisions: unfinished.map(({ id, revision }) => [id, revision]),
	};
}

export function createSessionRoster({ runtimes, isAvailable, catalog, actor, disposeMemberActivation }) {
	return async function prepareRoster({ action, argument, workspacePath }) {
		if (action === '人才') {
			const query = argument.trim().toLowerCase();
			const talents = listTalents(catalog()).filter((talent) => [talent.id, talent.name, talent.role].some((value) => value.toLowerCase().includes(query)));
			return { text: talents.length === 0 ? '没有匹配的人才。' : talents.map((talent) => `- ${talent.id} · ${talent.name} · ${talent.role}`).join('\n') };
		}
		const [, projectId, target, value = ''] = /^(\S+)(?:\s+(\S+))?(?:\s+([\s\S]+))?$/.exec(argument.trim()) ?? [];
		const wrongTarget = action === '编制' ? target !== undefined : target === undefined;
		if (wrongTarget || (action === '增员' && value !== '') || (action === '改岗位' && value === '')
			|| (action === '离队' && /\s/.test(value))) {
			fail(ERRORS.INVALID_ARGUMENT, `用 ${USAGE[action]}。`);
		}
		const options = [];
		for (const runtime of await runtimes()) {
			const project = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
			if (project !== null) options.push({ runtime, project });
		}
		if (projectId === undefined && options.length > 1) {
			return { text: ['同一工作区有多个项目，请使用 /ai-team 编制 项目ID。', ...options.map(({ project }) => `- ${project.id} · ${project.name}`)].join('\n') };
		}
		const selection = projectId === undefined ? options[0] : options.find(({ project }) => project.id === projectId);
		if (!selection) fail(ERRORS.NOT_FOUND, '当前会话的工作区找不到该项目。使用 /ai-team 编制 查看同一工作区的项目。');
		const { runtime, project } = selection;
		if (action === '编制') return { text: describeRoster(runtime, project) };

		const change = planChange(runtime, action, target, value, catalog);
		const command = { type: change.type, payload: change.payload, actor, projectId };
		runtime.service.checkBlueprintCommand(command, change.payload);
		const approved = JSON.stringify(change);
		return {
			projectId, action,
			lines: [`编制草稿　${project.name}（${projectId}）`, ...change.lines],
			async apply(draftId) {
				const result = await runtime.service.dispatch({
					...command, correlationId: draftId,
					verifyDraft() {
						const currentProject = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
						if (!currentProject || currentProject.name !== project.name) {
							fail(ERRORS.REVISION, '项目或工作目录已变化，请重新生成草稿。');
						}
						let current;
						try {
							current = planChange(runtime, action, target, value, catalog);
						} catch (error) {
							if (error instanceof DomainError) fail(ERRORS.REVISION, `${error.message} 请核对编制后重新生成草稿。`);
							throw error;
						}
						if (JSON.stringify(current) !== approved) fail(ERRORS.REVISION, '成员、人才或任务已变化，请重新生成草稿。');
					},
				});
				if (action === '离队') {
					await disposeMemberActivation(runtime, target, command.type);
					return `已将${memberLabel(result.member)}移入人才池，交接了 ${result.transferredTasks?.length ?? 0} 张原任务。`;
				}
				return action === '增员' ? `已添加${memberLabel(result.member)}。` : `已将${memberLabel(result.member)}的岗位更新为「${result.member.role}」。`;
			},
		};
	};
}
