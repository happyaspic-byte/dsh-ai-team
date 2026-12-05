import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { ids, newId } from '../domain/ids.js';
import { memberLabel } from './session-project.js';
import { isRosterAction, rosterHelp } from './session-roster.js';
import { isTaskAction, planFirstTask, taskDraftLines, taskHelp } from './session-tasks.js';
import { requireWorkspaceDirectory } from './workspace-path.js';

// Normalize only the command token. Goals, names, IDs and stored actions keep their original values.
const KOREAN_ACTIONS = Object.freeze({
	도움말: '帮助', 팀생성: '建队', 시작: '开工', 멤버: '编制', 인재: '人才', 영입: '增员',
	역할: '改岗位', 탈퇴: '离队', 작업: '任务', 배정: '分派', 확인: '确认', 취소: '取消',
});

const HELP = `/ai-team 팀생성 목표 로 팀 초안을 만듭니다. /ai-team 시작 목표 는 첫 작업까지 제안합니다. --team 프리셋ID 로 팀을 선택하거나 --recommend 로 추천을 받을 수 있습니다. 인원은 목표 끝에 ‘, 6명’처럼 적으세요. 초안의 확인 또는 취소 명령으로 마무리하세요.\n${rosterHelp}\n${taskHelp}`;

function sessionWorkspace(session) {
	const path = session?.header?.cwd;
	if (typeof session?.id !== 'string' || typeof path !== 'string' || !isAbsolute(path)) {
		fail(ERRORS.INVALID_ARGUMENT, '프로젝트 디렉터리에서 세션을 연 뒤 문연각 명령을 실행하세요.');
	}
	return realpathSync(requireWorkspaceDirectory(path));
}

const draftSignature = ({ teamPreset, supplements, firstTask }) => JSON.stringify([
	teamPreset.id, teamPreset.source, teamPreset.dir, teamPreset.team, supplements, firstTask,
]);

function parseRosterSize(goal) {
	const normalized = goal.normalize('NFKC');
	const korean = /(?:^|[,;\n])\s*([+-]?\d+(?:\.\d+)?)\s*명\s*[.!]?$/u.exec(normalized);
	const suffix = korean ?? /(?:^|[,;。\r\n])\s*配\s*([+-]?\d+(?:\.\d+)?|[零〇一二两三四五六七八九十]+)\s*(?:[个名位]\s*)?(?:人|成员)\s*[。.!]?$/u.exec(normalized);
	if (!suffix) return { requestedMembers: null, taskGoal: goal };
	const count = suffix[1];
	const digits = '零一二三四五六七八九';
	const chinese = /^(?:([一二三四五六七八九]?)十)?([零一二三四五六七八九]?)$/u.exec(count.replaceAll('两', '二').replaceAll('〇', '零'));
	let size = Number(count);
	if (chinese) {
		const [, tens, ones] = chinese;
		const tensDigit = tens === '' ? 1 : digits.indexOf(tens ?? '零');
		size = 10 * tensDigit + digits.indexOf(ones || '零');
	}
	if (!Number.isSafeInteger(size) || size < 1) fail(ERRORS.INVALID_ARGUMENT, '인원은 양의 정수로 입력하세요. 예: , 6명');
	return { requestedMembers: size, taskGoal: normalized.slice(0, suffix.index).trim() };
}

function parseKickoffJson(raw, workspacePath) {
	let input;
	try {
		input = JSON.parse(raw);
	} catch {
		fail(ERRORS.INVALID_ARGUMENT, '--json 다음에 유효한 JSON 객체를 입력하세요.');
	}
	if (!input || typeof input !== 'object' || Array.isArray(input) ||
		Object.keys(input).some(key => !['goal', 'team', 'members', 'workingDir'].includes(key))) {
		fail(ERRORS.INVALID_ARGUMENT, '사용할 수 있는 시작 옵션은 goal, team, members, workingDir입니다.');
	}
	if (typeof input.goal !== 'string' || !input.goal.trim()) fail(ERRORS.INVALID_ARGUMENT, 'goal에는 비어 있지 않은 문자열을 입력하세요.');
	if ('team' in input && (typeof input.team !== 'string' || !input.team.trim())) fail(ERRORS.INVALID_ARGUMENT, 'team에는 프리셋 ID를 입력하세요.');
	if ('members' in input && (!Number.isSafeInteger(input.members) || input.members < 1)) fail(ERRORS.INVALID_ARGUMENT, 'members에는 양의 정수를 입력하세요.');
	if ('workingDir' in input && (typeof input.workingDir !== 'string' || !isAbsolute(input.workingDir) ||
		realpathSync(requireWorkspaceDirectory(input.workingDir)) !== workspacePath)) {
		fail(ERRORS.INVALID_ARGUMENT, 'workingDir은 현재 세션의 작업 디렉터리와 같아야 합니다.');
	}
	return input;
}

/** 只有当前用户会话能确认它的草稿。 */
export function sessionTeamCommand({ prepare, create, prepareRoster, prepareTasks, diag }) {
	const drafts = new WeakMap();
	const preview = (session, workspacePath, draft) => {
		if (drafts.get(session)?.pending) return { kind: 'error', text: '이전 초안을 적용하고 있습니다. 완료 후 다시 시도하세요.' };
		const id = draft.id ?? newId('draft');
		const projectId = draft.projectId ?? id;
		drafts.set(session, { ...draft, id, projectId, workspacePath, pending: null, result: null });
		diag.append({ ev: 'session.team.previewed', projectId, action: draft.action, ...draft.details });
		if (draft.jsonPreview) return { kind: 'success', text: JSON.stringify({ draftId: id, ...draft.jsonPreview }) };
		return { kind: 'success', text: [...draft.lines, `확인: /ai-team 확인 ${id}`, `취소: /ai-team 취소 ${id}`].join('\n') };
	};
	return {
		name: 'ai-team',
		description: '문연각에서 팀 구성, 멤버 관리와 작업 배정',
		input: { hint: '팀생성 / 시작 / 멤버 / 인재 / 영입 / 역할 / 탈퇴 / 작업 / 배정 / 확인 / 취소' },
		async handler({ agent, rawInput, signal }) {
			const session = agent?.session;
			const [, token, argument = ''] = /^(\S+)(?:\s+([\s\S]*))?$/.exec(rawInput.trim()) ?? [];
			const action = Object.hasOwn(KOREAN_ACTIONS, token) ? KOREAN_ACTIONS[token] : token;
			if (signal?.aborted) return { kind: 'error', text: '명령을 취소했습니다.' };
			try {
				if (action === undefined || action === '帮助') return { kind: 'success', text: HELP };
				const prepareAction = isRosterAction(action) ? prepareRoster : isTaskAction(action) ? prepareTasks : null;
				const kickoff = action === '开工';
				if (!kickoff && action !== '建队' && action !== '确认' && action !== '取消' && !prepareAction) return { kind: 'error', text: HELP };
				const workspacePath = sessionWorkspace(session);
				const existing = drafts.get(session);
				if (prepareAction) {
					const draft = await prepareAction({ action, argument, workspacePath });
					if (signal?.aborted) return { kind: 'error', text: '명령을 취소했습니다.' };
					return draft.apply ? preview(session, workspacePath, draft) : { kind: 'success', text: draft.text };
				}
				if (action === '建队' || kickoff) {
					const structured = kickoff && /^--json(?:\s|$)/.test(argument) ? parseKickoffJson(argument.slice(6), workspacePath) : null;
					const selected = /^--team\s+(\S+)\s+([\s\S]+)$/.exec(argument);
					const recommendFlag = /^--recommend(?:\s|$)/.test(argument);
					const goal = structured?.goal ?? (recommendFlag ? argument.slice('--recommend'.length) : selected?.[2] ?? argument).trim();
					if (goal === '' || (!selected && argument.startsWith('--team'))) return { kind: 'error', text: HELP };
					const { requestedMembers, taskGoal } = structured ? { requestedMembers: structured.members ?? null, taskGoal: goal } : parseRosterSize(goal);
					const team = structured?.team ?? selected?.[1] ?? '';
					const recommend = recommendFlag || (kickoff && !team);
					const input = { name: goal.trim().split(/\r?\n/, 1)[0], goal, workspacePath, team, recommend, requestedMembers, action };
					const prepareDraft = () => {
						const project = prepare(input);
						const count = project.teamPreset.team.members.length;
						if (requestedMembers !== null && count !== requestedMembers) {
							const { id, team } = project.teamPreset;
							const suggestions = project.suggestions.map(({ role, name, terms }) => `- ${name} · ${role}（${terms.join('、')}）`);
							const hint = suggestions.length > 0 ? `\n추가할 수 있는 후보입니다. 필요한 역할을 목표에 명시하세요.\n${suggestions.join('\n')}` : '';
							fail(ERRORS.INVALID_ARGUMENT, `요청 인원은 ${requestedMembers}명이며 ${team.name}(${id})은 ${count}명입니다. --team으로 인원에 맞는 프리셋을 선택하거나 프리셋을 수정한 뒤 다시 시도하세요.${hint}`);
						}
						return kickoff ? { ...project, firstTask: planFirstTask(project.teamPreset, taskGoal) } : project;
					};
					const proposed = prepareDraft();
					const members = proposed.teamPreset.team.members;
					const id = ids.project();
					const signature = draftSignature(proposed);
					const supplementEvidence = new Map(proposed.supplements.map(({ member, terms }) => [member.id, terms]));
					const firstTask = proposed.firstTask;
					const taskLines = firstTask ? taskDraftLines(firstTask, memberLabel(members.find(({ id }) => id === firstTask.assigneeId))) : [];
					return preview(session, workspacePath, {
						id, action, cancelMessage: kickoff ? '시작 초안을 취소했습니다.' : '팀 생성 초안을 취소했습니다.',
						jsonPreview: structured && { goal, workingDir: workspacePath, team: proposed.teamPreset.id, members: members.map(({ id, name, role }) => ({ id, name, role })), firstTask },
						details: { preset: proposed.teamPreset.id, members: members.length, requestedMembers, ...(firstTask ? { firstAssigneeId: firstTask.assigneeId } : {}) },
						lines: [
							`팀 ${kickoff ? '시작' : '생성'} 초안 · ${input.name}`,
							`목표 · ${goal}`,
							`작업 디렉터리 · ${workspacePath}`,
							`프리셋 · ${proposed.teamPreset.team.name}（${proposed.teamPreset.id}）`,
							...(proposed.matchedTerms ? [`추천 근거 · ${proposed.matchedTerms.join('、')}`] : []),
							`구성 · ${members.length}명${requestedMembers !== null ? ` (요청 ${requestedMembers}명)` : ''}`,
							...members.map((member) => {
								const terms = supplementEvidence.get(member.id);
								return `- ${member.name} · ${member.role}${terms ? ` (추가 근거: ${terms.join(', ')})` : ''}`;
							}),
							...taskLines,
							firstTask ? '확인하면 프로젝트를 만들고 첫 작업을 배정합니다. PMO 자동 운영은 꺼진 상태로 시작합니다.' : '확인하면 프로젝트를 만듭니다. PMO 자동 운영은 꺼진 상태로 시작합니다.',
						],
						async apply() {
							let approved;
							try {
								approved = prepareDraft();
							} catch (error) {
								if (error instanceof DomainError) fail(ERRORS.REVISION, '팀 프리셋이나 추천 근거가 바뀌었습니다. 새 초안을 만든 뒤 확인하세요.');
								throw error;
							}
							if (draftSignature(approved) !== signature) {
								fail(ERRORS.REVISION, '팀 프리셋이나 추천 근거가 바뀌었습니다. 새 초안을 만든 뒤 확인하세요.');
							}
							const { project, task } = await create(id, approved);
							if (structured) return JSON.stringify({ projectId: project.id, taskId: task.id });
							if (task) return `‘${project.name}’(${project.id}) 프로젝트를 만들고 첫 작업 #${task.number} ${task.title}을 배정했습니다. 문연각에서 진행 상황을 확인하세요.`;
							return `‘${project.name}’(${project.id}) 프로젝트를 만들었습니다. 문연각에서 팀을 확인한 뒤 PMO 자동 운영을 켤 수 있습니다.`;
						},
					});
				}
				if (!existing || argument.trim() !== existing.id || workspacePath !== existing.workspacePath) {
					return { kind: 'error', text: '현재 세션과 작업 디렉터리에 해당 초안이 없습니다. 이 세션에서 새로 만드세요.' };
				}
				if (action === '取消') {
					if (existing.pending || existing.result) return { kind: 'error', text: '이미 확인한 초안입니다.' };
					drafts.delete(session);
					diag.append({ ev: 'session.team.cancelled', projectId: existing.projectId, action: existing.action });
					return { kind: 'success', text: existing.cancelMessage ?? (existing.action === '建队' ? '팀 생성 초안을 취소했습니다.' : '팀 구성 변경 초안을 취소했습니다.') };
				}
				if (existing.result) return existing.result;
				if (existing.pending) return await existing.pending;
				existing.pending = existing.apply(existing.id).then((text) => {
					const result = { kind: 'success', text };
					existing.result = result;
					diag.append({ ev: 'session.team.confirmed', projectId: existing.projectId, action: existing.action });
					return result;
				}).catch((error) => {
					if (error instanceof DomainError && error.code === ERRORS.REVISION) drafts.delete(session);
					throw error;
				}).finally(() => { existing.pending = null; });
				return await existing.pending;
			} catch (error) {
				diag.append({ ev: 'session.team.fail', code: error?.code ?? 'E_RUNTIME', message: error?.message ?? String(error) });
				return { kind: 'error', text: error instanceof DomainError ? error.message : '문연각에서 작업을 완료할 수 없습니다. 같은 세션에서 다시 시도하세요.' };
			}
		},
	};
}
