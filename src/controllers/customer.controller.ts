import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {
    allCustomerService,
    getCustomerService,
    storeCustomerService,
} from "@/services/customer.service"
import {getOrganisationService} from "@/services/organisation.service"
import {NotFoundException} from "@/utils/http-errors"
import CustomerRepository from "@/repository/customer.repository"
import {formatMySqlDate} from "@/helpes/date.helper"
import CustomerDB from "@/models/customer.model"
import Logging from "@/librairies/logging"

export const createCustomer = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Customers']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new Organisation',
            schema: { $ref: '#/definitions/Customer'}
          }
    */
    try {
        const bodyData = req.body
        const {org_id} = req.body

        const user = req.user

        if (org_id) {
            const isExistOrg = await getOrganisationService(org_id)

            if (!isExistOrg) {
                return new NotFoundException('Organisation not found')
            }
        }
        const payload = {
            org_id: org_id ?? user?.org_id,
            name: bodyData.name,
            email: bodyData.email,
            vat_number: bodyData.vat,
            addr_line1: bodyData.address,
            country_code: 'FR',
            is_active: true
        }
        Logging.log(payload)

        const isCustomerExist = await CustomerRepository.findOne({org_id: payload.org_id,email: payload.email})
        Logging.log(isCustomerExist)
        if (!isCustomerExist) {
            Logging.log('custmer not exist')
            const customer = await storeCustomerService({...payload})
            res.status(201).json({
                success: true,
                customer
            })
        }
        Logging.log(isCustomerExist)
        const affectedRaw = await CustomerRepository.update({
            ...isCustomerExist,
            ...payload,
            updated_at: formatMySqlDate(new Date())
        } as unknown as CustomerDB)

        if (affectedRaw !== 1) {
            return new NotFoundException('update have some problem ')
        }

        res.status(201).json({
            status: true,
            message: "Customer update success fully"
        })

    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getCustomer = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Customers']*/

    try {
        const id = +req.params.id
        const customer = await getCustomerService(id)
        res.status(201).json({
            success: true,
            customer
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const SearchCustomer = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const pattern = req.query.q as string

        const user = req?.user
        let result = []
        const filter : {name?: string, email?: string, org_id?: number} = {name: pattern, org_id: user?.org_id}
        if (!pattern || pattern.length === 0) {
            delete filter.name
        }
        result = await allCustomerService(filter)
        if(!result || result.length === 0) {
            filter.email = pattern
            delete filter.name
            result = await allCustomerService(filter)
        }
        res.status(200).json({
            success: true,
            result
        })
    } catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getAllCustomer = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const user = req?.user

    const result = await allCustomerService({ org_id: user?.org_id})
    res.status(200).json({
        success: true,
        result
    })
})
