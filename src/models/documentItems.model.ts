import { RowDataPacket } from "mysql2"
import { DiscountTypes } from "@/CustomTypes"

export default interface DocumentItemsDB extends RowDataPacket {
    id?: number
    document_id?: number
    product_id?: number
    name?: string
    description?: string
    unit_id?: number
    quantity?: number
    unit_price?: number
    discount_type?: DiscountTypes
    discount_value?: number
    tax_rate_id?: number
    tax_rate_percent: number
    line_total_excl: number
    line_tax: number
    line_total_incl: number
    position: number
}
