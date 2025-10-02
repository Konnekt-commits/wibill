import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {storeOrgService} from "@/services/organisation.service"

export const createOrganisation = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Organisations']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new Organisation',
            schema: { $ref: '#/definitions/Organisation'}
          }
    */
    try {
        const payload = req.body
        const org = await storeOrgService({...payload})
        res.status(201).json({
            success: true,
            organisation: org
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
