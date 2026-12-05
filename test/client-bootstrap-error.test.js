import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const start = source.indexOf('async function bootstrapResponseError(');
const end = source.indexOf('function Workbench(', start);
assert.ok(start >= 0 && end > start);
const describe = runInNewContext(source.slice(start, end) + '\nbootstrapResponseError');
const t = (key) => key;

test('recognized bootstrap 503 codes offer specific next steps without raw server details', async () => {
	for (const [code, key] of [['BOOT_FAILED', 'bootFailure503'], ['E_TRUST_FENCE_UNAVAILABLE', 'bootConnection503']]) {
		const result = await describe({ status: 503, json: async () => ({ error: { code, details: 'not for display' } }) }, t);
		assert.equal(result.message, 'HTTP 503 for /ai-team/api/bootstrap (' + code + '). ' + key);
	}
});

test('Korean connection errors identify the desktop and web profiles', async () => {
	const start = source.indexOf('const ko = {');
	const end = source.indexOf('const STATUS = {', start);
	assert.ok(start >= 0 && end > start);
	const ko = runInNewContext(source.slice(start, end) + '\nko');
	const result = await describe({ status: 503, json: async () => ({ error: { code: 'E_TRUST_FENCE_UNAVAILABLE' } }) }, (key) => ko[key]);
	assert.match(result.message, /desktop\b.*\bweb\b/);
	assert.match(result.message, /프로필/);
	assert.equal(ko.panel, '문연각');
	assert.equal(ko.sessionProjectBoard.replace('{project}', '예시'), '예시 보드 열기');
	assert.match(source, /ctx\.locale\.register\(NS, \{ ko, en: ko, zh: ko \}\)/);
});

test('empty or unrecognized bootstrap 503 stays unattributed', async () => {
	for (const json of [async () => { throw new SyntaxError('empty'); }, async () => ({ error: { code: 'unexpected' } })]) {
		const result = await describe({ status: 503, json }, t);
		assert.equal(result.message, 'HTTP 503 for /ai-team/api/bootstrap. bootUnknown503');
	}
});

test('non-503 bootstrap failure keeps the existing status and path', async () => {
	const result = await describe({ status: 403, json: () => assert.fail('should not parse') }, t);
	assert.equal(result.message, 'HTTP 403 for /ai-team/api/bootstrap');
});
