import {RowDataPacket} from "mysql2"
import {DiscountTypes, DocumentStatus, DocumentTypes} from "@/CustomTypes"

export default interface DocumentDB extends RowDataPacket {
    id?: number
    org_id?: number
    customer_id?: number
    type?: DocumentTypes
    number?: string
    sequence_id?: number
    issue_date?: string
    due_date?: string
    terms_days?: number
    currency?: string
    title?: string
    notes: string
    subtotal: number
    discount_type: DiscountTypes
    discount_value: number
    tax_total: number
    grand_total: number
    status: DocumentStatus
    reference_document_id: number
    created_by: number
    created_at: string
    updated_at: string
}

export interface Document extends Omit<DocumentDB, 'issue_date' | 'due_date' |  'created_at' | 'updated_at'> {
    issue_date: Date,
    due_date: Date,
    created_at: Date
    updated_at: Date
}
