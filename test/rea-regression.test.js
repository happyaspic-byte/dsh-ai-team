import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadCatalog, resolveTeam } from '../lib/domain/catalog.js';
import { createTeamTool } from '../lib/host/member-tools.js';
import { ProjectRuntime } from '../lib/host/project-runtime.js';
import { planFirstTask } from '../lib/host/session-tasks.js';
import { planWakes } from '../lib/host/waker.js';
import { loadSkillContext } from '../lib/runtime/skill-loader.js';

const teamId = 'rea-regression';

test('REA 품질개선팀 loads the four Korean roles and their own operating instructions', async () => {
	const catalog = loadCatalog();
	const preset = resolveTeam(catalog, teamId);
	assert.equal(preset.id, teamId);
	const { members, lead } = preset.team;
	assert.equal(lead, 'mem_lead');
	assert.deepEqual(members.map(({ id, name, duty }) => [id, name, duty]), [
		['mem_lead', '한서진', 'lead'], ['mem_maker', '윤지우', 'executor'],
		['mem_coder', '김도윤', 'executor'], ['mem_check', '이수민', 'qa'],
	]);
	for (const member of members) {
		const talent = catalog.talents.get(member.talent.id);
		const instructions = await loadSkillContext(member, [talent.dir], {
			vars: { GOAL: 'CSV 출력 수정' }, ownerId: lead, preset,
		});
		// Drop the host's wrapper; both the role procedure and inherited talent checklists should be Korean.
		const body = instructions.trim().split('\n').slice(1).join('\n');
		assert.match(body, /[가-힣]/u);
		assert.doesNotMatch(body, /\p{Script=Han}/u);
		if (member.id === lead) assert.match(body, /blockedBy/);
	}
	const first = planFirstTask(preset, 'CSV 출력 수정');
	assert.equal(first.assigneeId, 'mem_maker');
	assert.equal(first.qaRequired, true);
	assert.match(first.resultDefinition, /REA/);
});

test('a project request reaches the lead; QA acceptance releases the source fix and the final report', async (t) => {
	const dir = mkdtempSync(join(tmpdir(), 'rea-regression-'));
	const runtime = await ProjectRuntime.open({ rootDir: dir, workspacePath: dir, teamPreset: resolveTeam(loadCatalog(), teamId) });
	t.after(() => { runtime.close(); rmSync(dir, { recursive: true, force: true }); });
	const { service, id: projectId } = runtime;
	const lead = service.state.projects[projectId].ownerMemberId;
	assert.equal(lead, 'mem_lead');
	assert.equal(service.state.projects[projectId].pmoAuto, true);
	const human = { kind: 'human', memberId: service.humanId() };
	const posted = await service.dispatch({ type: 'stream.post', projectId, actor: human, payload: { body: '빈 CSV 파일도 헤더를 출력하게 고쳐 주세요.' } });
	const events = (type, payload) => planWakes(service.state, { event: { type, payload } }, {});
	assert.deepEqual(events('stream/posted', posted.entry).map(({ memberId, reason }) => [memberId, reason]), [[lead, 'human_message']]);

	await service.dispatch({ type: 'member.bind', projectId, actor: human, payload: { memberId: lead, sessionId: 'lead-session' } });
	const board = createTeamTool({ getState: () => service.state, dispatch: (command) => service.dispatch(command) });
	async function assign(title, assigneeId, criterion, extra = {}) {
		const result = await board.execute({
			action: 'create', title, ownerId: assigneeId, assigneeId, resultDefinition: criterion,
			qaRequired: true, qaChecklist: [criterion], ...extra,
		}, { agent: { id: 'lead-session' } });
		assert.equal(result.ok, true, JSON.stringify(result));
		return result.task.id;
	}
	const analysis = await assign('CSV 동작 분석', 'mem_maker', '빈 파일의 기존 출력을 기록');
	const fix = await assign('CSV 헤더 수정', 'mem_coder', '빈 파일과 정상 파일의 출력을 검증', {
		blockedBy: [analysis], writeScopes: ['src/csv.js', 'test/csv.test.js'],
	});
	function act(type, taskId, memberId, extra = {}) {
		const expectedRevision = service.state.tasks[taskId].revision;
		return service.dispatch({ type, projectId, actor: { kind: 'agent', memberId }, payload: { taskId, expectedRevision, ...extra } });
	}
	await assert.rejects(() => act('task.claim', fix, 'mem_coder'), { code: 'E_TASK_BLOCKED' });
	for (const taskId of [analysis, fix]) {
		const { assigneeId, qaChecklist } = service.state.tasks[taskId];
		await act('task.claim', taskId, assigneeId);
		await act('task.submit', taskId, assigneeId, { summary: 'CSV 사례 확인', evidence: [{ kind: 'text', value: qaChecklist[0] }] });
		const reviewers = events('task/submitted', { taskId }).filter(({ reason }) => reason === 'review_requested');
		assert.deepEqual(reviewers.map(({ memberId }) => memberId), ['mem_check']);
		if (taskId === analysis) {
			await assert.rejects(() => act('task.claim', fix, 'mem_coder'), { code: 'E_TASK_BLOCKED' });
		} else {
			await act('task.request_changes', fix, 'mem_check', { note: '정상 파일의 실행 결과도 첨부해 주세요.' });
			const rework = events('task/changes-requested', { taskId: fix }).find(({ reason }) => reason === 'changes_requested');
			assert.equal(rework.memberId, 'mem_coder');
			await act('task.submit', fix, 'mem_coder', { summary: '정상 파일 확인', evidence: [{ kind: 'text', value: '정상 파일 출력 일치' }] });
		}
		await act('task.accept', taskId, 'mem_check', { note: '독립 검수 완료', checks: qaChecklist.map((item) => ({ item, passed: true })) });
	}
	const report = events('task/accepted', { taskId: fix }).find(({ reason }) => reason === 'wave_done');
	assert.equal(report.memberId, lead);
});
