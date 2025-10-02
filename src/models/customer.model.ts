import {RowDataPacket} from "mysql2"

export default interface CustomerDB extends RowDataPacket {
    id?: number
    org_id?: number
    name?: string
    email?: string
    phone?: string
    addr_line1?: string
    addr_line2?: string
    postal_code?: string
    vat_number?: string
    city?: string
    notes?: string
    country_code: string
    is_active: boolean
    created_at: string
    updated_at: string
}

export interface Customer extends Omit<CustomerDB, 'created_at' | 'updated_at'> {
    created_at: Date
    updated_at: Date
}
