import test from 'node:test'
import assert from 'node:assert/strict'
import { classFromHash, classRouteFromHash, deadlineIdFromHash, deadlineUrl } from '../src/features/classes/classSelection.ts'

test('malformed or incomplete deadline routes remain distinct from class overviews', () => {
  for (const suffix of ['%', '%E0%A4%A', '', 'one/two']) {
    const hash = `#/class/it-b/deadline/${suffix}`
    assert.deepEqual(classRouteFromHash(hash), { kind: 'invalid-deadline', classId: 'it-b' })
    assert.equal(classFromHash(hash), null)
    assert.equal(deadlineIdFromHash(hash), null)
  }
  assert.deepEqual(classRouteFromHash('#/class/it-a/deadline'), { kind: 'invalid-deadline', classId: 'it-a' })
  assert.deepEqual(classRouteFromHash('#/class/it-b'), { kind: 'class', classId: 'it-b' })
})

test('valid encoded IDs and unknown IDs retain their class for detail lookup', () => {
  for (const classId of ['it-a', 'it-b']) {
    for (const id of ['test/id', 'test%id', 'test record', 'unknown']) {
      const hash = deadlineUrl(classId, id)
      assert.deepEqual(classRouteFromHash(hash), { kind: 'deadline', classId, deadlineId: id })
      assert.equal(classFromHash(hash), classId)
      assert.equal(deadlineIdFromHash(hash), id)
    }
  }
})
