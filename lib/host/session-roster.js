import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { listTalents } from '../domain/catalog.js';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { unfinishedTasksFor } from '../domain/member-profile.js';

const USAGE = {
	编制: '/ai-team 编制 [项目ID]',
	调整: '/ai-team 调整 [项目ID] 一句话',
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

function resolveName(entries, value, label, aliases = (entry) => [entry.name]) {
	const name = value.trim();
	const direct = entries.find(({ id }) => id === name);
	if (direct) return direct.id;
	const matches = entries.filter((entry) => aliases(entry).includes(name));
	if (matches.length === 1) return matches[0].id;
	if (matches.length === 0) fail(ERRORS.NOT_FOUND, `找不到${label}「${name}」，请核对名字或编号。`);
	fail(ERRORS.CONFLICT, `${label}「${name}」有多个候选，请使用编号。\n${matches.map(memberLabel).join('\n')}`);
}

function readRosterSentence(sentence, runtime, catalog) {
	const statement = sentence.trim().replace(/[。！!.]$/u, '');
	const hint = '一句话只能准备一项调整。示例：给团队加一位文案；把校书的岗位改为文档协调；让墨痕把任务交给校书后离队。';
	if (/[。；;\r\n]|(?:并|同时|然后)\s*(?:给|把|让|再|加|离队|改)/u.test(statement)) fail(ERRORS.INVALID_ARGUMENT, hint);
	const hire = /^给团队加(?:一位|一名)\s*(.+)$/u.exec(statement);
	if (hire) {
		const target = resolveName(listTalents(catalog()), hire[1], '人才', ({ name, role }) => [name, role]);
		return { action: '增员', target, value: '' };
	}
	const members = Object.values(runtime.service.state.members ?? {}).filter(({ kind, status }) => kind === 'agent' && status !== 'retired');
	const findMember = (name) => resolveName(members, name, '成员');
	const edit = /^把(.+?)的岗位改为\s*(.+)$/u.exec(statement);
	if (edit) return { action: '改岗位', target: findMember(edit[1]), value: edit[2].trim() };
	const handoff = /^让(.+?)把任务交给(.+?)后离队$/u.exec(statement);
	if (handoff) return { action: '离队', target: findMember(handoff[1]), value: findMember(handoff[2]) };
	const leave = /^让(.+?)离队$/u.exec(statement);
	if (leave) return { action: '离队', target: findMember(leave[1]), value: '' };
	fail(ERRORS.INVALID_ARGUMENT, hint);
}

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
	return async function prepareRoster({ action: requested, argument, workspacePath }) {
		if (requested === '人才') {
			const query = argument.trim().toLowerCase();
			const talents = listTalents(catalog()).filter((talent) => [talent.id, talent.name, talent.role].some((value) => value.toLowerCase().includes(query)));
			return { text: talents.length === 0 ? '没有匹配的人才。' : talents.map((talent) => `- ${talent.id} · ${talent.name} · ${talent.role}`).join('\n') };
		}
		const input = argument.trim();
		const [, first, supplied, rest = ''] = /^(\S+)(?:\s+(\S+))?(?:\s+([\s\S]+))?$/.exec(input) ?? [];
		const requestedSentence = requested === '调整';
		const requestedProject = requestedSentence && !first?.startsWith('prj_') ? undefined : first;
		if (!requestedSentence) {
			const wrongTarget = requested === '编制' ? supplied !== undefined : supplied === undefined;
			if (wrongTarget || (requested === '增员' && rest !== '') || (requested === '改岗位' && rest === '')
				|| (requested === '离队' && /\s/.test(rest))) fail(ERRORS.INVALID_ARGUMENT, `用 ${USAGE[requested]}。`);
		}
		const options = [];
		for (const runtime of await runtimes()) {
			const project = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
			if (project !== null) options.push({ runtime, project });
		}
		if (requestedProject === undefined && options.length > 1) {
			const usage = requestedSentence ? '/ai-team 调整 项目ID 一句话' : '/ai-team 编制 项目ID';
			return { text: [`同一工作区有多个项目，请使用 ${usage}。`, ...options.map(({ project }) => `- ${project.id} · ${project.name}`)].join('\n') };
		}
		const selection = requestedProject === undefined ? options[0] : options.find(({ project }) => project.id === requestedProject);
		if (!selection) fail(ERRORS.NOT_FOUND, '当前会话的工作区找不到该项目。使用 /ai-team 编制 查看同一工作区的项目。');
		const { runtime, project } = selection;
		if (requested === '编制') return { text: describeRoster(runtime, project) };
		const { action, target, value } = requestedSentence
			? readRosterSentence(requestedProject ? input.slice(first.length) : input, runtime, catalog)
			: { action: requested, target: supplied, value: rest };
		const projectId = project.id;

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
