import './MessageDialog.css'
import './ApplicationDisconnectedDialog.css'
import { useEffect, useRef } from 'react'

export function ApplicationDisconnectedDialog() {
    const dialogRef =
        useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current

        if (!dialog) {
            return
        }

        const previousFocus =
            document.activeElement

        function handleKeyDown(
            event: KeyboardEvent
        ) {
            event.preventDefault()
            event.stopImmediatePropagation()
        }

        function handleCancel(event: Event) {
            event.preventDefault()
        }

        window.addEventListener(
            'keydown',
            handleKeyDown,
            true
        )

        dialog.addEventListener(
            'cancel',
            handleCancel
        )

        dialog.showModal()

        return () => {
            window.removeEventListener(
                'keydown',
                handleKeyDown,
                true
            )

            dialog.removeEventListener(
                'cancel',
                handleCancel
            )

            dialog.close()

            if (
                previousFocus instanceof HTMLElement &&
                document.contains(previousFocus)
            ) {
                previousFocus.focus()
            }
        }
    }, [])

    return (
        <dialog
            ref={dialogRef}
            className="message-dialog application-disconnected-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="application-disconnected-title"
            aria-describedby="application-disconnected-message"
        >
            <h2 id="application-disconnected-title">
                Application disconnected
            </h2>

            <p id="application-disconnected-message">
                The local application server is no
                longer available. Any unsaved changes
                are retained in this tab.
            </p>

            <p>
                Restart Postgraduate Applications
                to continue.
            </p>

            <div
                className="application-disconnected-status"
                role="status"
            >
                <span
                    className="application-disconnected-spinner"
                    aria-hidden="true"
                />

                <span>
                    Waiting for connection...
                </span>
            </div>
        </dialog>
    )
}