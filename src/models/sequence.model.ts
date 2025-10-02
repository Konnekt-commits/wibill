import {RowDataPacket} from "mysql2"
import {DocumentTypes, ResetPolicyTypes} from "@/CustomTypes"

export default interface SequenceDB extends RowDataPacket {
    id?: number
    org_id?: number
    doc_type?: DocumentTypes
    prefix?: string
    suffix?: string
    padding?: number
    next_value?: number
    reset_policy?: ResetPolicyTypes
    last_reset?: string
}

export interface Sequence extends Omit<SequenceDB, 'last_reset'> {
    last_reset: Date
}
