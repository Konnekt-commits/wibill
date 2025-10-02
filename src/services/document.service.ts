import {NotFoundException} from "@/utils/http-errors"
import {formatMySqlDate} from "@/helpes/date.helper"
import {parseDocument} from "@/helpes/parser.helper"
import DocumentRepository from "@/repository/document.repository"
import {documentCreatePayload, documentUpdatePayload} from "@/schemas/document.schema"
import DocumentDB, {Document} from "@/models/document.model"
import {DiscountTypes, DocumentStatus, DocumentTypes} from "@/CustomTypes"
import {getSequenceService, updateSequenceService} from "@/services/sequence.service";
import ErrorHandler from "@/utils/ErrorHandler";
import SequenceDB from "@/models/sequence.model";

export const allDocumentService = async () => {
    const customersRaw: DocumentDB[] = await DocumentRepository.find({})
    return customersRaw.map(documentRaw => parseDocument(documentRaw)!)
}

export const getDocumentService = async (id: number) => {
    const documentRaw = await DocumentRepository.findOneByID(id)

    if (!documentRaw) {
        throw NotFoundException('Document not Found')
    }
    return parseDocument(documentRaw)
}

export const storeDocumentService = async (payload: documentCreatePayload) => {
    const documentRaw =  await DocumentRepository.save({
        ...payload,
        type: payload.type ?? DocumentTypes.INVOICE,
        currency: payload.currency ?? 'EUR',
        discount_type: payload.discount_type ?? DiscountTypes.NONE,
        status: payload.status ?? DocumentStatus.DRAFT,
        issue_date: formatMySqlDate(new Date()),
        created_at: formatMySqlDate(new Date()),
        updated_at: formatMySqlDate(new Date())
    } as DocumentDB)
    const document = parseDocument(documentRaw)
    return document!
}

export const updateDocumentService = async (id: number, payload: documentUpdatePayload)  =>{
    const isExistDocument = await DocumentRepository.findOneByID(id)
    if (!isExistDocument) {
        throw new NotFoundException('Document not Found')
    }
    const affectedRows = await DocumentRepository.update({
        ...isExistDocument,
        ...payload,
        updated_at: formatMySqlDate(new Date())
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await DocumentRepository.delete(id)
    return deleteOrgCount === 1
}
export const getSequenceNumber = async (sequence_id: number) => {
     // get next number and update sequence
     const sequence = await getSequenceService(sequence_id)
     if (! sequence) {
         new ErrorHandler('Inconsistent sequence number', 500)
         return
     }
     const nu: number = sequence.next_value
     // update sequence
     const affectedSequenceRow = await updateSequenceService(sequence.id, {
         next_value: nu + 1
     })

     if (!affectedSequenceRow) {
         new ErrorHandler('Inconsistent Next number sequence', 500)
         return
     }
     return {
         nu,
         padding: +sequence.padding
     }
 }

 export const getFacturationNumber = async (created_at: Date, type: DocumentTypes, n: number, padding: number) => {
     const date = created_at
     const year = date.getUTCFullYear()
     const padded = String(n).padStart(padding, '0')
     const kind = type == DocumentTypes.INVOICE ? 'FAC' : 'AV'
     return `${kind}${year}-${padded}`

 }
