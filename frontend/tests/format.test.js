import test from 'node:test'
import assert from 'node:assert/strict'

import { formatBeijingDateTime } from '../src/utils/format.js'

test('formatBeijingDateTime always uses Asia/Shanghai', () => {
  assert.equal(formatBeijingDateTime('2026-04-23T00:03:00Z'), '2026-04-23 08:03')
})
