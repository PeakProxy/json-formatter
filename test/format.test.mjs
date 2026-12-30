import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { formatJson } from '../json-format.mjs'

test('preserves long IDs, exponent spelling, duplicate keys and escaped strings', () => {
  const text = '{"2":9007199254740993,"1":-0,"2":3.000E-4,"name":"a : [b, c] \\"x\\" \\\\ \\u003c"}'
  assert.equal(formatJson(formatJson(text, 4), 0), text)
  assert.equal(formatJson('[{},[],false]'), '[\n  {},\n  [],\n  false\n]')
  assert.equal(formatJson('  null  '), 'null')
  assert.equal(formatJson('{"a":[1]}', 4), '{\n    "a": [\n        1\n    ]\n}')
})

test('rejects invalid and oversized documents without echoing pasted data', () => {
  for (const text of ['{"private":}', '[1,]', '', 'null true', 'private', '/* comment */1']) {
    assert.throws(() => formatJson(text), e => e instanceof SyntaxError && !e.message.includes('private'))
  }
  assert.throws(() => formatJson('['.repeat(129) + ']'.repeat(129)), /128/)
  assert.throws(() => formatJson('"' + 'å'.repeat(524288) + '"'), /1 MiB/)
  assert.throws(() => formatJson('['.repeat(120) + '1,'.repeat(10000) + '1' + ']'.repeat(120), 4), /4 MiB/)
})

test('CLI validates silently and writes only the requested document to stdout', () => {
  const run = (arg, input) => spawnSync(process.execPath, [fileURLToPath(new URL('../cli.mjs', import.meta.url)), arg],
    { input, encoding: 'utf8' })
  assert.equal(run('--minify', ' [ 12 ] ').stdout, '[12]\n')
  assert.equal(run('--check', '{}').status, 0)
  assert.equal(run('--check', '{}').stdout, '')
  assert.equal(run('--check', Buffer.from([0xff])).status, 1)
  const bad = run('--minify', 'secret')
  assert.equal(bad.status, 1)
  assert.equal(bad.stdout, '')
  assert.doesNotMatch(bad.stderr, /secret/)
})
