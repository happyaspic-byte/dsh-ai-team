import { realpathSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { ERRORS, fail } from '../domain/errors.js';

export function workspaceProject(runtime, workspacePath) {
	const project = runtime.service.state.projects?.[runtime.id];
	if (!project || project.status === 'archived' || typeof project.workspacePath !== 'string' || !isAbsolute(project.workspacePath)) return null;
	try {
		return realpathSync(project.workspacePath) === workspacePath ? project : null;
	} catch {
		return null;
	}
}

export async function selectSessionProject({ runtimes, isAvailable, workspacePath, projectId, usage }) {
	const options = [];
	for (const runtime of await runtimes()) {
		const project = isAvailable(runtime) ? workspaceProject(runtime, workspacePath) : null;
		if (project !== null) options.push({ runtime, project });
	}
	if (projectId === undefined && options.length > 1) {
		return { text: [`同一工作区有多个项目，请使用 ${usage}。`, ...options.map(({ project }) => `- ${project.id} · ${project.name}`)].join('\n') };
	}
	const selection = projectId === undefined ? options[0] : options.find(({ project }) => project.id === projectId);
	if (!selection) fail(ERRORS.NOT_FOUND, '当前会话的工作区找不到该项目。使用 /ai-team 编制 查看同一工作区的项目。');
	return selection;
}

export const memberLabel = (member) => `${member.name}（${member.id}）`;

export function activeSessionMembers(state) {
	return Object.values(state.members ?? {}).filter(({ kind, status }) => kind === 'agent' && status !== 'retired');
}

export function resolveName(entries, value, label, aliases = (entry) => [entry.name]) {
	const name = value.trim();
	const direct = entries.find(({ id }) => id === name);
	if (direct) return direct.id;
	const matches = entries.filter((entry) => aliases(entry).includes(name));
	if (matches.length === 1) return matches[0].id;
	if (matches.length === 0) fail(ERRORS.NOT_FOUND, `找不到${label}「${name}」，请核对名字或编号。`);
	fail(ERRORS.CONFLICT, `${label}「${name}」有多个候选，请使用编号。\n${matches.map(memberLabel).join('\n')}`);
}
