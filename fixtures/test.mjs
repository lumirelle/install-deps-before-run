import assert from 'node:assert/strict'
import { test } from 'node:test'

import isArray from 'isarray'
import isNumber from 'is-number'

test('resolves the fixture dependencies', () => {
  assert.equal(isArray([]), true)
  assert.equal(isNumber(1), true)
})
