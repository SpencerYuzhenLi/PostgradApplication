import { useEffect, useRef, useState } from 'react'
import type { Column } from '@tanstack/react-table'
import type { Programme } from '../types/Programme'
import type {
    ProgrammeArchiveVisibility,
} from '../types/ProgrammeArchiveVisibility'
import type {
    ProgrammeTableFeatures,
} from '../configs/programmeTableFeatures'

interface ColumnVisibilityControl {
    label: string
    columnIds: string[]
}

interface ProgrammeViewMenuProps {
    controls: ColumnVisibilityControl[]

    getColumns: (
        columnIds: string[]
    ) => Column<
        ProgrammeTableFeatures,
        Programme,
        unknown
    >[]

    archiveVisibility:
        ProgrammeArchiveVisibility

    onArchiveVisibilityChange: (
        visibility: ProgrammeArchiveVisibility
    ) => void
}

const archiveVisibilityOptions = [
    {
        value: 'active',
        label: 'Active only',
    },
    {
        value: 'archived',
        label: 'Archived only',
    },
    {
        value: 'all',
        label: 'All programmes',
    },
] as const

export function ProgrammeViewMenu({
    controls,
    getColumns,
    archiveVisibility,
    onArchiveVisibilityChange,
}: ProgrammeViewMenuProps) {
    const [open, setOpen] = useState(false)

    const menuRef =
        useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handlePointerDown(
            event: PointerEvent
        ) {
            const menu = menuRef.current

            if (
                open &&
                menu &&
                !menu.contains(event.target as Node)
            ) {
                setOpen(false)
            }
        }

        function handleKeyDown(
            event: KeyboardEvent
        ) {
            if (event.key === 'Escape') {
                setOpen(false)
            }
        }

        document.addEventListener(
            'pointerdown',
            handlePointerDown
        )

        document.addEventListener(
            'keydown',
            handleKeyDown
        )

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
    }, [open])

    return (
        <div
            className="column-menu"
            ref={menuRef}
        >
            <button
                type="button"
                className="column-menu-trigger"
                onClick={() =>
                    setOpen(current => !current)
                }
                aria-expanded={open}
            >
                View
            </button>

            {open && (
                <div className="column-menu-popover">
                    <div
                        className="view-menu-section"
                        role="radiogroup"
                        aria-labelledby="programme-visibility-title"
                    >
                        <span
                            id="programme-visibility-title"
                            className="view-menu-section-title"
                        >
                            Programmes
                        </span>

                        {archiveVisibilityOptions.map(option => (
                            <label
                                key={option.value}
                                className="column-menu-option"
                            >
                                <input
                                    type="radio"
                                    name="programme-archive-visibility"
                                    checked={
                                        archiveVisibility ===
                                        option.value
                                    }
                                    onChange={() =>
                                        onArchiveVisibilityChange(
                                            option.value
                                        )
                                    }
                                />

                                <span>
                                    {option.label}
                                </span>
                            </label>
                        ))}
                    </div>

                    <div
                        className="view-menu-section"
                        role="group"
                        aria-labelledby="programme-columns-title"
                    >
                        <span
                            id="programme-columns-title"
                            className="view-menu-section-title"
                        >
                            Columns
                        </span>

                        {controls.map(control => {
                            const columns =
                                getColumns(control.columnIds)

                            const visible =
                                columns.length > 0 &&
                                columns.every(
                                    column =>
                                        column.getIsVisible()
                                )

                            return (
                                <label
                                    key={control.label}
                                    className="column-menu-option"
                                >
                                    <input
                                        type="checkbox"
                                        checked={visible}
                                        onChange={event => {
                                            const nextVisible =
                                                event.target.checked

                                            columns.forEach(
                                                column =>
                                                    column.toggleVisibility(
                                                        nextVisible
                                                    )
                                            )
                                        }}
                                    />

                                    <span>
                                        {control.label}
                                    </span>
                                </label>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}