import {NotFoundException} from "@/utils/http-errors"
import DocumentItemsRepository from "@/repository/documentItems.repository"
import DocumentItemsDB from "@/models/documentItems.model"
import { documentItemsUpdatePayload} from "@/schemas/documentItems.schema"

export const allDocumentItemsService = async () => {
    const lineRaws: DocumentItemsDB[] = await DocumentItemsRepository.find({})
    return lineRaws!
}

export const getDocumentItemsService = async (id: number) => {
    const lineRaw = await DocumentItemsRepository.findOneByID(id)

    if (!lineRaw) {
        throw NotFoundException('Document items  not Found')
    }
    return lineRaw
}

export const storeDocumentItemsService = async (payload: any) => {
    const lineRaw =  await DocumentItemsRepository.save({
        ...payload
    } )

    return lineRaw!
}

export const updateDocumentItemsService = async (id: number, payload: documentItemsUpdatePayload)  =>{
    const isExistCustomer = await DocumentItemsRepository.findOneByID(id)
    if (!isExistCustomer) {
        throw new NotFoundException('Document items not Found')
    }
    const affectedRows = await DocumentItemsRepository.update({
        ...isExistCustomer,
        ...payload
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await DocumentItemsRepository.delete(id)
    return deleteOrgCount === 1
}
