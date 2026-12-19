import type { Referee } from './Referee'
import type { RefereeProgrammeAssignment } from './RefereeProgrammeAssignment'

export interface RefereeDetails extends Referee {
    programmes:
        RefereeProgrammeAssignment[]
}