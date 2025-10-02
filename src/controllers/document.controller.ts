import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {getOrganisationService} from "@/services/organisation.service"
import {NotFoundException} from "@/utils/http-errors"
import {getDocumentService, storeDocumentService} from "@/services/document.service"

export const createDocument= CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Document']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new Document',
            schema: { $ref: '#/definitions/Document'}
          }
    */
    try {
        const payload = req.body
        const {org_id} = req.body
        const isExistOrg = await getOrganisationService(org_id)

        if (!isExistOrg) {
            return new NotFoundException('Organisation not found')
        }
        const userId = req.user!.id

        const document = await storeDocumentService({
            ...payload,
            created_by: userId
        })
        res.status(201).json({
            success: true,
            document
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getDocument = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Customers']*/

    try {
        const id = +req.params.id
        const document = await getDocumentService(id)
        res.status(201).json({
            success: true,
            document
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
