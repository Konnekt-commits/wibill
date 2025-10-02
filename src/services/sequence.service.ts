import {NotFoundException} from "@/utils/http-errors"
import {formatMySqlDate} from "@/helpes/date.helper"
import {parseSequence} from "@/helpes/parser.helper"
import SequenceRepository from "@/repository/sequence.repository"
import SequenceDB from "@/models/sequence.model"
import {sequenceCreatePayload, sequenceUpdatePayload} from "@/schemas/sequence.schema"
import {DocumentTypes, ResetPolicyTypes} from "@/CustomTypes"

export const allSequenceService = async () => {
    const customersRaw: SequenceDB[] = await SequenceRepository.find({})
    return customersRaw.map(sequenceRaw => parseSequence(sequenceRaw)!)
}

export const getSequenceService = async (id: number) => {
    const sequenceRaw = await SequenceRepository.findOneByID(id)

    if (!sequenceRaw) {
        throw NotFoundException('Customer not Found')
    }
    return parseSequence(sequenceRaw)
}

export const storeSequenceService = async (payload:sequenceCreatePayload ) => {
    const sequenceRaw =  await SequenceRepository.save({
        ...payload,
        doc_type: payload.doc_type ? payload.doc_type : DocumentTypes.INVOICE,
        reset_policy: payload.reset_policy ?? ResetPolicyTypes.YEAR
    } as SequenceDB)
    const sequence = parseSequence(sequenceRaw)
    return sequence!
}

export const updateSequenceService = async (id: number, payload: sequenceUpdatePayload)  =>{
    const isExistSequence = await SequenceRepository.findOneByID(id)
    if (!isExistSequence) {
        throw new NotFoundException('Customer not Found')
    }
    const affectedRows = await SequenceRepository.update({
        ...isExistSequence,
        ...payload,
        last_reset: formatMySqlDate(new Date())
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await SequenceRepository.delete(id)
    return deleteOrgCount === 1
}
