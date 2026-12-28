import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { ErrorState, LoadingState } from '../ui/StateMessage'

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
    <div className="timetable-viewer">
      {imageState === 'loading' && <LoadingState label="Loading timetable image" />}
      {imageState === 'error' && (
        <ErrorState
          title="Couldn’t load the timetable image"
          description="Check your connection and try again."
          action={<Button variant="secondary" onClick={retry}>Try again</Button>}
        />
      )}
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
          {isOpen && dialogImageState === 'loading' && <LoadingState label="Loading larger timetable image" />}
          {isOpen && dialogImageState === 'error' && (
            <ErrorState
              title="Couldn’t load the larger image"
              action={<Button variant="secondary" onClick={() => {
                setDialogImageState('loading')
                setDialogAttempt((previous) => previous + 1)
              }}>Try again</Button>}
            />
          )}
          {isOpen && dialogImageState !== 'error' && (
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
        </div>
      </dialog>
    </div>
  )
}
