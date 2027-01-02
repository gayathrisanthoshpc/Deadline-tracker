import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { classFromHash, deadlineIdFromHash, deadlineUrl } from '../src/features/classes/classSelection.ts'
import {
  deadlineStatus, deadlinesForClass, formatDeadlineDate, parseDeadlineDate,
} from '../src/features/academics/deadlineDates.ts'

const instant = (value) => Date.parse(value)
const label = (date, time, now) => deadlineStatus(date, time, instant(now)).label

test('labels use India calendar days even across UTC midnight', () => {
  assert.equal(label('2026-06-12', undefined, '2026-06-10T18:29:59Z'), '2 days left')
  assert.equal(label('2026-06-12', undefined, '2026-06-10T18:30:00Z'), 'Due tomorrow')
  assert.equal(label('2026-06-12', undefined, '2026-06-11T18:29:59Z'), 'Due tomorrow')
  assert.equal(label('2026-06-12', undefined, '2026-06-11T18:30:00Z'), 'Due today')
  assert.equal(label('2026-06-12', undefined, '2026-06-12T18:29:00Z'), 'Due today')
})

test('date-only deadlines last through the end of the India day', () => {
  assert.equal(label('2026-06-12', undefined, '2026-06-11T18:30:00Z'), 'Due today')
  assert.equal(label('2026-06-12', undefined, '2026-06-12T18:29:59.999Z'), 'Due today')
  assert.equal(label('2026-06-12', undefined, '2026-06-12T18:30:00Z'), 'Overdue')
})

test('timed deadlines become overdue at the specified India time', () => {
  assert.equal(label('2026-06-12', '10:15', '2026-06-12T04:44:59.999Z'), 'Due today')
  assert.equal(label('2026-06-12', '10:15', '2026-06-12T04:45:00Z'), 'Overdue')
  assert.equal(label('2026-06-12', '10:15', '2026-06-12T04:45:00.001Z'), 'Overdue')
  assert.equal(label('2026-06-12', '00:00', '2026-06-11T18:30:00Z'), 'Overdue')
  assert.match(formatDeadlineDate('2026-06-12', '10:15'), /10:15 IST/)
})

test('invalid and missing dates and times remain safe', () => {
  for (const [date, time] of [[undefined, undefined], ['2026-02-30', undefined], ['bad', '12:00'], ['2026-06-12', '25:00'], ['2026-06-12', '9:00']]) {
    assert.equal(parseDeadlineDate(date, time), null)
    assert.equal(deadlineStatus(date, time, 0).label, 'Date unavailable')
    assert.equal(formatDeadlineDate(date, time), null)
  }
  assert.ok(parseDeadlineDate('2028-02-29'))
  assert.equal(deadlineStatus('2026-06-12', undefined, NaN).label, 'Date unavailable')
})

test('class filtering keeps overdue and invalid records, with deterministic ties', () => {
  const records = [
    { id: 'z', title: 'Test Z', targetClasses: ['it-a'], dueDate: '2026-06-12' },
    { id: 'b', title: 'Test B', targetClasses: ['it-b'], dueDate: '2026-06-10' },
    { id: 'a', title: 'Test A', targetClasses: ['it-a', 'it-b'], dueDate: '2026-06-12' },
    { id: 'invalid', title: 'Invalid test', targetClasses: ['it-a'], dueDate: 'bad' },
    { id: 'past', title: 'Past test', targetClasses: ['it-a'], dueDate: '2020-01-01' },
    { id: 'early', title: 'Early test', targetClasses: ['it-a'], dueDate: '2026-06-12', dueTime: '09:00' },
  ]
  const now = instant('2026-06-11T00:00:00Z')
  assert.deepEqual(deadlinesForClass(records, 'it-a', now).map((item) => item.id), ['early', 'a', 'z', 'past', 'invalid'])
  assert.deepEqual(deadlinesForClass(records, 'it-b', now).map((item) => item.id), ['a', 'b'])
  assert.equal(records[0].id, 'z')
})

test('results are independent of the process timezone', () => {
  const moduleUrl = new URL('../src/features/academics/deadlineDates.ts', import.meta.url).href
  const script = `import { deadlineStatus, parseDeadlineDate } from ${JSON.stringify(moduleUrl)};
    console.log(JSON.stringify([parseDeadlineDate('2026-06-12', '00:00'),
      deadlineStatus('2026-06-12', undefined, Date.parse('2026-06-11T18:30:00Z'))]));`
  const results = ['UTC', 'America/Los_Angeles', 'Asia/Kolkata'].map((TZ) =>
    execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      env: { ...process.env, TZ }, encoding: 'utf8',
    }).trim())
  assert.equal(new Set(results).size, 1)
})

test('deadline routes preserve the selected class and encoded ID', () => {
  for (const classId of ['it-a', 'it-b']) {
    const hash = deadlineUrl(classId, 'test/id')
    assert.equal(classFromHash(hash), classId)
    assert.equal(deadlineIdFromHash(hash), 'test/id')
  }
  assert.equal(deadlineIdFromHash('#/class/it-a/deadline/%'), null)
})
