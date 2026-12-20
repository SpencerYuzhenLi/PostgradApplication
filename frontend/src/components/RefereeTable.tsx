import './RefereeTable.css'
import type { RefereeDetails } from '../types/RefereeDetails'
import { useTableScroll } from '../hooks/useTableScroll'
import { ChevronIcon } from '../icons/ChevronIcon'

interface RefereeTableProps {
    referees: RefereeDetails[]
    selectedRefereeId: number | null

    onSelectReferee:
        (referee: RefereeDetails) => void
}

export function RefereeTable({
    referees,
    selectedRefereeId,
    onSelectReferee,
}: RefereeTableProps) {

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
            '--referee-table-scroll-left',
    })

    return (
        <div className="referee-table">
            <div
                ref={tableAreaRef}
                className="referee-table-area"
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
            >
                <div
                    ref={tableContainerRef}
                    className="referee-table-container"
                >
                    <table ref={tableRef}>
                        <colgroup>
                            <col className="referee-name-column" />
                            <col />
                            <col />
                            <col />
                        </colgroup>

                        <thead>
                            <tr>
                                <th className="referee-pinned">
                                    Referee
                                </th>

                                <th>
                                    Email
                                </th>

                                <th className="referee-reference-count">
                                    Active references
                                </th>

                                <th className="referee-reference-count">
                                    Archived references
                                </th>
                            </tr>

                            <tr
                                className="referee-header-boundary"
                                aria-hidden="true"
                            >
                                <th colSpan={4} />
                            </tr>
                        </thead>

                        <tbody>
                            {referees.map(
                                referee => {
                                    const activeProgrammes =
                                        referee.programmes.filter(
                                            programme =>
                                                !programme.archived
                                        )

                                    const archivedProgrammes =
                                        referee.programmes.filter(
                                            programme =>
                                                programme.archived
                                        )

                                    const activeSubmittedCount =
                                        activeProgrammes.filter(
                                            programme =>
                                                programme.submitted
                                        ).length

                                    const archivedSubmittedCount =
                                        archivedProgrammes.filter(
                                            programme =>
                                                programme.submitted
                                        ).length

                                    return (
                                        <tr
                                            key={
                                                referee.id
                                            }
                                        >
                                            <td className="referee-pinned">
                                                <button
                                                    type="button"
                                                    className={
                                                        selectedRefereeId === referee.id
                                                            ? 'referee-details-trigger active'
                                                            : 'referee-details-trigger'
                                                    }
                                                    onClick={() =>
                                                        onSelectReferee(referee)
                                                    }
                                                >
                                                    <span className="referee-table-details-name">
                                                        {referee.name}
                                                    </span>

                                                    <span
                                                        className="referee-details-chevron-area"
                                                        aria-hidden="true"
                                                    >
                                                        <ChevronIcon
                                                            className="referee-details-chevron"
                                                            direction={
                                                                selectedRefereeId === referee.id
                                                                    ? 'left'
                                                                    : 'right'
                                                            }
                                                        />
                                                    </span>
                                                </button>
                                            </td>

                                            <td>
                                                {
                                                    referee.email ??
                                                    ''
                                                }
                                            </td>

                                            <td className="referee-reference-count">
                                                {activeSubmittedCount}
                                                {' / '}
                                                {activeProgrammes.length}
                                            </td>

                                            <td className="referee-reference-count">
                                                {archivedSubmittedCount}
                                                {' / '}
                                                {archivedProgrammes.length}
                                            </td>
                                        </tr>
                                    )
                                }
                            )}
                        </tbody>
                    </table>
                </div>

                <div
                    ref={
                        horizontalScrollbarRef
                    }
                    className="referee-horizontal-scrollbar"
                    onScroll={
                        handleHorizontalScroll
                    }
                >
                    <div
                        className="referee-horizontal-scrollbar-content"
                        style={{
                            width:
                                `${tableWidth}px`,
                        }}
                    />
                </div>
            </div>
        </div>
    )
}