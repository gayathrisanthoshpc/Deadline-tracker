import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' })
after(() => server.close())
const { UpcomingDeadlinesSection } = await server.ssrLoadModule('/src/components/academics/ClassOverviewSections.tsx')
const render = (resource) => renderToStaticMarkup(createElement(UpcomingDeadlinesSection, {
  resource, retry() {}, classId: 'it-a',
}))

test('deadline resource states render accessible messages and retry', () => {
  assert.match(render({ state: 'loading' }), /role="status"/)
  const error = render({ state: 'error' })
  assert.match(error, /role="alert"/)
  assert.match(error, /Try again/)
  assert.match(render({ state: 'ready', data: [] }), /No deadlines available/)
  assert.match(render({ state: 'ready', data: [{ id: 'b', title: 'Test B', targetClasses: ['it-b'] }] }), /No deadlines available/)
})

test('cards expose the title, status, attribution and class-specific link', () => {
  const html = render({ state: 'ready', data: [{
    id: 'test/id', title: 'Test record', targetClasses: ['it-a', 'it-b'], category: 'Test category',
    dueDate: '2099-06-12', dueTime: '10:15', creator: 'Test attribution',
  }] })
  assert.match(html, /<article/)
  assert.match(html, /Test record/)
  assert.match(html, /Test attribution/)
  assert.match(html, /IT A, IT B/)
  assert.match(html, /#\/class\/it-a\/deadline\/test%2Fid/)
  assert.match(html, /10:15 IST/)
})
