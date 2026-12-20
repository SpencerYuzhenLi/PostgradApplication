import './ProgrammeTable.css'
import { useEffect, useRef, useState, useMemo } from 'react'
import {
    flexRender,
    useTable,
    type ColumnDef,
    type ColumnFiltersState,
    type SortingState,
    type FilterFn,
} from '@tanstack/react-table'
import type { Programme } from '../types/Programme'
import type { ProgrammeArchiveVisibility } from '../types/ProgrammeArchiveVisibility'
import {
    programmeTableFeatures,
    type ProgrammeTableFeatures,
} from '../configs/programmeTableFeatures'
import { ProgrammeMultiSelectFilter } from './ProgrammeMultiSelectFilter'
import { ProgrammeViewMenu } from './ProgrammeViewMenu'
import {
    tierNames,
    regionNames,
    regionAbbreviations,
    countryNames,
    countryAbbreviations,
    degreeNames,
    statusNames,
} from '../utils/displayNames'
import {
    filterControls,
    initialColumnVisibility,
    viewControls,
} from '../configs/programmeTableConfig'
import { useTableScroll } from '../hooks/useTableScroll'
import { SortIcon } from '../icons/SortIcon'
import { ChevronIcon } from '../icons/ChevronIcon'

type ProgrammeColumnVisibility =
    Record<string, boolean>

const multiSelectFilter:
    FilterFn<ProgrammeTableFeatures, Programme> = (
        row,
        columnId,
        filterValue: string[],
    ) => {
        if (filterValue.length === 0) {
            return true
        }

        const cellValue =
            row.getValue(columnId)

        return filterValue.includes(
            cellValue as string
        )
    }

const tierOrder =
    Object.keys(tierNames)

const statusOrder =
    Object.keys(statusNames)

const columns:
    ColumnDef<
        ProgrammeTableFeatures,
        Programme,
        unknown
    >[] = [
    {
        id: 'programmeIdentity',
        header: 'Programme',
        columns: [
            {
                id: 'programmeShortName',
                accessorFn: programme =>
                    programme.programmeShortName ?? undefined,
                header: 'Programme',
                sortUndefined: 'last',

                cell: info => {
                    const programme = info.row.original

                    const selected =
                        info.table.options.meta?.selectedProgrammeId
                        === programme.id

                    return (
                        <button
                            type="button"
                            className={
                                selected
                                    ? 'programme-details-trigger active'
                                    : 'programme-details-trigger'
                            }
                            onClick={() =>
                                info.table.options.meta
                                    ?.openProgrammeDetails?.(programme)
                            }
                        >
                            <span className="programme-details-name">
                                {programme.programmeShortName}
                            </span>

                            <span
                                className="programme-details-chevron-area"
                                aria-hidden="true"
                            >
                                <ChevronIcon
                                    className="programme-details-chevron"
                                    direction={
                                        selected
                                            ? 'left'
                                            : 'right'
                                    }
                                />
                            </span>
                        </button>
                    )
                }
            },
        ],
    },

    {
        id: 'programmePreference',
        header: 'Preference',
        columns: [
            {
                id: 'tier',
                accessorFn: programme =>
                    programme.tier ?? undefined,
                header: 'Tier',
                filterFn: multiSelectFilter,
                sortUndefined: 'last',
                sortDescFirst: false,

                sortFn: (rowA, rowB, columnId) => {
                    const tierA =
                        rowA.getValue<string>(columnId)

                    const tierB =
                        rowB.getValue<string>(columnId)

                    return (
                        tierOrder.indexOf(tierA) -
                        tierOrder.indexOf(tierB)
                    )
                },

                cell: info => {
                    const tier =
                        info.getValue() as Programme['tier']

                    return tier == null
                        ? ''
                        : tierNames[tier]
                },
            },
        ],
    },

    {
        header: 'Location',
        columns: [
            {
                id: 'region',
                accessorFn: programme =>
                    programme.region ?? undefined,
                header: 'Region',
                filterFn: multiSelectFilter,
                sortUndefined: 'last',

                cell: info => {
                    const region =
                        info.getValue() as Programme['region']

                    if (region === null) {
                        return ''
                    }

                    const abbreviateLocations =
                        info.table.options.meta?.abbreviateLocations

                    return abbreviateLocations
                        ? regionAbbreviations[region]
                        : regionNames[region]
                },
            },
            {
                id: 'country',
                accessorFn: programme =>
                    programme.country ?? undefined,
                header: 'Country',
                filterFn: multiSelectFilter,
                sortUndefined: 'last',

                cell: info => {
                    const country =
                        info.getValue() as Programme['country']

                    if (country === null) {
                        return ''
                    }

                    const abbreviateLocations =
                        info.table.options.meta?.abbreviateLocations

                    return abbreviateLocations
                        ? countryAbbreviations[country]
                        : countryNames[country]
                },
            },
        ],
    },


    {
        header: 'Ranking',
        columns: [
            {
                id: 'qsRanking',
                accessorFn: programme =>
                    programme.qsRanking ?? undefined,
                header: 'QS',
                sortDescFirst: false,
                sortUndefined: 'last',
            },
            {
                id: 'usNewsRanking',
                accessorFn: programme =>
                    programme.usNewsRanking ?? undefined,
                header: 'US News',
                sortDescFirst: false,
                sortUndefined: 'last',
            },
            {
                id: 'theRanking',
                accessorFn: programme =>
                    programme.theRanking ?? undefined,
                header: 'THE',
                sortDescFirst: false,
                sortUndefined: 'last',
            },
            {
                id: 'arwuRanking',
                accessorFn: programme =>
                    programme.arwuRanking ?? undefined,
                header: 'ARWU',
                sortDescFirst: false,
                sortUndefined: 'last',
            },
        ],
    },


    {
        header: 'Degree',
        columns: [
            {
                id: 'degree',
                accessorFn: programme =>
                    programme.degree ?? undefined,
                header: 'Degree',
                filterFn: multiSelectFilter,
                sortUndefined: 'last',

                cell: info => {
                    const degree = info.getValue() as Programme['degree']

                    return degree === null
                        ? ''
                        : degreeNames[degree]
                },
            },
        ],
    },

    {
        header: 'Status',
        columns: [
            {
                id: 'status',
                accessorFn: programme =>
                    programme.status ?? undefined,
                header: 'Status',
                filterFn: multiSelectFilter,
                sortUndefined: 'last',
                sortDescFirst: false,

                sortFn: (rowA, rowB, columnId) => {
                    const statusA =
                        rowA.getValue<string>(columnId)

                    const statusB =
                        rowB.getValue<string>(columnId)

                    return (
                        statusOrder.indexOf(statusA) -
                        statusOrder.indexOf(statusB)
                    )
                },

                cell: info => {
                    const status =
                        info.getValue() as Programme['status']

                    return status == null
                        ? ''
                        : statusNames[status]
                },
            },
        ],
    },


    {
        header: 'Timeline',
        columns: [
            {
                id: 'applicationOpens',
                accessorFn: programme =>
                    programme.applicationOpens ?? undefined,
                header: 'Application Opens',
                sortUndefined: 'last',
            },
            {
                id: 'applicationDeadline',
                accessorFn: programme =>
                    programme.applicationDeadline ?? undefined,
                header: 'Application Deadline',
                sortUndefined: 'last',
            },
            {
                id: 'referenceDeadline',
                accessorFn: programme =>
                    programme.referenceDeadline ?? undefined,
                header: 'Reference Deadline',
                sortUndefined: 'last',
            },
        ],
    },
]

interface StoredProgrammeTableState {
    search: string
    columnFilters: ColumnFiltersState
}

interface StoredProgrammeTablePreferences {
    sorting: SortingState
    columnVisibility: ProgrammeColumnVisibility
}

const DEFAULT_PROGRAMME_SORTING: SortingState = []

const PROGRAMME_TABLE_STATE_KEY =
    'programmeTableState'

const PROGRAMME_TABLE_PREFERENCES_KEY =
    'programmeTablePreferences'

function loadProgrammeTableState():
    StoredProgrammeTableState | null {

    const stored =
        sessionStorage.getItem(
            PROGRAMME_TABLE_STATE_KEY
        )

    if (stored === null) {
        return null
    }

    try {
        return JSON.parse(
            stored
        ) as StoredProgrammeTableState
    } catch {
        sessionStorage.removeItem(
            PROGRAMME_TABLE_STATE_KEY
        )

        return null
    }
}

function loadProgrammeTablePreferences():
    StoredProgrammeTablePreferences | null {

    const stored =
        localStorage.getItem(
            PROGRAMME_TABLE_PREFERENCES_KEY
        )

    if (stored === null) {
        return null
    }

    try {
        return JSON.parse(
            stored
        ) as StoredProgrammeTablePreferences
    } catch {
        localStorage.removeItem(
            PROGRAMME_TABLE_PREFERENCES_KEY
        )

        return null
    }
}


interface ProgrammeTableProps {
    programmes: Programme[]
    abbreviateLocations: boolean

    archiveVisibility:
        ProgrammeArchiveVisibility

    onArchiveVisibilityChange: (
        visibility: ProgrammeArchiveVisibility
    ) => void

    selectedProgrammeId: number | null
    onSelectProgramme: (programme: Programme) => void
}

export function ProgrammeTable({
    programmes,
    abbreviateLocations,
    archiveVisibility,
    onArchiveVisibilityChange,
    selectedProgrammeId,
    onSelectProgramme,
}: ProgrammeTableProps) {

    const [storedTableState] = useState(loadProgrammeTableState)
    const [storedTablePreferences] = useState(loadProgrammeTablePreferences)

    type ExpandedFindControl = 'search' | 'filter'

    const [
        expandedFindControl,
        setExpandedFindControl,
    ] = useState<ExpandedFindControl>('search')

    const [search, setSearch] =
        useState(
            storedTableState?.search ?? ''
        )

    const searchActive = search.trim() !== ''

    const [columnFilters, setColumnFilters] =
        useState<ColumnFiltersState>(
            storedTableState?.columnFilters ?? []
        )

    const filterCount =
        columnFilters.reduce(
            (count, filter) => {
                const value = filter.value

                return count +
                    (
                        Array.isArray(value)
                            ? value.length
                            : 0
                    )
            },
            0
        )

    const [sorting, setSorting] =
        useState<SortingState>(
            storedTablePreferences?.sorting ??
            DEFAULT_PROGRAMME_SORTING
        )

    const [columnVisibility, setColumnVisibility] =
        useState<ProgrammeColumnVisibility>(() => ({
            ...initialColumnVisibility,
            ...storedTablePreferences?.columnVisibility,
        }))

    useEffect(() => {
        const state: StoredProgrammeTableState = {
            search,
            columnFilters,
        }

        sessionStorage.setItem(
            PROGRAMME_TABLE_STATE_KEY,
            JSON.stringify(state)
        )
    }, [
        search,
        columnFilters,
    ])

    useEffect(() => {
        const preferences:
            StoredProgrammeTablePreferences = {
                sorting,
                columnVisibility,
            }

        localStorage.setItem(
            PROGRAMME_TABLE_PREFERENCES_KEY,
            JSON.stringify(preferences)
        )
    }, [
        sorting,
        columnVisibility,
    ])

    const [openFilter, setOpenFilter] = useState<string | null>(null)
    const searchInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
            function handleKeyDown(event: KeyboardEvent) {
                if (
                    (event.ctrlKey || event.metaKey) &&
                    event.key.toLowerCase() === 'f'
                ) {
                    event.preventDefault()

                    setExpandedFindControl(
                        'search'
                    )

                    requestAnimationFrame(() => {
                        searchInputRef.current?.focus()
                    })
                }
            }

            document.addEventListener('keydown', handleKeyDown)

            return () => {
                document.removeEventListener('keydown', handleKeyDown)
            }
        }, [])

    const orderedProgrammes = useMemo(
        () =>
            [...programmes].sort(
                (a, b) =>
                    a.programmeShortName.localeCompare(
                        b.programmeShortName
                    )
            ),
        [programmes]
    )

    const searchedProgrammes = useMemo(() => {
        const query = search.trim().toLowerCase()

        if (query === '') {
            return orderedProgrammes
        }

        return orderedProgrammes.filter(programme =>
            programme.programmeShortName
                .toLowerCase()
                .includes(query) ||

            programme.institutionName
                ?.toLowerCase()
                .includes(query) ||

            programme.programmeName
                ?.toLowerCase()
                .includes(query)
        )
    }, [orderedProgrammes, search])

    const {
        tableAreaRef,
        tableContainerRef,
        tableRef,
        horizontalScrollbarRef,
        tableWidth,
        handleHorizontalScroll,
        handlePointerDown,
        handlePointerMove,
        handlePointerEnd,
        handleKeyDown,
    } = useTableScroll({
        scrollLeftProperty:
            '--table-scroll-left',
    })

    const table = useTable({
        features: programmeTableFeatures,
        data: searchedProgrammes,
        columns,

        state: {
            columnFilters,
            sorting,
            columnVisibility,
        },

        onColumnFiltersChange:
            setColumnFilters,

        onSortingChange:
            setSorting,

        onColumnVisibilityChange:
            setColumnVisibility,

        meta: {
            abbreviateLocations,
            selectedProgrammeId,
            openProgrammeDetails: onSelectProgramme,
        },
    })



    const viewControlsRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const element = viewControlsRef.current

        if (!element) {
            return
        }

        const updateHeight = () => {
            document.documentElement.style.setProperty(
                '--view-controls-height',
                `${element.getBoundingClientRect().height}px`
            )
        }

        updateHeight()

        const observer = new ResizeObserver(updateHeight)
        observer.observe(element)

        return () => observer.disconnect()
    }, [])

    const getColumns = (ids: string[]) => ids
            .map(id => table.getColumn(id))
            .filter(column => column !== undefined)

    return (
        <div className="programme-table">
            <div
                className={
                    `programme-toolbar find-${expandedFindControl}`
                }
            >
                <div className="find-controls">
                    <div className="search">
                        <button
                            type="button"
                            className="find-group-trigger search-label"
                            onClick={() => {
                                setExpandedFindControl('search')

                                requestAnimationFrame(() => {
                                    searchInputRef.current?.focus()
                                })
                            }}
                        >
                            <span>Search</span>

                            {searchActive && (
                                <sup
                                    className="find-active-indicator"
                                    aria-label="Search active"
                                >
                                    •
                                </sup>
                            )}
                        </button>

                        <div className="search-expanded-content">
                            <input
                                ref={searchInputRef}
                                id="programme-search"
                                type="search"
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                                onKeyDown={event => {
                                    if (event.key === 'Enter') {
                                        event.preventDefault()
                                        event.currentTarget.blur()
                                    }
                                }}
                                placeholder="Institution or programme"
                                aria-label="Search programmes"
                            />
                        </div>
                    </div>

                    <div className="filters">
                        <button
                            type="button"
                            className="find-group-trigger filter-label"
                            onClick={() =>
                                setExpandedFindControl('filter')
                            }
                        >
                            <span>Filter</span>

                            {filterCount > 0 && (
                                <sup
                                    className="find-active-indicator"
                                    aria-label={`${filterCount} selected filter options`}
                                >
                                    {filterCount}
                                </sup>
                            )}
                        </button>

                        <div className="filter-expanded-content">
                            <div className="filter-controls">
                                {filterControls.map(control => {
                                    const column =
                                        table.getColumn(control.columnId)

                                    const options =
                                        abbreviateLocations &&
                                        control.abbreviatedOptions
                                            ? control.abbreviatedOptions
                                            : control.options

                                    return (
                                        <ProgrammeMultiSelectFilter
                                            key={control.columnId}
                                            label={control.label}
                                            values={
                                                (column?.getFilterValue() as string[] | undefined) ?? []
                                            }
                                            options={
                                                Object.entries(options).map(
                                                    ([value, label]) => ({
                                                        value,
                                                        label,
                                                    })
                                                )
                                            }
                                            onChange={values =>
                                                column?.setFilterValue(
                                                    values.length === 0
                                                        ? undefined
                                                        : values
                                                )
                                            }
                                            isOpen={
                                                openFilter === control.columnId
                                            }
                                            onToggle={() =>
                                                setOpenFilter(current =>
                                                    current === control.columnId
                                                        ? null
                                                        : control.columnId
                                                )
                                            }
                                            onClose={() =>
                                                setOpenFilter(null)
                                            }
                                        />
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="table-status">
                    <p className="programme-count">
                        Showing {table.getRowModel().rows.length}
                        {' / '}
                        {programmes.length}
                    </p>

                    <ProgrammeViewMenu
                        controls={viewControls}
                        getColumns={getColumns}
                        archiveVisibility={archiveVisibility}
                        onArchiveVisibilityChange={
                            onArchiveVisibilityChange
                        }
                    />
                </div>
            </div>

            <div
                className="table-area"
                ref={tableAreaRef}
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
            >

                <div
                    ref={tableContainerRef}
                    className="table-container"
                >
                    <table ref={tableRef}>
                        <thead>
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr
                                    key={headerGroup.id}
                                    className={
                                        headerGroup.depth === 0
                                            ? 'parent-header-row'
                                            : 'column-header-row'
                                    }
                                >
                                    {headerGroup.headers.map(header => (
                                        <th
                                            key={header.id}
                                            colSpan={header.colSpan}
                                            className={[
                                                headerGroup.depth === 0
                                                    ? 'parent-header-cell'
                                                    : '',

                                                header.column.id === 'programmeShortName' ||
                                                header.column.id === 'programmeIdentity'
                                                    ? 'pinned-programme'
                                                    : '',
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                        >
                                            {header.isPlaceholder ? null : (
                                                headerGroup.depth === 0 ? (
                                                    <div className="parent-header-label">
                                                        {flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext()
                                                        )}
                                                    </div>
                                                ) : (
                                                    header.column.getCanSort() ? (
                                                        <button
                                                            className="sortable-header"
                                                            onClick={
                                                                header.column.getToggleSortingHandler()
                                                            }
                                                        >
                                                            <span className="sortable-header-label">
                                                                {flexRender(
                                                                    header.column.columnDef.header,
                                                                    header.getContext()
                                                                )}
                                                            </span>

                                                            <span
                                                                className="sort-indicator-area"
                                                                aria-hidden="true"
                                                            >
                                                                <SortIcon
                                                                    className="sort-indicator"
                                                                    direction={
                                                                        header.column.getIsSorted() === 'asc'
                                                                            ? 'asc'
                                                                            : header.column.getIsSorted() === 'desc'
                                                                                ? 'desc'
                                                                                : 'none'
                                                                    }
                                                                />
                                                            </span>
                                                        </button>
                                                    ) : (
                                                        flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext()
                                                        )
                                                    )
                                                )
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}

                            <tr
                                className="header-boundary-row"
                                aria-hidden="true"
                            >
                                <th
                                    colSpan={
                                        table.getVisibleLeafColumns().length
                                    }
                                />
                            </tr>
                        </thead>

                        <tbody>
                            {table.getRowModel().rows.map(row => (
                                <tr key={row.id}>
                                    {row.getVisibleCells().map(cell => (
                                        <td
                                            key={cell.id}
                                            className={
                                                cell.column.id === 'programmeShortName'
                                                    ? 'pinned-programme'
                                                    : undefined
                                            }
                                        >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div
                    className="table-horizontal-scrollbar"
                    ref={horizontalScrollbarRef}
                    onScroll={handleHorizontalScroll}
                >
                    <div
                        className="table-horizontal-scrollbar-content"
                        style={{
                            width: `${tableWidth}px`,
                        }}
                    />
                </div>

            </div>

        </div>
    )
}