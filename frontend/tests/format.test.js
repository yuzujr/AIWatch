import test from 'node:test'
import assert from 'node:assert/strict'

import { formatBeijingDateTime, formatShortDateTime } from '../src/utils/format.js'

test('formatBeijingDateTime always uses Asia/Shanghai', () => {
  assert.equal(formatBeijingDateTime('2026-04-23T00:03:00Z'), '2026-04-23 08:03')
})

test('format helpers treat naive backend timestamps as UTC before formatting', () => {
  assert.equal(formatBeijingDateTime('2026-04-23T00:03:00'), '2026-04-23 08:03')
  assert.equal(formatShortDateTime('2026-04-23T00:03:00'), '04-23 08:03')
})
