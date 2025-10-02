import {RowDataPacket} from "mysql2"

export default interface OrganisationDB extends RowDataPacket {
    id?: number
    name?: string
    legal_name?: string
    email?: string
    phone?: string
    tax_id?: string
    vat_number?: string
    addr_line1?: string
    addr_line2?: string
    postal_code?: string
    city?: string
    country_code: string
    iban?: string
    bic?: string
    default_currency: string
    created_at: string
    updated_at: string
}

export interface Organisation extends Omit<OrganisationDB, 'created_at' | 'updated_at'> {
    created_at: Date
    updated_at: Date
}
