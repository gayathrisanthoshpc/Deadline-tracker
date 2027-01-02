import type { AttachmentPreview } from '../../features/academics/types'
import { attachmentUrl, fileSize } from '../../features/academics/attachmentPresentation'

export function AttachmentItem({ attachment }: { attachment: AttachmentPreview }) {
  const url = attachmentUrl(attachment.url)
  const type = attachment.fileType?.toLowerCase()
  const name = attachment.fileName.toLowerCase()
  const kind = type === 'application/pdf' || type === 'pdf' || name.endsWith('.pdf') ? 'PDF'
    : type?.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|svg)$/.test(name) ? 'image' : 'attachment'
  const size = fileSize(attachment.sizeBytes)

  return (
    <div className="attachment-item">
      <p className="attachment-name">{attachment.fileName}</p>
      <p className="attachment-meta">{[attachment.fileType || (kind !== 'attachment' ? kind : 'File type unavailable'), size].filter(Boolean).join(' · ')}</p>
      {url ? (
        <a className="student-text-link" href={url} target="_blank" rel="noopener noreferrer"
          aria-label={`Open ${kind} ${attachment.fileName} in a new tab`}>
          Open {kind} <span className="attachment-new-tab">(new tab)</span>
        </a>
      ) : <p className="attachment-meta">Attachment link unavailable</p>}
    </div>
  )
}
