import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' })
after(() => server.close())
const { UpcomingDeadlinesSection } = await server.ssrLoadModule('/src/components/academics/ClassOverviewSections.tsx')
const { AttachmentItem } = await server.ssrLoadModule('/src/components/academics/AttachmentItem.tsx')
const { attachmentUrl } = await server.ssrLoadModule('/src/features/academics/attachmentPresentation.ts')
const { DeadlineDetailsContent } = await server.ssrLoadModule('/src/pages/DeadlineDetailsPage.tsx')
const { ResourceRegion } = await server.ssrLoadModule('/src/components/ui/ResourceRegion.tsx')
const { InvalidDeadlinePage } = await server.ssrLoadModule('/src/pages/DeadlineDetailsPage.tsx')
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

test('attachment actions handle PDF, images and unavailable links', () => {
  const renderAttachment = (attachment) => renderToStaticMarkup(createElement(AttachmentItem, { attachment }))
  const pdf = renderAttachment({ fileName: 'Test.pdf', fileType: 'application/pdf', sizeBytes: 1024, url: 'https://example.com/test.pdf' })
  assert.match(pdf, /Open PDF Test.pdf in a new tab/)
  assert.match(pdf, /rel="noopener noreferrer"/)
  assert.match(pdf, /1.0 KiB/)
  assert.match(renderAttachment({ fileName: 'Test.png', url: 'http://example.com/test.png' }), /Open image Test.png/)
  assert.match(renderAttachment({ fileName: 'Missing.pdf' }), /Attachment link unavailable/)
})

test('attachment URL validation accepts only absolute HTTP and HTTPS URLs', () => {
  assert.equal(attachmentUrl('https://example.com/test.pdf'), 'https://example.com/test.pdf')
  assert.equal(attachmentUrl('http://example.com/test.pdf'), 'http://example.com/test.pdf')

  for (const value of [
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///tmp/test.pdf',
    'blob:https://example.com/id',
    'mailto:test@example.com',
    '/files/test.pdf',
    '//example.com/test.pdf',
    'https:example.com',
    'http:/example.com',
    'not a URL',
    'https://',
    'http://[:::1]',
    '',
    '   ',
  ]) {
    assert.equal(attachmentUrl(value), null, `expected ${JSON.stringify(value)} to be rejected`)
  }

  assert.equal(attachmentUrl(undefined), null)
  assert.equal(attachmentUrl('  https://example.com/test.pdf  '), 'https://example.com/test.pdf')
  assert.equal(attachmentUrl('  http://example.com/test.pdf  '), 'http://example.com/test.pdf')
})

test('invalid attachment URLs render without an anchor element', () => {
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///tmp/test.pdf',
    'blob:https://example.com/id',
    'mailto:test@example.com',
    '/files/test.pdf',
    '//example.com/test.pdf',
  ]) {
    const html = renderToStaticMarkup(createElement(AttachmentItem, {
      attachment: { fileName: 'Unsafe.pdf', url },
    }))
    assert.doesNotMatch(html, /<a\b/)
    assert.match(html, /Attachment link unavailable/)
  }
})

test('details show supplied information and honest missing-field states', () => {
  const html = renderToStaticMarkup(createElement(DeadlineDetailsContent, {
    deadline: { id: 'test', title: 'Test title', targetClasses: ['it-b'], description: 'Test description', category: 'Test category' },
    now: Date.parse('2026-06-12T00:00:00Z'),
  }))
  assert.match(html, /Test title/)
  assert.match(html, /Test description/)
  assert.match(html, /IT B/)
  assert.match(html, /No attachments available/)
  assert.match(html, /Not provided/)
})

test('resource regions provide a persistent focus target and announce loading and errors', () => {
  const region = (state) => renderToStaticMarkup(createElement(ResourceRegion, {
    label: 'Test resource', state, onRetry() {}, loadingLabel: 'Loading test resource', errorTitle: 'Could not load test resource',
  }, 'Resource content'))
  for (const state of ['loading', 'error', 'ready']) {
    assert.match(region(state), /role="group" aria-label="Test resource" tabindex="-1"/)
  }
  assert.match(region('loading'), /role="status"/)
  assert.match(region('error'), /role="alert"/)
  assert.match(region('error'), /Try again/)
  assert.doesNotMatch(region('ready'), /Test resource loaded/)
})

test('invalid deadline page offers a class-preserving return link', () => {
  const html = renderToStaticMarkup(createElement(InvalidDeadlinePage, { studentClass: 'it-b' }))
  assert.match(html, /Deadline not found/)
  assert.match(html, /href="#\/class\/it-b"/)
})
