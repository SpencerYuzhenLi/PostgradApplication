import type { RefereeDetails } from './RefereeDetails'

export interface RefereeFormValues {
    name: string
    email: string
}

export function getRefereeFormValues(
    referee?: RefereeDetails
): RefereeFormValues {
    return {
        name: referee?.name ?? '',
        email: referee?.email ?? '',
    }
}