import './ProgrammeDetailsPanel.css'
import type { Programme } from '../types/Programme'
import { DetailRow } from '../components/DetailRow'
import { useScrollable } from '../hooks/useScrollable'
import { ArchiveIcon } from '../icons/ArchiveIcon'
import { ActiveIcon } from '../icons/ActiveIcon'
import { ExternalLinkIcon } from '../icons/ExternalLinkIcon'


function formatBoolean(value: boolean | null) {
    if (value === null) {
        return null
    }

    return value ? 'Yes' : 'No'
}

interface ProgrammeDetailsPanelProps {
    programme: Programme
    onClose: () => void
    onEdit: () => void
}

export function ProgrammeDetailsPanel({
    programme,
    onClose,
    onEdit,
}: ProgrammeDetailsPanelProps) {

    const {
        ref: panelRef,
        scrollable,
    } = useScrollable<HTMLElement>()

    const hasRequirements = Boolean(
        programme.ieltsSubmission ||
        programme.greMathRequirement ||
        programme.institutionEtsCode ||
        programme.departmentalEtsCode
    )

    const hasReferences = Boolean(
        programme.referenceCount !== null ||
        programme.referees.length > 0 ||
        programme.referenceDeadline ||
        programme.referenceSubmission ||
        programme.informationForRefereesUrl
    )

    const hasFinance = Boolean(
        programme.applicationFee ||
        programme.annualTuition ||
        programme.fundingAvailable !== null ||
        programme.fundingGuaranteed !== null
    )

    const hasApplication = Boolean(
        programme.applicationOpens ||
        programme.applicationDeadline ||
        programme.applicationPortalUrl
    )

    const links = programme.links
    const hasLinks = links.length > 0

    const notes = programme.notes?.trim()
    const hasNotes = Boolean(notes)

    const refereeNotes = programme.refereeNotes?.trim()
    const hasRefereeNotes = Boolean(refereeNotes)


    return (
       <aside
           ref={panelRef}
           className={[
               'programme-details-panel',
               scrollable ? 'is-scrollable' : '',
           ]
               .filter(Boolean)
               .join(' ')}
       >
            <div className="details-header">
                <span className="details-label">
                    Details
                </span>

                <button
                    type="button"
                    className="details-close"
                    onClick={onClose}
                >
                    Close
                </button>
            </div>

            <div className="details-identity">
                <div className="details-institution-row">
                    <div className="details-institution">
                        {programme.institutionName}
                    </div>

                    <button
                        type="button"
                        className="details-edit"
                        onClick={onEdit}
                    >
                        Edit
                    </button>
                </div>

                <div className="details-programme-name">
                    {programme.programmeName}
                </div>

                {programme.programmeLength && (
                    <div className="details-programme-length">
                        {programme.programmeLength}
                    </div>
                )}

                <div
                    className={
                        programme.archived
                            ? 'details-archive-state archived'
                            : 'details-archive-state active'
                    }
                >
                    {programme.archived ? (
                        <ArchiveIcon
                            className="details-archive-icon"
                        />
                    ) : (
                        <ActiveIcon
                            className="details-archive-icon"
                        />
                    )}

                    <span>
                        {programme.archived
                            ? 'Archived'
                            : 'Active'}
                    </span>
                </div>
            </div>

            {hasRequirements && (
                <section className="details-section">
                    <div className="details-divider" />
                    <h2>Requirements</h2>

                    <div className="programme-detail-rows">
                        <DetailRow
                            label="IELTS Submission"
                            value={programme.ieltsSubmission}
                        />

                        <DetailRow
                            label="GRE Math"
                            value={programme.greMathRequirement}
                        />

                        <DetailRow
                            label="Institution ETS code"
                            value={programme.institutionEtsCode}
                        />

                        <DetailRow
                            label="Departmental ETS code"
                            value={programme.departmentalEtsCode}
                        />
                    </div>
                </section>
            )}

            {hasReferences && (
                <section className="details-section">
                    <div className="details-divider" />
                    <h2>References</h2>

                    <div className="details-section-content">
                        <DetailRow
                            label="Required"
                            value={programme.referenceCount}
                        />

                        <DetailRow
                            label="Deadline"
                            value={programme.referenceDeadline}
                        />

                        <DetailRow
                            label="Submission"
                            value={programme.referenceSubmission}
                        />

                        {programme.informationForRefereesUrl && (
                            <div className="details-links">
                                <a
                                    href={programme.informationForRefereesUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span>Information for referees</span>

                                    <span
                                        className="details-link-icon-area"
                                        aria-hidden="true"
                                    >
                                        <ExternalLinkIcon
                                            className="details-link-icon"
                                        />
                                    </span>
                                </a>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {programme.referees.length > 0 && (
                <section className="details-section">
                    <div className="details-divider" />

                    <h2>Referees</h2>

                    <div className="details-section-content">
                        {[...programme.referees]
                            .sort(
                                (a, b) =>
                                    a.name.localeCompare(
                                        b.name
                                    )
                            )
                            .map(referee => (
                                <DetailRow
                                    key={referee.id}
                                    label={referee.name}
                                    value={
                                        referee.submitted
                                            ? 'Submitted'
                                            : 'Outstanding'
                                    }
                                />
                            ))
                        }
                    </div>
                </section>
            )}

            {hasFinance && (
                <section className="details-section">
                    <div className="details-divider" />
                    <h2>Finance</h2>

                    <div className="programme-detail-rows">
                        <DetailRow
                            label="Application fee"
                            value={programme.applicationFee}
                        />

                        <DetailRow
                            label="Annual tuition"
                            value={programme.annualTuition}
                        />

                        <DetailRow
                            label="Funding available"
                            value={formatBoolean(programme.fundingAvailable)}
                        />

                        <DetailRow
                            label="Funding guaranteed"
                            value={formatBoolean(programme.fundingGuaranteed)}
                        />
                    </div>
                </section>
            )}

            {hasApplication && (
                <section className="details-section">
                    <div className="details-divider" />

                    <h2>Application</h2>

                    <div className="details-section-content">
                        <DetailRow
                            label="Opens"
                            value={programme.applicationOpens}
                        />

                        <DetailRow
                            label="Deadline"
                            value={programme.applicationDeadline}
                        />

                        {programme.applicationPortalUrl && (
                            <div className="details-links">
                                <a
                                    href={programme.applicationPortalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span>Application portal</span>
                                    <span
                                        className="details-link-icon-area"
                                        aria-hidden="true"
                                    >
                                        <ExternalLinkIcon className="details-link-icon" />
                                    </span>
                                </a>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {hasLinks && (
                <section className="details-section">
                    <div className="details-divider" />

                    <h2>More Information</h2>

                    <div className="details-links">
                        {links.map(link => (
                            <a
                                key={link.id}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <span>
                                    {link.displayName}
                                </span>

                                <span
                                    className="details-link-icon-area"
                                    aria-hidden="true"
                                >
                                    <ExternalLinkIcon className="details-link-icon" />
                                </span>
                            </a>
                        ))}
                    </div>
                </section>
            )}

            {hasNotes && (
                <section className="details-section details-notes">
                    <div className="details-divider" />

                    <h2>Notes</h2>

                    <p>{notes}</p>
                </section>
            )}

            {hasRefereeNotes && (
                <section className="details-section details-notes">
                    <div className="details-divider" />

                    <h2>Referee Notes</h2>

                    <p>{refereeNotes}</p>
                </section>
            )}
        </aside>
    )
}