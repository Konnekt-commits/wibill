import {NotFoundException} from "@/utils/http-errors"
import {formatMySqlDate} from "@/helpes/date.helper"
import CustomerRepository from "@/repository/customer.repository"
import {parseCustomer} from "@/helpes/parser.helper"
import CustomerDB from "@/models/customer.model"
import { customerUpdatePayload } from "@/schemas/customer.schema"

interface IFilter {
    email?: string,
    name?: string,
    org_id?: number
}
export const allCustomerService = async (filter:IFilter) => {
    const customersRaw: CustomerDB[] = await CustomerRepository.find(filter)
    return customersRaw.map(customerRaw => parseCustomer(customerRaw)!)
}

export const getCustomerService = async (id: number) => {
    const customerRaw = await CustomerRepository.findOneByID(id)

    if (!customerRaw) {
        throw NotFoundException('Customer not Found')
    }
    return parseCustomer(customerRaw)
}

export const storeCustomerService = async (payload: any) => {
    const customerRaw =  await CustomerRepository.save({
        ...payload,
        created_at: formatMySqlDate(new Date()),
        updated_at: formatMySqlDate(new Date())
    } as CustomerDB)
    const customer = parseCustomer(customerRaw)
    return customer!
}

export const updateCustomerService = async (id: number, payload: customerUpdatePayload)  =>{
    const isExistCustomer = await CustomerRepository.findOneByID(id)
    if (!isExistCustomer) {
        throw new NotFoundException('Customer not Found')
    }
    const affectedRows = await CustomerRepository.update({
        ...isExistCustomer,
        ...payload,
        updated_at: formatMySqlDate(new Date())
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await CustomerRepository.delete(id)
    return deleteOrgCount === 1
}
