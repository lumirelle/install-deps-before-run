import assert from 'node:assert/strict'
import { test } from 'node:test'

import isNumber from 'is-number'
import isArray from 'isarray'

test('resolves the fixture dependencies', () => {
  assert.equal(isArray([]), true)
  assert.equal(isNumber(1), true)
})
