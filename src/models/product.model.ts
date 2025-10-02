import {RowDataPacket} from "mysql2"

export default interface ProductDB extends RowDataPacket {
    id?: number
    org_id?: number
    name?: string
    description?: string
    unit_id?: number
    net_unit_price?: number
    default_tax_rate_id?: number
    is_active?: boolean
    created_at: string
    updated_at: string
}

export interface Product extends Omit<ProductDB, 'created_at' | 'updated_at'> {
    created_at: Date
    updated_at: Date
}
