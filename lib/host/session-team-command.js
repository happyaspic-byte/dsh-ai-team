import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DomainError, ERRORS, fail } from '../domain/errors.js';
import { ids } from '../domain/ids.js';
import { requireWorkspaceDirectory } from './workspace-path.js';

const HELP = '用 /ai-team 建队 目标 生成草稿。可在目标前加 --team 预设ID。按草稿中的命令确认或取消。';

function sessionWorkspace(session) {
	const path = session?.header?.cwd;
	if (typeof session?.id !== 'string' || typeof path !== 'string' || !isAbsolute(path)) {
		fail(ERRORS.INVALID_ARGUMENT, '请先在项目所在工作区打开一个会话，再运行建队命令。');
	}
	return realpathSync(requireWorkspaceDirectory(path));
}

const presetSignature = (preset) => JSON.stringify([preset.id, preset.source, preset.dir, preset.team]);

/** 只注册用户显式调用的会话命令。草稿跟随当前 Session 实例，试跑和派发仍由项目自行启动。 */
export function sessionTeamCommand({ prepare, create, diag }) {
	const drafts = new WeakMap();
	return {
		name: 'ai-team',
		description: '在会话里预览、确认或取消文渊阁建队草稿',
		input: { hint: '建队 [--team 预设ID] 目标 / 确认 草稿ID / 取消 草稿ID' },
		async handler({ agent, rawInput, signal }) {
			const session = agent?.session;
			const [, action, argument = ''] = /^(\S+)(?:\s+([\s\S]*))?$/.exec(rawInput.trim()) ?? [];
			if (signal?.aborted) return { kind: 'error', text: '这次命令已取消。' };
			try {
				if (action === undefined || action === '帮助') return { kind: 'success', text: HELP };
				if (action !== '建队' && action !== '确认' && action !== '取消') return { kind: 'error', text: HELP };
				const workspacePath = sessionWorkspace(session);
				const existing = drafts.get(session);
				if (action === '建队') {
					if (existing?.pending) return { kind: 'error', text: '上一份草稿正在创建项目，请等它完成。' };
					const selected = /^--team\s+(\S+)\s+([\s\S]+)$/.exec(argument);
					const goal = (selected?.[2] ?? argument).trim();
					if (goal === '' || (!selected && argument.startsWith('--team'))) return { kind: 'error', text: HELP };
					const input = { name: goal.split(/\r?\n/, 1)[0], goal, workspacePath, team: selected?.[1] ?? '' };
					const proposed = prepare(input);
					const id = ids.project();
					drafts.set(session, { id, input, signature: presetSignature(proposed.teamPreset), pending: null, result: null });
					diag.append({ ev: 'session.team.previewed', projectId: id, preset: proposed.teamPreset.id, members: proposed.teamPreset.team.members.length });
					return { kind: 'success', text: [
						`建队草稿　${input.name}`,
						`目标　${goal}`,
						`工作目录　${workspacePath}`,
						`预设　${proposed.teamPreset.team.name}（${proposed.teamPreset.id}）`,
						...proposed.teamPreset.team.members.map((member) => `- ${member.name} · ${member.role}`),
						'确认后创建项目，PMO 自动为关闭状态。',
						`确认用 /ai-team 确认 ${id}`,
						`取消用 /ai-team 取消 ${id}`,
					].join('\n') };
				}
				if (!existing || argument.trim() !== existing.id || workspacePath !== existing.input.workspacePath) {
					return { kind: 'error', text: '当前会话和工作区没有这份草稿。请在这里重新生成。' };
				}
				if (action === '取消') {
					if (existing.pending || existing.result) return { kind: 'error', text: '这份草稿已经确认。' };
					drafts.delete(session);
					diag.append({ ev: 'session.team.cancelled', projectId: existing.id });
					return { kind: 'success', text: '已取消建队草稿。' };
				}
				if (existing.result) return existing.result;
				if (existing.pending) return await existing.pending;
				const approved = prepare(existing.input);
				if (presetSignature(approved.teamPreset) !== existing.signature) {
					drafts.delete(session);
					return { kind: 'error', text: '团队预设已更新，请重新生成草稿后再确认。' };
				}
				existing.pending = create(existing.id, approved).then((project) => {
					const result = { kind: 'success', text: `已创建「${project.name}」（${project.id}）。可在文渊阁查看团队，准备好后开启 PMO 自动。` };
					existing.result = result;
					diag.append({ ev: 'session.team.confirmed', projectId: project.id });
					return result;
				}).finally(() => { existing.pending = null; });
				return await existing.pending;
			} catch (error) {
				diag.append({ ev: 'session.team.fail', code: error?.code ?? 'E_RUNTIME', message: error?.message ?? String(error) });
				return { kind: 'error', text: error instanceof DomainError ? error.message : '文渊阁暂未能完成建队。可在相同会话中重试。' };
			}
		},
	};
}
