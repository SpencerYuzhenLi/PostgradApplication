import './App.css'
import './components/StartupState.css'
import './components/HeaderActions.css'
import './components/Settings.css'
import './components/FormModal.css'
import './components/Form.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch } from './utils/api'
import { useApplicationHeartbeat } from './hooks/useApplicationHeartbeat'
import { ApplicationDisconnectedDialog } from './components/ApplicationDisconnectedDialog'
import { SettingsSelect } from './components/SettingsSelect'
import type { LocationDisplayPreference } from './types/Preferences'
import { useThemePreference } from './hooks/useThemePreference'
import { themeOptions } from './configs/preferences'
import type { Programme } from './types/Programme'
import type { ProgrammeArchiveVisibility } from './types/ProgrammeArchiveVisibility'
import type { RefereeDetails } from './types/RefereeDetails'
import type { ProgrammeFormValues } from './types/ProgrammeFormValues'
import { ProgrammeTable } from './components/ProgrammeTable'
import { RefereeTable } from './components/RefereeTable'
import { ProgrammeDetailsPanel } from './components/ProgrammeDetailsPanel'
import { RefereeDetailsPanel } from './components/RefereeDetailsPanel'
import { ProgrammeFormModal } from './components/ProgrammeFormModal'
import { RefereeFormModal } from './components/RefereeFormModal'
import { PlusIcon } from './icons/PlusIcon'
import { PencilIcon } from './icons/PencilIcon'
import { SettingsIcon } from './icons/SettingsIcon'



const locationDisplayOptions = [
    {
        value: 'full',
        label: 'Full',
    },
    {
        value: 'abbreviated',
        label: 'Abbreviated',
    },
] as const


type ProgrammeModalState =
    | {
        mode: 'add'
        draft?: ProgrammeFormValues
    }
    | {
        mode: 'edit'
        programme: Programme
    }
    | null

type RefereeModalState =
    | {
        mode: 'add'
    }
    | {
        mode: 'edit'
        refereeId: number
    }
    | null

function App() {
    const disconnected =
        useApplicationHeartbeat()

    useEffect(() => {
        document.title =
            'Postgraduate Applications'
    }, [])

    const {
        themePreference,
        setThemePreference,
    } = useThemePreference()

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [programmes, setProgrammes] = useState<Programme[]>([])
    const [referees, setReferees] = useState<RefereeDetails[]>([])

    const [
        archiveVisibility,
        setArchiveVisibility,
    ] = useState<ProgrammeArchiveVisibility>(() => {
        const stored =
            sessionStorage.getItem(
                'programmeArchiveVisibility'
            )

        return stored === 'archived' ||
            stored === 'all'
            ? stored
            : 'active'
    })

    useEffect(() => {
        sessionStorage.setItem(
            'programmeArchiveVisibility',
            archiveVisibility
        )
    }, [archiveVisibility])

    const visibleProgrammes = useMemo(() => {
        switch (archiveVisibility) {
            case 'active':
                return programmes.filter(
                    programme => !programme.archived
                )

            case 'archived':
                return programmes.filter(
                    programme => programme.archived
                )

            case 'all':
                return programmes
        }
    }, [
        programmes,
        archiveVisibility,
    ])

    const [refreshVersion, setRefreshVersion] = useState(0)
    const completedRefreshVersion = useRef(-1)
    const refreshPending = useRef(true)
    const initialLoadCompleted = useRef(false)

    type AppView = 'programmes' | 'referees'

    const [appView, setAppView] =
        useState<AppView>(
            'programmes'
        )

    const [programmeDraft, setProgrammeDraft] =
        useState<ProgrammeFormValues | null>(() => {
            const stored =
                sessionStorage.getItem('programmeDraft')

            if (stored === null) {
                return null
            }

            try {
                return JSON.parse(stored) as ProgrammeFormValues
            } catch {
                sessionStorage.removeItem('programmeDraft')
                return null
            }
        })

    useEffect(() => {
        if (programmeDraft === null) {
            sessionStorage.removeItem('programmeDraft')
            return
        }

        sessionStorage.setItem(
            'programmeDraft',
            JSON.stringify(programmeDraft)
        )
    }, [programmeDraft])

    const [selectedProgrammeId, setSelectedProgrammeId] =
        useState<number | null>(null)

    const selectedProgramme =
        visibleProgrammes.find(
            programme =>
                programme.id === selectedProgrammeId
        ) ?? null

    if (
        selectedProgrammeId !== null &&
        selectedProgramme === null
    ) {
        setSelectedProgrammeId(null)
    }

    const [selectedRefereeId, setSelectedRefereeId] =
        useState<number | null>(null)

    const selectedReferee =
        referees.find(
            referee =>
                referee.id === selectedRefereeId
        ) ?? null

    const [programmeModal, setProgrammeModal] =
        useState<ProgrammeModalState>(null)

    const programmeModalTriggerRef =
        useRef<HTMLElement | null>(null)

    function openProgrammeModal(
        modal: Exclude<
            ProgrammeModalState,
            null
        >
    ) {
        const activeElement =
            document.activeElement

        programmeModalTriggerRef.current =
            activeElement instanceof HTMLElement
                ? activeElement
                : null

        setProgrammeModal(modal)
    }

    function closeProgrammeModal() {
        setProgrammeModal(null)

        requestAnimationFrame(() => {
            programmeModalTriggerRef.current
                ?.focus()

            programmeModalTriggerRef.current =
                null
        })
    }

    const [refereeModal,setRefereeModal] =
        useState<RefereeModalState>(null)

    const refereeModalTriggerRef =
        useRef<HTMLElement | null>(null)

    const modalReferee =
        refereeModal?.mode === 'edit'
            ? referees.find(
                referee =>
                    referee.id ===
                    refereeModal.refereeId
            ) ?? null
            : null

    function openRefereeModal(
        modal: Exclude<
            RefereeModalState,
            null
        >
    ) {
        const activeElement =
            document.activeElement

        refereeModalTriggerRef.current =
            activeElement instanceof HTMLElement
                ? activeElement
                : null

        setRefereeModal(modal)
    }

    function closeRefereeModal() {
        setRefereeModal(null)

        requestAnimationFrame(() => {
            const trigger =
                refereeModalTriggerRef.current

            if (
                trigger &&
                document.contains(trigger)
            ) {
                trigger.focus()
            }

            refereeModalTriggerRef.current =
                null
        })
    }

    const [
        locationDisplayPreference,
        setLocationDisplayPreference,
    ] = useState<LocationDisplayPreference>(() => {
        const stored =
            localStorage.getItem(
                'locationDisplayPreference'
            )

        return stored === 'full' ||
            stored === 'abbreviated'
            ? stored
            : 'abbreviated'
    })

    useEffect(() => {
        localStorage.setItem(
            'locationDisplayPreference',
            locationDisplayPreference
        )
    }, [locationDisplayPreference])

    const abbreviateLocations =
        locationDisplayPreference === 'abbreviated'

    const [settingsOpen, setSettingsOpen] = useState(false)
    const settingsRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handlePointerDown(event: PointerEvent) {
            const settings = settingsRef.current

            if (
                settingsOpen &&
                settings &&
                !settings.contains(event.target as Node)
            ) {
                setSettingsOpen(false)
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') {
                return
            }

            setSettingsOpen(false)

            const activeElement = document.activeElement

            if (activeElement instanceof HTMLElement) {
                activeElement.blur()
            }
        }

        document.addEventListener('pointerdown', handlePointerDown)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener(
                'pointerdown',
                handlePointerDown
            )

            document.removeEventListener(
                'keydown',
                handleKeyDown
            )
        }
    }, [settingsOpen])

    const [showLoading, setShowLoading] =
        useState(false)

    useEffect(() => {
        if (!loading) {
            return
        }

        const timeout = setTimeout(() => {
            setShowLoading(true)
        }, 250)

        return () => clearTimeout(timeout)
    }, [loading])

    const formOpen =
        programmeModal !== null ||
        refereeModal !== null

    useEffect(() => {
        if (disconnected) {
            refreshPending.current = true
            return
        }

        if (
            completedRefreshVersion.current !==
            refreshVersion
        ) {
            refreshPending.current = true
        }

        if (
            formOpen ||
            !refreshPending.current
        ) {
            return
        }

        let disposed = false

        let retryTimer: number | undefined

        const controller =
            new AbortController()

        async function loadApplicationData() {
            try {
                const [
                    programmesResponse,
                    refereesResponse,
                ] = await Promise.all([
                    apiFetch(
                        '/api/programmes',
                        {
                            signal: controller.signal,
                            cache: 'no-store',
                        }
                    ),

                    apiFetch(
                        '/api/referees',
                        {
                            signal: controller.signal,
                            cache: 'no-store',
                        }
                    ),
                ])

                if (!programmesResponse.ok) {
                    throw new Error(
                        `Could not load programmes (${programmesResponse.status}).`
                    )
                }

                if (!refereesResponse.ok) {
                    throw new Error(
                        `Could not load referees (${refereesResponse.status}).`
                    )
                }

                const [
                    programmeData,
                    refereeData,
                ]: [
                    Programme[],
                    RefereeDetails[],
                ] = await Promise.all([
                    programmesResponse.json(),
                    refereesResponse.json(),
                ])

                if (disposed) {
                    return
                }

                setProgrammes(programmeData)

                setReferees(
                    refereeData.sort((a, b) =>
                        a.name.localeCompare(b.name)
                    )
                )

                setSelectedProgrammeId(
                    current =>
                        programmeData.some(
                            programme =>
                                programme.id === current
                        )
                            ? current
                            : null
                )

                setSelectedRefereeId(
                    current =>
                        refereeData.some(
                            referee =>
                                referee.id === current
                        )
                            ? current
                            : null
                )

                initialLoadCompleted.current = true

                completedRefreshVersion.current =
                    refreshVersion

                refreshPending.current = false

                setError(null)
            } catch (error) {
                if (disposed) {
                    return
                }

                refreshPending.current = true

                if (!initialLoadCompleted.current) {
                    setError(
                        error instanceof TypeError
                            ? 'Could not connect to the server.'
                            : error instanceof Error
                                ? error.message
                                : 'An unexpected error occurred.'
                    )
                }

                retryTimer = window.setTimeout(
                    () => void loadApplicationData(),
                    5_000
                )
            } finally {
                if (!disposed) {
                    setLoading(false)
                }
            }
        }

        void loadApplicationData()

        return () => {
            disposed = true

            controller.abort()

            window.clearTimeout(retryTimer)
        }
    }, [
        disconnected,
        formOpen,
        refreshVersion,
    ])

    if (loading) {
        return (
            <>
                {showLoading && (
                    <main className="startup-state">
                        <div className="startup-state-content">
                            <h1>
                                Postgraduate Applications
                            </h1>

                            <div
                                className="startup-loading"
                                role="status"
                            >
                                <span className="startup-loading-track">
                                    <span className="startup-loading-indicator" />
                                </span>

                                <span>
                                    Loading programmes...
                                </span>
                            </div>
                        </div>
                    </main>
                )}

                {disconnected && (
                    <ApplicationDisconnectedDialog />
                )}
            </>
        )
    }

    if (error) {
        return (
            <>
                <main className="startup-state">
                    <div className="startup-state-content">
                        <h1>Postgraduate Applications</h1>

                        <section
                            className="startup-error"
                            role="alert"
                        >
                            <h2>Could not load programmes</h2>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="neutral-action"
                                onClick={() =>
                                    window.location.reload()
                                }
                            >
                                Try again
                            </button>
                        </section>
                    </div>
                </main>

                {disconnected && (
                                    <ApplicationDisconnectedDialog />
                                )}
            </>
        )
    }

    return (
        <>
            <main
                className={
                    selectedProgramme ||
                    selectedReferee
                        ? 'app-layout details-open'
                        : 'app-layout'
                }
            >
                <div className="app-main-pane">

                    <header className="page-header">
                        <div className="page-identity">
                            <h1>
                                Postgraduate Applications
                            </h1>
                        </div>

                        <div className="page-actions">
                            <div
                                className="settings"
                                ref={settingsRef}
                            >
                                <button
                                    type="button"
                                    className="header-icon-button"
                                    onClick={() =>
                                        setSettingsOpen(current => !current)
                                    }
                                    aria-expanded={settingsOpen}
                                >
                                    <SettingsIcon className="header-icon" />
                                </button>

                                {settingsOpen && (
                                    <div className="settings-popover">
                                        <div className="settings-section">
                                            <span className="settings-section-title">
                                                Display
                                            </span>

                                            <div className="settings-option">
                                                <span>Appearance</span>

                                                <SettingsSelect
                                                    ariaLabel="Appearance"
                                                    value={themePreference}
                                                    options={themeOptions}
                                                    onChange={setThemePreference}
                                                />
                                            </div>

                                            <div className="settings-option">
                                                <span>Location names</span>

                                                <SettingsSelect
                                                    ariaLabel="Location names"
                                                    value={locationDisplayPreference}
                                                    options={locationDisplayOptions}
                                                    onChange={
                                                        setLocationDisplayPreference
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    <nav
                        className="app-navigation"
                        aria-label="Application views"
                    >
                        <div className="app-navigation-tabs">
                            <button
                                type="button"
                                className={
                                    appView === 'programmes'
                                        ? 'app-navigation-tab active'
                                        : 'app-navigation-tab'
                                }
                                aria-current={
                                    appView === 'programmes'
                                        ? 'page'
                                        : undefined
                                }
                                onClick={() => {
                                    setSelectedRefereeId(null)
                                    setAppView('programmes')
                                }}
                            >
                                Programmes
                            </button>

                            <button
                                type="button"
                                className={
                                    appView === 'referees'
                                        ? 'app-navigation-tab active'
                                        : 'app-navigation-tab'
                                }
                                aria-current={
                                    appView === 'referees'
                                        ? 'page'
                                        : undefined
                                }
                                onClick={() => {
                                    setSelectedProgrammeId(null)
                                    setAppView('referees')
                                }}
                            >
                                Referees
                            </button>
                        </div>

                        <div className="app-view-actions">
                            {appView === 'programmes' ? (
                                <button
                                    type="button"
                                    className="page-action-button"
                                    onClick={() => {
                                        openProgrammeModal({
                                            mode: 'add',
                                            draft:
                                                programmeDraft ??
                                                undefined,
                                        })
                                    }}
                                >
                                    {programmeDraft ? (
                                        <PencilIcon
                                            className="page-action-icon"
                                        />
                                    ) : (
                                        <PlusIcon
                                            className="page-action-icon"
                                        />
                                    )}

                                    {programmeDraft
                                        ? 'Edit draft'
                                        : 'Add programme'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="page-action-button"
                                    onClick={() =>
                                        openRefereeModal({
                                            mode: 'add',
                                        })
                                    }
                                >
                                    <PlusIcon
                                        className="page-action-icon"
                                    />

                                    Add referee
                                </button>
                            )}
                        </div>
                    </nav>

                    {appView === 'programmes' ? (
                        <ProgrammeTable
                            programmes={visibleProgrammes}
                            archiveVisibility={archiveVisibility}
                            onArchiveVisibilityChange={setArchiveVisibility}
                            abbreviateLocations={abbreviateLocations}
                            selectedProgrammeId={selectedProgrammeId}
                            onSelectProgramme={programme =>
                                setSelectedProgrammeId(
                                    current =>
                                        current === programme.id
                                            ? null
                                            : programme.id
                                )
                            }
                        />
                    ) : (
                        <RefereeTable
                            referees={referees}
                            selectedRefereeId={
                                selectedRefereeId
                            }
                            onSelectReferee={referee =>
                                setSelectedRefereeId(
                                    current =>
                                        current === referee.id
                                            ? null
                                            : referee.id
                                )
                            }
                        />
                    )}

                </div>

                {selectedProgramme && (
                    <ProgrammeDetailsPanel
                        programme={selectedProgramme}
                        onClose={() =>
                            setSelectedProgrammeId(null)
                        }
                        onEdit={() =>
                            openProgrammeModal({
                                mode: 'edit',
                                programme: selectedProgramme,
                            })
                        }
                    />
                )}

                {selectedReferee && (
                    <RefereeDetailsPanel
                        referee={selectedReferee}
                        onClose={() =>
                            setSelectedRefereeId(null)
                        }
                        onEdit={() =>
                            openRefereeModal({
                                mode: 'edit',
                                refereeId: selectedReferee.id,
                            })
                        }
                    />
                )}
            </main>


            {programmeModal && (
                <ProgrammeFormModal
                    key={
                        programmeModal.mode === 'edit'
                            ? `edit-${programmeModal.programme.id}`
                            : 'add'
                    }
                    mode={programmeModal.mode}
                    programme={
                        programmeModal.mode === 'edit'
                            ? programmeModal.programme
                            : undefined
                    }
                    draft={
                        programmeModal.mode === 'add'
                            ? programmeModal.draft
                            : undefined
                    }
                    referees={referees}
                    onClose={closeProgrammeModal}
                    onCreated={programme => {
                        setProgrammes(current => [
                            ...current,
                            programme,
                        ])

                        setProgrammeDraft(null)

                        setRefreshVersion(current => current + 1)
                    }}
                    onUpdated={updatedProgramme => {
                        setProgrammes(current =>
                            current.map(programme =>
                                programme.id ===
                                updatedProgramme.id
                                    ? updatedProgramme
                                    : programme
                            )
                        )

                        setRefreshVersion(current => current + 1)
                    }}
                    onDeleted={programmeId => {
                        setProgrammes(current =>
                            current.filter(
                                programme =>
                                    programme.id !==
                                    programmeId
                            )
                        )

                        setRefreshVersion(current => current + 1)
                    }}
                    onSaveDraft={values => {
                        setProgrammeDraft(values)
                    }}
                    onDiscardDraft={() => {
                        setProgrammeDraft(null)
                    }}
                />
            )}

            {refereeModal &&
                (
                    refereeModal.mode === 'add' ||
                    modalReferee
                ) && (
                <RefereeFormModal
                    key={
                        refereeModal.mode === 'edit'
                            ? `edit-referee-${refereeModal.refereeId}`
                            : 'add-referee'
                    }
                    mode={refereeModal.mode}
                    referee={
                        refereeModal.mode === 'edit'
                            ? modalReferee ?? undefined
                            : undefined
                    }
                    onClose={closeRefereeModal}
                    onCreated={referee => {
                        setReferees(current =>
                            [...current, referee]
                                .sort((a, b) =>
                                    a.name.localeCompare(
                                        b.name
                                    )
                                )
                        )

                        setRefreshVersion(current => current + 1)
                    }}
                    onUpdated={updatedReferee => {
                        setReferees(current =>
                            current
                                .map(referee =>
                                    referee.id ===
                                    updatedReferee.id
                                        ? updatedReferee
                                        : referee
                                )
                                .sort((a, b) =>
                                    a.name.localeCompare(
                                        b.name
                                    )
                                )
                        )

                        setProgrammes(current =>
                            current.map(programme => ({
                                ...programme,

                                referees:
                                    programme.referees.map(
                                        referee =>
                                            referee.id ===
                                            updatedReferee.id
                                                ? {
                                                    ...referee,
                                                    name:
                                                        updatedReferee.name,
                                                    email:
                                                        updatedReferee.email,
                                                }
                                                : referee
                                    ),
                            }))
                        )

                        setRefreshVersion(current => current + 1)
                    }}
                    onDeleted={refereeId => {
                        setReferees(current =>
                            current.filter(
                                referee =>
                                    referee.id !== refereeId
                            )
                        )

                        setProgrammes(current =>
                            current.map(programme => ({
                                ...programme,

                                referees:
                                    programme.referees.filter(
                                        referee =>
                                            referee.id !== refereeId
                                    ),
                            }))
                        )

                        setSelectedRefereeId(
                            current =>
                                current === refereeId
                                    ? null
                                    : current
                        )

                        setRefreshVersion(current => current + 1)
                    }}
                />
            )}

            {disconnected && (
                <ApplicationDisconnectedDialog />
            )}

        </>
    )
}

export default App