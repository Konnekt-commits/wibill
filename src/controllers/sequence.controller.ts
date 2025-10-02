import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {getOrganisationService} from "@/services/organisation.service"
import {NotFoundException} from "@/utils/http-errors"
import {getSequenceService, storeSequenceService} from "@/services/sequence.service"

export const createSequence = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Sequences']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new Sequence',
            schema: { $ref: '#/definitions/Sequence'}
          }
    */
    try {
        const payload = req.body
        const {org_id} = req.body
        const isExistOrg = await getOrganisationService(org_id)

        if (!isExistOrg) {
            return new NotFoundException('Organisation not found')
        }
        const sequence = await storeSequenceService({...payload})
        res.status(201).json({
            success: true,
            sequence
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getSequence = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Sequence']*/

    try {
        const id = +req.params.id
        const sequence = await getSequenceService(id)
        res.status(201).json({
            success: true,
            sequence
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
