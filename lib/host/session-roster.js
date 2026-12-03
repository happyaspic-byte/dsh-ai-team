import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { listTalents } from '../domain/catalog.js';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { unfinishedTasksFor } from '../domain/member-profile.js';

const USAGE = {
	编制: '/ai-team 编制 [项目ID]',
	调整: '/ai-team 调整 [项目ID] 逐项说明编制调整',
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

const ROSTER_SENTENCE_HELP = '请明确每项调整。示例：给团队加一位文案，并把校书的岗位改为文档协调。';

function readRosterAction(statement, runtime, catalog) {
	if (/[。；;\r\n]|(?:并|同时|然后)\s*(?:给|把|让|再|加|离队|改)/u.test(statement)) fail(ERRORS.INVALID_ARGUMENT, ROSTER_SENTENCE_HELP);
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
	fail(ERRORS.INVALID_ARGUMENT, ROSTER_SENTENCE_HELP);
}

function readRosterSentence(sentence, runtime, catalog) {
	const statement = sentence.trim().replace(/[。！!.]$/u, '');
	const separator = /(?:[，,；;。\r\n]+\s*|[，,；;。]?\s*(?:并且|同时|然后|另外|并|再|和)(?:\s*再)?\s*)(?=给团队加|把|让)/u;
	return statement.split(separator).map((part) => readRosterAction(part.trim(), runtime, catalog));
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

function checkRosterActions(actions) {
	const targets = new Set();
	const leaving = new Set(actions.filter(({ action }) => action === '离队').map(({ target }) => target));
	for (const { action, target, value } of actions) {
		if (action === '增员') continue;
		if (targets.has(target)) fail(ERRORS.CONFLICT, `同一草稿中有多项调整涉及成员 ${target}，请明确保留哪一项。`);
		targets.add(target);
		if (action === '离队' && leaving.has(value)) fail(ERRORS.CONFLICT, '同一草稿中接手人也要离队，请指定会留队的成员。');
	}
}

function planChanges(runtime, actions, catalog) {
	const plans = actions.map(({ action, target, value }) => planChange(runtime, action, target, value, catalog));
	const transferred = new Set();
	for (const { taskRevisions = [] } of plans) {
		for (const [id] of taskRevisions) {
			if (transferred.has(id)) fail(ERRORS.CONFLICT, '同一张原任务涉及多个离队成员，请先明确交接顺序。');
			transferred.add(id);
		}
	}
	return plans;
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
		const actions = requestedSentence
			? readRosterSentence(requestedProject ? input.slice(first.length) : input, runtime, catalog)
			: [{ action: requested, target: supplied, value: rest }];
		const projectId = project.id;
		checkRosterActions(actions);
		const changes = planChanges(runtime, actions, catalog);
		const commands = changes.map(({ type, payload }) => ({ type, payload }));
		for (const { type, payload } of commands) runtime.service.checkBlueprintCommand({ type, actor, projectId }, payload);
		const approved = JSON.stringify(changes);
		const verifyDraft = () => {
			const currentProject = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
			if (!currentProject || currentProject.name !== project.name) {
				fail(ERRORS.REVISION, '项目或工作目录已变化，请重新生成草稿。');
			}
			let current;
			try {
				current = planChanges(runtime, actions, catalog);
			} catch (error) {
				if (error instanceof DomainError) fail(ERRORS.REVISION, `${error.message} 请核对编制后重新生成草稿。`);
				throw error;
			}
			if (JSON.stringify(current) !== approved) fail(ERRORS.REVISION, '成员、人才或任务已变化，请重新生成草稿。');
		};
		const grouped = changes.length > 1;
		return {
			projectId, action: grouped ? '调整' : actions[0].action, details: { changes: changes.length },
			lines: [`编制草稿　${project.name}（${projectId}）`, ...changes.flatMap(({ lines }) => lines)],
			async apply(draftId) {
				const committed = await runtime.service.dispatchRoster({
					commands, actor, projectId, correlationId: draftId, verifyDraft,
				});
				const lines = [];
				for (const [index, result] of committed.entries()) {
					const { action, target } = actions[index];
					if (action === '离队') {
						await disposeMemberActivation(runtime, target, commands[index].type);
						lines.push(`已将${memberLabel(result.member)}移入人才池，交接了 ${result.transferredTasks?.length ?? 0} 张原任务。`);
					} else if (action === '增员') {
						lines.push(`已添加${memberLabel(result.member)}。`);
					} else {
						lines.push(`已将${memberLabel(result.member)}的岗位更新为「${result.member.role}」。`);
					}
				}
				return grouped ? [`已确认 ${changes.length} 项编制调整。`, ...lines].join('\n') : lines[0];
			},
		};
	};
}
