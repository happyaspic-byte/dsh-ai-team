import { listTalents } from '../domain/catalog.js';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { unfinishedTasksFor } from '../domain/member-profile.js';
import { activeSessionMembers, memberLabel, resolveName, selectSessionProject, workspaceProject } from './session-project.js';

const USAGE = {
	编制: '/ai-team 멤버 [프로젝트ID]',
	调整: '/ai-team 调整 [프로젝트ID] 중국어 문장으로 여러 변경 요청',
	人才: '/ai-team 인재 [검색어]',
	增员: '/ai-team 영입 프로젝트ID 인재ID',
	改岗位: '/ai-team 역할 프로젝트ID 멤버ID 새역할',
	离队: '/ai-team 탈퇴 프로젝트ID 멤버ID [인계받을멤버ID]',
};

export const rosterHelp = Object.values(USAGE).join('\n');
export const isRosterAction = (action) => Object.hasOwn(USAGE, action);

const ROSTER_SENTENCE_HELP = '请明确每项调整。示例：给团队加一位文案，并把校书的岗位改为文档协调。';

function readRosterAction(statement, runtime, catalog) {
	if (/[。；;\r\n]|(?:并|同时|然后)\s*(?:给|把|让|再|加|离队|改)/u.test(statement)) fail(ERRORS.INVALID_ARGUMENT, ROSTER_SENTENCE_HELP);
	const hire = /^给团队加(?:一位|一名)\s*(.+)$/u.exec(statement);
	if (hire) {
		const target = resolveName(listTalents(catalog()), hire[1], '人才', ({ name, role }) => [name, role]);
		return { action: '增员', target, value: '' };
	}
	const members = activeSessionMembers(runtime.service.state);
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
		`‘${project.name}’ 멤버 (${project.id})`,
		...members.map((member) => {
			const unfinished = unfinishedTasksFor(state, member.id).length;
			const role = member.role ? ` · ${member.role}` : '';
			const departed = member.status === 'retired' ? ' · 팀에서 나감' : '';
			return `- ${memberLabel(member)}${role}${departed} · 미완료 작업 ${unfinished}개`;
		}),
		'/ai-team 인재 로 영입할 수 있는 인재를 확인하세요.',
	].join('\n');
}

function planChange(runtime, action, target, value, catalog) {
	const reason = '会话编制草稿确认';
	if (action === '增员') {
		const talent = catalog().talents.get(target);
		if (!talent) fail(ERRORS.NOT_FOUND, '인재 목록에 해당 인재가 없습니다. /ai-team 인재 로 목록을 확인하세요.');
		return {
			type: 'member.add',
			payload: {
				name: talent.name, role: talent.role, duty: talent.duty,
				personality: talent.personality, skills: talent.skills, avatar: talent.avatar,
				talent: talent.id, talentVersion: talent.version,
			},
			lines: [`영입 · ${talent.name} · ${talent.role}（${talent.id}）`],
		};
	}
	if (action === '改岗位') {
		const member = runtime.service.state.members?.[target];
		if (member?.kind !== 'agent' || member.status === 'retired') fail(ERRORS.NOT_FOUND, '이 프로젝트에서 활동 중인 멤버를 찾을 수 없습니다.');
		if (member.role === value) fail(ERRORS.INVALID_ARGUMENT, '이미 같은 역할을 맡고 있습니다.');
		return {
			type: 'member.profile.update', payload: { memberId: target, role: value, reason },
			lines: [`역할 · ${memberLabel(member)}: ${member.role || '미설정'} → ${value}`],
		};
	}
	const payload = { memberId: target, ...(value ? { successorId: value } : {}), reason };
	const { member, successor, unfinished } = runtime.service.describeMemberDeparture(runtime.id, payload, { reviewed: true });
	return {
		type: 'member.leave', payload,
		lines: [
			`팀에서 나감 · ${memberLabel(member)} → 인재 풀`,
			...(successor === null ? [] : [`인계받을 멤버 · ${memberLabel(successor)}`]),
			...(unfinished.length === 0 ? ['이 멤버에게 남은 작업이 없습니다.'] : unfinished.map((task) => `- #${task.number} ${task.title}（${task.status}）`)),
		],
		taskRevisions: unfinished.map(({ id, revision }) => [id, revision]),
	};
}

function checkRosterActions(actions) {
	const targets = new Set();
	const leaving = new Set(actions.filter(({ action }) => action === '离队').map(({ target }) => target));
	for (const { action, target, value } of actions) {
		if (action === '增员') continue;
		if (targets.has(target)) fail(ERRORS.CONFLICT, `멤버 ${target}에 변경 요청이 여러 개 있습니다. 유지할 요청을 하나 선택하세요.`);
		targets.add(target);
		if (action === '离队' && leaving.has(value)) fail(ERRORS.CONFLICT, '인계받을 멤버도 팀을 떠납니다. 팀에 남을 멤버를 지정하세요.');
	}
}

function planChanges(runtime, actions, catalog) {
	const plans = actions.map(({ action, target, value }) => planChange(runtime, action, target, value, catalog));
	const transferred = new Set();
	for (const { taskRevisions = [] } of plans) {
		for (const [id] of taskRevisions) {
			if (transferred.has(id)) fail(ERRORS.CONFLICT, '같은 작업에 여러 탈퇴 멤버가 연결되어 있습니다. 먼저 인계 순서를 정하세요.');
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
			return { text: talents.length === 0 ? '조건에 맞는 인재가 없습니다.' : talents.map((talent) => `- ${talent.id} · ${talent.name} · ${talent.role}`).join('\n') };
		}
		const input = argument.trim();
		const [, first, supplied, rest = ''] = /^(\S+)(?:\s+(\S+))?(?:\s+([\s\S]+))?$/.exec(input) ?? [];
		const requestedSentence = requested === '调整';
		const requestedProject = requestedSentence && !first?.startsWith('prj_') ? undefined : first;
		if (!requestedSentence) {
			const wrongTarget = requested === '编制' ? supplied !== undefined : supplied === undefined;
			if (wrongTarget || (requested === '增员' && rest !== '') || (requested === '改岗位' && rest === '')
				|| (requested === '离队' && /\s/.test(rest))) fail(ERRORS.INVALID_ARGUMENT, `사용법: ${USAGE[requested]}`);
		}
		const usage = requestedSentence ? '/ai-team 调整 项目ID 一句话' : '/ai-team 멤버 프로젝트ID';
		const selection = await selectSessionProject({ runtimes, isAvailable, workspacePath, projectId: requestedProject, usage });
		if (selection.text) return selection;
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
				fail(ERRORS.REVISION, '프로젝트 또는 작업 디렉터리가 변경되었습니다. 초안을 다시 만드세요.');
			}
			let current;
			try {
				current = planChanges(runtime, actions, catalog);
			} catch (error) {
				if (error instanceof DomainError) fail(ERRORS.REVISION, `${error.message} 팀 구성을 확인하고 초안을 다시 만드세요.`);
				throw error;
			}
			if (JSON.stringify(current) !== approved) fail(ERRORS.REVISION, '멤버, 인재 또는 작업이 변경되었습니다. 초안을 다시 만드세요.');
		};
		const grouped = changes.length > 1;
		return {
			projectId, action: grouped ? '调整' : actions[0].action, details: { changes: changes.length },
			lines: [`팀 구성 변경 초안 · ${project.name}（${projectId}）`, ...changes.flatMap(({ lines }) => lines)],
			async apply(draftId) {
				const committed = await runtime.service.dispatchRoster({
					commands, actor, projectId, correlationId: draftId, verifyDraft,
				});
				const lines = [];
				for (const [index, result] of committed.entries()) {
					const { action, target } = actions[index];
					if (action === '离队') {
						await disposeMemberActivation(runtime, target, commands[index].type);
						lines.push(`${memberLabel(result.member)}을 인재 풀로 옮기고 작업 ${result.transferredTasks?.length ?? 0}개를 인계했습니다.`);
					} else if (action === '增员') {
						lines.push(`멤버를 추가했습니다: ${memberLabel(result.member)}`);
					} else {
						lines.push(`${memberLabel(result.member)}의 역할을 ‘${result.member.role}’로 변경했습니다.`);
					}
				}
				return grouped ? [`팀 구성 변경 ${changes.length}건을 확인했습니다.`, ...lines].join('\n') : lines[0];
			},
		};
	};
}
