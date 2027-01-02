import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { ResourceRegion } from '../ui/ResourceRegion'

type TimetableImageViewerProps = {
  imageUrl: string
  description: string
}

export function TimetableImageViewer({ imageUrl, description }: TimetableImageViewerProps) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [actualSize, setActualSize] = useState(false)
  const [imageWidth, setImageWidth] = useState(0)
  const [dialogImageState, setDialogImageState] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [dialogAttempt, setDialogAttempt] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen && !dialogRef.current?.open) {
      dialogRef.current?.showModal()
      closeButtonRef.current?.focus()
    }
  }, [isOpen])

  function handleClose() {
    setIsOpen(false)
    setActualSize(false)
    openButtonRef.current?.focus()
  }

  function retry() {
    setImageState('loading')
    setAttempt((previous) => previous + 1)
  }

  return (
    <ResourceRegion label="Timetable image" state={imageState === 'loaded' ? 'ready' : imageState} onRetry={retry}
      className="timetable-viewer" loadingLabel="Loading timetable image"
      errorTitle="Couldn’t load the timetable image" errorDescription="Check your connection and try again.">
      {imageState !== 'error' && (
        <img
          key={attempt}
          className="timetable-image"
          hidden={imageState !== 'loaded'}
          src={imageUrl}
          alt={description}
          onLoad={(event) => {
            setImageWidth(event.currentTarget.naturalWidth)
            setImageState('loaded')
          }}
          onError={() => setImageState('error')}
        />
      )}
      {imageState === 'loaded' && (
        <Button ref={openButtonRef} variant="secondary" onClick={() => {
          setDialogImageState('loading')
          setDialogAttempt((previous) => previous + 1)
          setIsOpen(true)
        }}>
          Open larger view
        </Button>
      )}
      <dialog
        ref={dialogRef}
        className="timetable-dialog"
        aria-labelledby="timetable-dialog-title"
        onClose={handleClose}
      >
        <div className="timetable-dialog-header">
          <h2 id="timetable-dialog-title">Class timetable</h2>
          <div className="timetable-dialog-actions">
            <Button variant="secondary" aria-pressed={actualSize} onClick={() => setActualSize(!actualSize)}>
              Actual size
            </Button>
            <Button ref={closeButtonRef} variant="secondary" onClick={() => dialogRef.current?.close()}>
              Close
            </Button>
          </div>
        </div>
        <div className="timetable-dialog-scroll" tabIndex={0} aria-label="Scrollable timetable image">
          {isOpen && (
            <ResourceRegion label="Larger timetable image" state={dialogImageState === 'loaded' ? 'ready' : dialogImageState}
              loadingLabel="Loading larger timetable image" errorTitle="Couldn’t load the larger image" onRetry={() => {
                setDialogImageState('loading')
                setDialogAttempt((previous) => previous + 1)
              }}>
              {dialogImageState !== 'error' && (
                <img
                  key={dialogAttempt}
                  className="timetable-dialog-image"
                  hidden={dialogImageState !== 'loaded'}
                  style={actualSize ? { width: imageWidth } : undefined}
                  src={imageUrl}
                  alt={description}
                  onLoad={() => setDialogImageState('loaded')}
                  onError={() => setDialogImageState('error')}
                />
              )}
            </ResourceRegion>
          )}
        </div>
      </dialog>
    </ResourceRegion>
  )
}
