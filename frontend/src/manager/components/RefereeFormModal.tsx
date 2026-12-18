import { useCallback, useEffect, useRef, useState } from 'react'
import type { ManagedReferee } from '../types/ManagedReferee'
import { RefereeForm, getRefereeFormValues, type RefereeFormValues } from './RefereeForm'
import { RefereeDeleteConfirmation } from './RefereeDeleteConfirmation'
import { DiscardConfirmation } from '../../shared/components/DiscardConfirmation'
import { MessageDialog } from '../../shared/components/MessageDialog'
import { managerFetch } from '../utils/managerApi'
import { getResponseError } from '../../shared/utils/api'
import { toRefereeWriteRequest } from '../types/RefereeWriteRequest'

interface RefereeFormModalProps {
    mode: 'add' | 'edit'
    referee?: ManagedReferee

    onClose: () => void
    onCreated?: (referee: ManagedReferee) => void
    onUpdated?: (referee: ManagedReferee) => void
    onDeleted?: (refereeId: number) => void
}

export function RefereeFormModal({
    mode,
    referee,
    onClose,
    onCreated,
    onUpdated,
    onDeleted,
}: RefereeFormModalProps) {

    const title =
        mode === 'edit'
            ? 'Edit Referee'
            : 'Add Referee'

    const [initialValues] =
        useState<RefereeFormValues>(
            () =>
                mode === 'edit' &&
                referee
                    ? getRefereeFormValues(
                        referee
                    )
                    : getRefereeFormValues()
        )

    const [values, setValues] =
        useState<RefereeFormValues>(
            initialValues
        )

    const [saving, setSaving] =
        useState(false)

    const [dirty, setDirty] =
        useState(false)

    const [
        discardConfirmationOpen,
        setDiscardConfirmationOpen,
    ] = useState(false)

    const [deleting, setDeleting] =
        useState(false)

    const [deleteError, setDeleteError] =
        useState<string | null>(null)

    const [
        deleteConfirmationOpen,
        setDeleteConfirmationOpen,
    ] = useState(false)

    const [
        messageDialog,
        setMessageDialog,
    ] = useState<{
        title: string
        message: string
    } | null>(null)

    const modalRef =
        useRef<HTMLElement>(null)

    const closeButtonRef =
        useRef<HTMLButtonElement>(null)

    useEffect(() => {
        closeButtonRef.current?.focus()
    }, [])

    const childDialogOpen =
        deleteConfirmationOpen ||
        discardConfirmationOpen ||
        messageDialog !== null

    useEffect(() => {
        if (childDialogOpen) {
            return
        }

        function handleTab(
            event: KeyboardEvent
        ) {
            if (event.key !== 'Tab') {
                return
            }

            const modal =
                modalRef.current

            if (!modal) {
                return
            }

            const focusableElements =
                Array.from(
                    modal.querySelectorAll<
                        HTMLElement
                    >(
                        [
                            'button:not(:disabled)',
                            'a[href]',
                            'input:not(:disabled)',
                            'select:not(:disabled)',
                            'textarea:not(:disabled)',
                            '[tabindex]:not([tabindex="-1"])',
                        ].join(',')
                    )
                ).filter(element =>
                    element.closest(
                        '[role="dialog"]'
                    ) === modal
                )

            if (
                focusableElements.length ===
                0
            ) {
                event.preventDefault()
                return
            }

            const first =
                focusableElements[0]

            const last =
                focusableElements[
                    focusableElements.length -
                    1
                ]

            if (
                event.shiftKey &&
                document.activeElement ===
                    first
            ) {
                event.preventDefault()
                last.focus()
            } else if (
                !event.shiftKey &&
                document.activeElement ===
                    last
            ) {
                event.preventDefault()
                first.focus()
            }
        }

        document.addEventListener(
            'keydown',
            handleTab,
            true
        )

        return () =>
            document.removeEventListener(
                'keydown',
                handleTab,
                true
            )
    }, [childDialogOpen])

    const requestClose = useCallback(() => {
        if (saving || deleting) {
            return
        }

        if (dirty) {
            setDiscardConfirmationOpen(true)
            return
        }

        onClose()
    }, [
        saving,
        deleting,
        dirty,
        onClose,
    ])

    useEffect(() => {
        function handleKeyDown(
            event: KeyboardEvent
        ) {
            if (event.key !== 'Escape') {
                return
            }

            event.preventDefault()
            event.stopPropagation()

            if (messageDialog) {
                setMessageDialog(null)
                return
            }

            if (deleteConfirmationOpen) {
                if (deleting) {
                    return
                }

                setDeleteConfirmationOpen(false)
                setDeleteError(null)
                return
            }

            if (discardConfirmationOpen) {
                setDiscardConfirmationOpen(false)
                return
            }

            requestClose()
        }

        document.addEventListener(
            'keydown',
            handleKeyDown,
            true
        )

        return () =>
            document.removeEventListener(
                'keydown',
                handleKeyDown,
                true
            )
    }, [
        messageDialog,
        deleteConfirmationOpen,
        discardConfirmationOpen,
        deleting,
        requestClose,
    ])

    useEffect(() => {
        const previousOverflow =
            document.body.style.overflow

        document.body.style.overflow =
            'hidden'

        return () => {
            document.body.style.overflow =
                previousOverflow
        }
    }, [])

    async function handleDelete() {
        if (
            mode !== 'edit' ||
            !referee
        ) {
            return
        }

        setDeleting(true)
        setDeleteError(null)

        try {
            const response =
                await managerFetch(
                    `/api/referees/${referee.id}`,
                    {
                        method: 'DELETE',
                    }
                )

            if (!response.ok) {
                throw new Error(
                    await getResponseError(response)
                )
            }

            onDeleted?.(referee.id)
            onClose()
        } catch (error) {
            setDeleteError(
                error instanceof TypeError
                    ? 'Could not connect to the server.'
                    : error instanceof Error
                        ? error.message
                        : 'Could not delete the referee.'
            )
        } finally {
            setDeleting(false)
        }
    }

    async function handleSubmit(
        values: RefereeFormValues
    ) {
        setSaving(true)

        try {
            const request =
                toRefereeWriteRequest(values)

            const response =
                await managerFetch(
                    mode === 'add'
                        ? '/api/referees'
                        : `/api/referees/${referee!.id}`,
                    {
                        method:
                            mode === 'add'
                                ? 'POST'
                                : 'PUT',

                        headers: {
                            'Content-Type':
                                'application/json',
                        },

                        body:
                            JSON.stringify(request),
                    }
                )

            if (!response.ok) {
                throw new Error(
                    await getResponseError(
                        response
                    )
                )
            }

            const savedReferee:
                ManagedReferee =
                    await response.json()

            if (mode === 'add') {
                onCreated?.(
                    savedReferee
                )
            } else {
                onUpdated?.(
                    savedReferee
                )
            }

            onClose()
        } catch (error) {
            setMessageDialog({
                title:
                    mode === 'add'
                        ? 'Could not add referee'
                        : 'Could not save changes',

                message:
                    error instanceof TypeError
                        ? 'Could not connect to the server.'
                        : error instanceof Error
                            ? error.message
                            : 'An unexpected error occurred.',
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <div
            className="form-modal-backdrop"
            role="presentation"
        >
            <section
                ref={modalRef}
                className="form-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="referee-modal-title"
            >
                <header className="form-modal-header">
                    <h2
                        id="referee-modal-title"
                    >
                        {title}
                    </h2>

                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="neutral-action"
                        onClick={requestClose}
                        disabled={saving || deleting}
                    >
                        Close
                    </button>
                </header>

                <div className="form-modal-body">
                    <div className="form-modal-body-content">
                        <RefereeForm
                            values={values}
                            initialValues={initialValues}
                            onChange={setValues}
                            onSubmit={handleSubmit}
                            onDirtyChange={setDirty}
                            onValidationError={message =>
                                setMessageDialog({
                                    title: 'Invalid value',
                                    message,
                                })
                            }
                        />
                    </div>
                </div>

                <footer className="form-modal-footer">
                    <div className="form-modal-footer-start">
                        {mode === 'edit' && referee && (
                            <button
                                type="button"
                                className="destructive-action"
                                onClick={() =>
                                    setDeleteConfirmationOpen(true)
                                }
                                disabled={saving || deleting}
                            >
                                Delete referee
                            </button>
                        )}
                    </div>

                    <div className="form-modal-footer-end">
                        <button
                            type="button"
                            className="neutral-action"
                            onClick={requestClose}
                            disabled={saving || deleting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            form="referee-form"
                            className="form-modal-submit"
                            disabled={saving || deleting}
                        >
                            {saving
                                ? mode === 'add'
                                    ? 'Adding...'
                                    : 'Saving...'
                                : mode === 'add'
                                    ? 'Add referee'
                                    : 'Save changes'}
                        </button>
                    </div>
                </footer>

                {deleteConfirmationOpen &&
                    mode === 'edit' &&
                    referee && (
                        <RefereeDeleteConfirmation
                            referee={referee}
                            deleting={deleting}
                            error={deleteError}
                            onCancel={() => {
                                setDeleteConfirmationOpen(false)
                                setDeleteError(null)
                            }}
                            onConfirm={handleDelete}
                        />
                    )
                }

                {discardConfirmationOpen && (
                    <DiscardConfirmation
                        onCancel={() =>
                            setDiscardConfirmationOpen(
                                false
                            )
                        }
                        onDiscard={() => {
                            setDiscardConfirmationOpen(
                                false
                            )
                            onClose()
                        }}
                    />
                )}

                {messageDialog && (
                    <MessageDialog
                        title={
                            messageDialog.title
                        }
                        message={
                            messageDialog.message
                        }
                        onClose={() =>
                            setMessageDialog(null)
                        }
                    />
                )}

            </section>
        </div>
    )
}