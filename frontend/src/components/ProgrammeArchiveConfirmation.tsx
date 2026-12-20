import './ConfirmationDialog.css'
import { useEffect, useRef } from 'react'
import type { Programme } from '../types/Programme'

interface ProgrammeArchiveConfirmationProps {
    programme: Programme
    dirty: boolean
    archiving: boolean
    error: string | null
    onCancel: () => void
    onConfirm: () => void
}

export function ProgrammeArchiveConfirmation({
    programme,
    dirty,
    archiving,
    error,
    onCancel,
    onConfirm,
}: ProgrammeArchiveConfirmationProps) {

    const unarchiving =
        programme.archived

    const action =
        unarchiving
            ? 'Unarchive'
            : 'Archive'

    const dialogRef =
        useRef<HTMLElement>(null)

    const cancelButtonRef =
        useRef<HTMLButtonElement>(null)

    const confirmButtonRef =
        useRef<HTMLButtonElement>(null)

    useEffect(() => {
        cancelButtonRef.current?.focus()
    }, [])

    function handleKeyDown(
        event: React.KeyboardEvent<HTMLElement>
    ) {
        if (event.key !== 'Tab') {
            return
        }

        event.preventDefault()

        if (archiving) {
            dialogRef.current?.focus()
            return
        }

        if (
            document.activeElement ===
            cancelButtonRef.current
        ) {
            confirmButtonRef.current?.focus()
        } else {
            cancelButtonRef.current?.focus()
        }
    }

    return (
        <div
            className="confirmation-backdrop"
            role="presentation"
        >
            <section
                ref={dialogRef}
                tabIndex={-1}
                className="confirmation-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="archive-confirmation-title"
                aria-describedby="archive-confirmation-message"
                onKeyDown={handleKeyDown}
            >
                <h2 id="archive-confirmation-title">
                    {action} {programme.programmeShortName}?
                </h2>

                <p id="archive-confirmation-message">
                    {unarchiving
                        ? 'The programme will return to your active programmes.'
                        : 'The programme will be archived. Its saved information and referee assignments will be retained.'}
                </p>

                {dirty && (
                    <p className="confirmation-error">
                        Your unsaved changes will be
                        discarded if you continue.
                    </p>
                )}

                {error && (
                    <p
                        className="confirmation-error"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <div className="confirmation-actions">
                    <button
                        ref={cancelButtonRef}
                        type="button"
                        className="neutral-action"
                        onClick={onCancel}
                        disabled={archiving}
                    >
                        Cancel
                    </button>

                    <button
                        ref={confirmButtonRef}
                        type="button"
                        className="neutral-action"
                        onClick={onConfirm}
                        disabled={archiving}
                    >
                        {archiving
                            ? unarchiving
                                ? 'Unarchiving...'
                                : 'Archiving...'
                            : action}
                    </button>
                </div>
            </section>
        </div>
    )
}