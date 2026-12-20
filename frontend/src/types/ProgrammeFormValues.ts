import type {
    Tier,
    Degree,
    Region,
    Country,
    Status,
    Programme,
} from './Programme'


export type ProgrammeRefereeStatus =
    | 'UNASSIGNED'
    | 'OUTSTANDING'
    | 'SUBMITTED'

export interface ProgrammeRefereeFormValue {
    refereeId: number
    status: ProgrammeRefereeStatus
}

function sortRefereeAssignments(
    assignments:
        ProgrammeRefereeFormValue[]
) {
    return [...assignments].sort(
        (a, b) =>
            a.refereeId -
            b.refereeId
    )
}

export interface ProgrammeLinkFormValue {
    id: number | null
    displayName: string
    url: string
}

export interface ProgrammeFormValues {
    programmeShortName: string
    institutionName: string
    programmeName: string
    tier: Tier | null
    programmeLength: string
    degree: Degree | null

    region: Region | null
    country: Country | null

    qsRanking: string
    usNewsRanking: string
    theRanking: string
    arwuRanking: string

    status: Status | null
    applicationOpens: string
    applicationDeadline: string
    applicationPortalUrl: string

    ieltsSubmission: string
    greMathRequirement: string
    institutionEtsCode: string
    departmentalEtsCode: string

    referenceCount: string
    referenceDeadline: string
    referenceSubmission: string
    informationForRefereesUrl: string
    refereeNotes: string

    refereeAssignments: ProgrammeRefereeFormValue[]

    applicationFee: string
    annualTuition: string
    fundingAvailable: boolean | null
    fundingGuaranteed: boolean | null

    links: ProgrammeLinkFormValue[]

    notes: string
}

export function getProgrammeFormValues(
    programme?: Programme
): ProgrammeFormValues {
    return {
        programmeShortName:
            programme?.programmeShortName ?? '',

        institutionName:
            programme?.institutionName ?? '',

        programmeName:
            programme?.programmeName ?? '',

        tier:
            programme?.tier ?? null,

        programmeLength:
            programme?.programmeLength ?? '',

        degree:
            programme?.degree ?? null,

        region:
            programme?.region ?? null,

        country:
            programme?.country ?? null,

        qsRanking:
            programme?.qsRanking?.toString() ?? '',

        usNewsRanking:
            programme?.usNewsRanking?.toString() ?? '',

        theRanking:
            programme?.theRanking?.toString() ?? '',

        arwuRanking:
            programme?.arwuRanking?.toString() ?? '',

        status:
            programme?.status ?? null,

        applicationOpens:
            programme?.applicationOpens ?? '',

        applicationDeadline:
            programme?.applicationDeadline ?? '',

        applicationPortalUrl:
            programme?.applicationPortalUrl ?? '',

        ieltsSubmission:
            programme?.ieltsSubmission ?? '',

        greMathRequirement:
            programme?.greMathRequirement ?? '',

        institutionEtsCode:
            programme?.institutionEtsCode ?? '',

        departmentalEtsCode:
            programme?.departmentalEtsCode ?? '',

        referenceCount:
            programme?.referenceCount?.toString() ?? '',

        referenceDeadline:
            programme?.referenceDeadline ?? '',

        referenceSubmission:
            programme?.referenceSubmission ?? '',

        informationForRefereesUrl:
            programme?.informationForRefereesUrl ?? '',

        refereeNotes:
            programme?.refereeNotes ?? '',

        refereeAssignments:
            programme
                ? sortRefereeAssignments(
                    programme.referees.map(
                        referee => ({
                            refereeId:
                                referee.id,

                            status:
                                referee.submitted
                                    ? 'SUBMITTED'
                                    : 'OUTSTANDING',
                        })
                    )
                )
                : [],

        applicationFee:
            programme?.applicationFee ?? '',

        annualTuition:
            programme?.annualTuition ?? '',

        fundingAvailable:
            programme?.fundingAvailable ?? null,

        fundingGuaranteed:
            programme?.fundingGuaranteed ?? null,

        links: programme
            ? programme.links.map(link => ({
                ...link,
            }))
            : [],

        notes:
            programme?.notes ?? '',
    }
}