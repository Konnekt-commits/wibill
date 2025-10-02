import OrganisationDB from "@/models/organisation.model"
import OrganisationRepository from "@/repository/organisation.repository"
import {parseOrganisation} from "@/helpes/parser.helper"
import {NotFoundException} from "@/utils/http-errors"
import {OrganisationCreatePayload, OrganisationUpdatePayload} from "@/schemas/organisation.schema"
import {formatMySqlDate} from "@/helpes/date.helper"

export const allOrganisationService = async () => {
    const orgsRaw: OrganisationDB[] = await OrganisationRepository.find({})
    return orgsRaw.map(orgRaw => parseOrganisation(orgRaw)!)
}

export const getOrganisationService = async (id: number) => {
    const orgRaw = await OrganisationRepository.findOneByID(id)

    if (!orgRaw) {
        throw NotFoundException('Organisation not Found')
    }
    return parseOrganisation(orgRaw)
}

export const storeOrgService = async (payload: OrganisationCreatePayload) => {
    const orgRaw =  await OrganisationRepository.save({
        ...payload,
        created_at: formatMySqlDate(new Date()),
        updated_at: formatMySqlDate(new Date())
    } as OrganisationDB)
    const org = parseOrganisation(orgRaw)
    return org!
}

export const updateOrgService = async (id: number, payload: OrganisationUpdatePayload)  =>{
    const isExistOrg = await OrganisationRepository.findOneByID(id)
    if (!isExistOrg) {
        throw new NotFoundException('Organisation not Found')
    }
    const affectedRows = await OrganisationRepository.update({
        ...isExistOrg,
        ...payload,
        updated_at: formatMySqlDate(new Date())
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await OrganisationRepository.delete(id)
    return deleteOrgCount === 1
}
