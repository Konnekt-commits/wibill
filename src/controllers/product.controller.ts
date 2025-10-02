import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {getOrganisationService} from "@/services/organisation.service"
import {NotFoundException} from "@/utils/http-errors"
import {allProductService, getProductService, storeProductService} from "@/services/product.service"

export const createProduct = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Products']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new Organisation',
            schema: { $ref: '#/definitions/Product'}
          }
    */
    try {
        const payload = req.body
        const {org_id} = req.body
        const isExistOrg = await getOrganisationService(org_id)

        if (!isExistOrg) {
            return new NotFoundException('Organisation not found')
        }
        const product = await storeProductService({...payload})
        res.status(201).json({
            success: true,
            product
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getProduct = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Customers']*/
    try {
        const id = +req.params.id
        const product = await getProductService(id)
        res.status(201).json({
            success: true,
            product
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const SearchProduct = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const pattern = req.query.q as string

        const user = req?.user
        let result = []
        const filter = {name: pattern, org_id: user?.org_id}
        if (!pattern || pattern.length === 0) {
            delete (filter as any).name
        }
        result = await allProductService(filter)

        res.status(200).json({
            success: true,
            result
        })
    } catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getAllProducts = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req?.user

        const result = await allProductService({org_id: user?.org_id})

        res.status(200).json({
            success: true,
            result
        })
    } catch (err: unknown ) {
        const error = err as Error
        next(error)
    }
})
