import { useCallback, useEffect, useRef, useState } from 'react'
import { apiFetch, getResponseError } from '../utils/api'
import type { Programme } from '../types/Programme'
import type { Referee } from '../types/Referee'
import { ProgrammeForm } from './ProgrammeForm'
import { getProgrammeFormValues, type ProgrammeFormValues } from '../types/ProgrammeFormValues'
import { toProgrammeWriteRequest } from '../types/ProgrammeWriteRequest'
import { ProgrammeArchiveConfirmation } from './ProgrammeArchiveConfirmation'
import { ProgrammeDeleteConfirmation } from './ProgrammeDeleteConfirmation'
import { DiscardConfirmation } from '../components/DiscardConfirmation'
import { ProgrammeRefereeRemovalConfirmation } from './ProgrammeRefereeRemovalConfirmation'
import { MessageDialog } from '../components/MessageDialog'

function getRemovedSubmittedRefereeIds(
    initialValues: ProgrammeFormValues,
    values: ProgrammeFormValues
): number[] {
    return initialValues
        .refereeAssignments
        .filter(
            assignment =>
                assignment.status ===
                'SUBMITTED'
        )
        .filter(initialAssignment => {
            const currentAssignment =
                values.refereeAssignments.find(
                    assignment =>
                        assignment.refereeId ===
                        initialAssignment.refereeId
                )

            return (
                currentAssignment === undefined ||
                currentAssignment.status ===
                    'UNASSIGNED'
            )
        })
        .map(
            assignment =>
                assignment.refereeId
        )
}

interface ProgrammeFormModalProps {
    mode: 'add' | 'edit'
    programme?: Programme
    draft?: ProgrammeFormValues
    referees: Referee[]

    onClose: () => void
    onCreated?: (programme: Programme) => void
    onUpdated?: (programme: Programme) => void
    onDeleted?: (programmeId: number) => void
    onSaveDraft?: (values: ProgrammeFormValues) => void
    onDiscardDraft?: () => void
}

export function ProgrammeFormModal({
    mode,
    programme,
    draft,
    referees,
    onClose,
    onCreated,
    onUpdated,
    onDeleted,
    onSaveDraft,
    onDiscardDraft,
}: ProgrammeFormModalProps) {

    const editingDraft =
        mode === 'add' && draft !== undefined

    const title =
        mode === 'edit'
            ? 'Edit Programme'
            : editingDraft
                ? 'Edit Draft'
                : 'Add Programme'

    const [initialValues] =
        useState<ProgrammeFormValues>(() =>
            mode === 'edit' && programme
                ? getProgrammeFormValues(programme)
                : draft ?? getProgrammeFormValues()
        )

    const [values, setValues] =
        useState<ProgrammeFormValues>(
            initialValues
        )

    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false)
    const [archiving, setArchiving] = useState(false)
    const [archiveError, setArchiveError] = useState<string | null>(null)
    const [archiveConfirmationOpen, setArchiveConfirmationOpen] = useState(false)
    const [dirty, setDirty] = useState(false)
    const [discardConfirmationOpen, setDiscardConfirmationOpen] = useState(false)
    const [discardDraftConfirmationOpen, setDiscardDraftConfirmationOpen] = useState(false)

    const busy = saving || deleting || archiving

    const [
        refereeRemovalConfirmationOpen,
        setRefereeRemovalConfirmationOpen,
    ] = useState(false)

    const [
        pendingSubmitValues,
        setPendingSubmitValues,
    ] = useState<
        ProgrammeFormValues | null
    >(null)

    const removedSubmittedRefereeIds =
        pendingSubmitValues
            ? getRemovedSubmittedRefereeIds(
                initialValues,
                pendingSubmitValues
            )
            : []

    const removedSubmittedReferees =
        referees.filter(
            referee =>
                removedSubmittedRefereeIds.includes(
                    referee.id
                )
        )

    const [messageDialog, setMessageDialog] =
        useState<{
            title: string
            message: string
        } | null>(null)

    const modalRef =
        useRef<HTMLElement>(null)

    const closeButtonRef =
        useRef<HTMLButtonElement>(null)

    const archiveButtonRef =
        useRef<HTMLButtonElement>(null)

    useEffect(() => {
        closeButtonRef.current?.focus()
    }, [])

    const childDialogOpen =
        deleteConfirmationOpen ||
        archiveConfirmationOpen ||
        discardConfirmationOpen ||
        discardDraftConfirmationOpen ||
        refereeRemovalConfirmationOpen ||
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

            const modal = modalRef.current

            if (!modal) {
                return
            }

            const focusableElements =
                Array.from(
                    modal.querySelectorAll<HTMLElement>(
                        [
                            'button:not(:disabled)',
                            'a[href]',
                            'input:not(:disabled)',
                            'select:not(:disabled)',
                            'textarea:not(:disabled)',
                            '[tabindex]:not([tabindex="-1"])',
                        ].join(',')
                    )
                ).filter(element => {
                    /*
                     * Ignore controls belonging to nested dialogs.
                     */
                    return (
                        element.closest('[role="dialog"]')
                        === modal
                    )
                })

            if (focusableElements.length === 0) {
                event.preventDefault()
                return
            }

            const first =
                focusableElements[0]

            const last =
                focusableElements[
                    focusableElements.length - 1
                ]

            if (
                event.shiftKey &&
                document.activeElement === first
            ) {
                event.preventDefault()
                last.focus()
            } else if (
                !event.shiftKey &&
                document.activeElement === last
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

        return () => {
            document.removeEventListener(
                'keydown',
                handleTab,
                true
            )
        }
    }, [childDialogOpen])

    const closeArchiveConfirmation =
        useCallback(() => {
            if (archiving) {
                return
            }

            setArchiveConfirmationOpen(false)
            setArchiveError(null)

            requestAnimationFrame(() => {
                archiveButtonRef.current?.focus()
            })
        }, [archiving])

    const requestClose = useCallback(() => {
        if (busy) {
            return
        }

        if (dirty) {
            setDiscardConfirmationOpen(true)
            return
        }

        onClose()
    }, [
        busy,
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

            if (archiveConfirmationOpen) {
                closeArchiveConfirmation()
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

            if (discardDraftConfirmationOpen) {
                setDiscardDraftConfirmationOpen(false)
                return
            }

            if (discardConfirmationOpen) {
                setDiscardConfirmationOpen(false)
                return
            }

            if (refereeRemovalConfirmationOpen) {
                setRefereeRemovalConfirmationOpen(false)
                setPendingSubmitValues(null)
                return
            }

            requestClose()
        }

        document.addEventListener(
            'keydown',
            handleKeyDown,
            true
        )

        return () => {
            document.removeEventListener(
                'keydown',
                handleKeyDown,
                true
            )
        }
    }, [
        messageDialog,
        archiveConfirmationOpen,
        closeArchiveConfirmation,
        deleteConfirmationOpen,
        discardDraftConfirmationOpen,
        discardConfirmationOpen,
        refereeRemovalConfirmationOpen,
        deleting,
        requestClose,
    ])

    useEffect(() => {
        const previousOverflow =
            document.body.style.overflow

        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow =
                previousOverflow
        }
    }, [])

    function handleSubmit(
        values: ProgrammeFormValues
    ) {
        if (busy || childDialogOpen) {
            return
        }

        const removedSubmittedRefereeIds =
            getRemovedSubmittedRefereeIds(
                initialValues,
                values
            )

        if (
            removedSubmittedRefereeIds.length >
            0
        ) {
            setPendingSubmitValues(values)

            setRefereeRemovalConfirmationOpen(
                true
            )

            return
        }

        void saveProgramme(values)
    }

    async function saveProgramme(
        values: ProgrammeFormValues
    ) {
        setSaving(true)

        try {
            const request =
                toProgrammeWriteRequest(values)

            const response =
                await apiFetch(
                    mode === 'add'
                        ? '/api/programmes'
                        : `/api/programmes/${programme!.id}`,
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

            const savedProgramme:
                Programme =
                    await response.json()

            if (mode === 'add') {
                onCreated?.(
                    savedProgramme
                )
            } else {
                onUpdated?.(
                    savedProgramme
                )
            }

            onClose()
        } catch (error) {
            setMessageDialog({
                title:
                    mode === 'add'
                        ? 'Could not add programme'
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

    async function handleArchive() {
        if (
            mode !== 'edit' ||
            !programme ||
            busy
        ) {
            return
        }

        setArchiving(true)
        setArchiveError(null)

        try {
            const response =
                await apiFetch(
                    `/api/programmes/${programme.id}/archive`,
                    {
                        method: 'PATCH',

                        headers: {
                            'Content-Type':
                                'application/json',
                        },

                        body: JSON.stringify({
                            archived:
                                !programme.archived,
                        }),
                    }
                )

            if (!response.ok) {
                throw new Error(
                    await getResponseError(response)
                )
            }

            const updatedProgramme:
                Programme =
                    await response.json()

            onUpdated?.(updatedProgramme)

            onClose()
        } catch (error) {
            setArchiveError(
                error instanceof TypeError
                    ? 'Could not connect to the server.'
                    : error instanceof Error
                        ? error.message
                        : 'Could not update the archive status.'
            )
        } finally {
            setArchiving(false)
        }
    }

    async function handleDelete() {
        if (
            mode !== 'edit' ||
            !programme ||
            busy
        ) {
            return
        }

        setDeleting(true)
        setDeleteError(null)

        try {
            const response =
                await apiFetch(
                    `/api/programmes/${programme.id}`,
                    {
                        method: 'DELETE',
                    }
                )

            if (!response.ok) {
                throw new Error(
                    await getResponseError(response)
                )
            }

            onDeleted?.(programme.id)
            onClose()
        } catch (error) {
            setDeleteError(
                error instanceof TypeError
                    ? 'Could not connect to the server.'
                    : error instanceof Error
                        ? error.message
                        : 'Could not delete the programme.'
            )
        } finally {
            setDeleting(false)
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
                aria-labelledby="programme-modal-title"
            >
                <header
                    className="form-modal-header"
                    inert={archiveConfirmationOpen}
                >
                    <h2 id="programme-modal-title">
                        {title}
                    </h2>

                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="neutral-action"
                        onClick={requestClose}
                        disabled={busy}
                    >
                        Close
                    </button>
                </header>

                <div
                    className="form-modal-body"
                    inert={archiveConfirmationOpen || archiving}
                >
                    <div className="form-modal-body-content">
                        <ProgrammeForm
                            values={values}
                            referees={referees}
                            onChange={setValues}
                            initialValues={initialValues}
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

                <footer
                    className="form-modal-footer"
                    inert={archiveConfirmationOpen}
                >
                    <div className="form-modal-footer-start">
                        {editingDraft ? (
                            <button
                                type="button"
                                className="destructive-action"
                                onClick={() =>
                                    setDiscardDraftConfirmationOpen(true)
                                }
                                disabled={busy}
                            >
                                Discard draft
                            </button>
                        ) : mode === 'edit' && programme ? (
                            <>
                                <button
                                    type="button"
                                    className="destructive-action"
                                    onClick={() =>
                                        setDeleteConfirmationOpen(true)
                                    }
                                    disabled={busy}
                                >
                                    Delete programme
                                </button>

                                <button
                                    ref={archiveButtonRef}
                                    type="button"
                                    className="neutral-action"
                                    onClick={() => {
                                        setArchiveError(null)
                                        setArchiveConfirmationOpen(true)
                                    }}
                                    disabled={busy}
                                >
                                    {programme.archived
                                        ? 'Unarchive'
                                        : 'Archive'}
                                </button>
                            </>
                        ) : null}
                    </div>

                    <div className="form-modal-footer-end">
                        <button
                            type="button"
                            className="neutral-action"
                            onClick={requestClose}
                            disabled={busy}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            form="programme-form"
                            className="form-modal-submit"
                            disabled={busy}
                        >
                            {saving
                                ? mode === 'add'
                                    ? 'Adding...'
                                    : 'Saving...'
                                : mode === 'add'
                                    ? 'Add programme'
                                    : 'Save changes'}
                        </button>
                    </div>
                </footer>

                {archiveConfirmationOpen &&
                    mode === 'edit' &&
                    programme && (
                        <ProgrammeArchiveConfirmation
                            programme={programme}
                            dirty={dirty}
                            archiving={archiving}
                            error={archiveError}
                            onCancel={closeArchiveConfirmation}
                            onConfirm={handleArchive}
                        />
                    )
                }

                {deleteConfirmationOpen &&
                    mode === 'edit' &&
                    programme && (
                        <ProgrammeDeleteConfirmation
                            programme={programme}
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
                        allowSaveDraft={mode === 'add'}
                        editingDraft={editingDraft}
                        onSaveDraft={
                            mode === 'add'
                                ? () => {
                                    onSaveDraft?.(values)
                                    setDiscardConfirmationOpen(false)
                                    onClose()
                                }
                                : undefined
                        }
                        onCancel={() =>
                            setDiscardConfirmationOpen(false)
                        }
                        onDiscard={() => {
                            setDiscardConfirmationOpen(false)
                            onClose()
                        }}
                    />
                )}

                {discardDraftConfirmationOpen && (
                    <DiscardConfirmation
                        variant="draft"
                        onCancel={() =>
                            setDiscardDraftConfirmationOpen(false)
                        }
                        onDiscard={() => {
                            setDiscardDraftConfirmationOpen(false)
                            onDiscardDraft?.()
                            onClose()
                        }}
                    />
                )}

                {refereeRemovalConfirmationOpen &&
                    pendingSubmitValues && (
                        <ProgrammeRefereeRemovalConfirmation
                            referees={
                                removedSubmittedReferees
                            }
                            onCancel={() => {
                                setRefereeRemovalConfirmationOpen(
                                    false
                                )

                                setPendingSubmitValues(
                                    null
                                )
                            }}
                            onConfirm={() => {
                                const valuesToSave =
                                    pendingSubmitValues

                                setRefereeRemovalConfirmationOpen(
                                    false
                                )

                                setPendingSubmitValues(
                                    null
                                )

                                void saveProgramme(
                                    valuesToSave
                                )
                            }}
                        />
                    )}

                {messageDialog && (
                    <MessageDialog
                        title={messageDialog.title}
                        message={messageDialog.message}
                        onClose={() =>
                            setMessageDialog(null)
                        }
                    />
                )}
            </section>
        </div>
    )
}