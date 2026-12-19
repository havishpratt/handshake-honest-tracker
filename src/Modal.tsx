import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './icons'

/** A native dialog, so focus trapping, Escape and focus return come from the browser. */
export function Modal({ title, side = false, onClose, children }: { title: string; side?: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={side ? 'modal side-panel' : 'modal'} aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="modal-in">
        <button className="icon-btn x" aria-label="Close" onClick={onClose}><Icon name="close" size={20} /></button>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
