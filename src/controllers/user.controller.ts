import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {saveUserService} from "@/services/user.service"

export const registration = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Users']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new User',
            schema: { $ref: '#/definitions/User'}
          }
    */
    try {
        const payload = req.body
        const user = await saveUserService({...payload})
        res.status(201).json({
            success: true,
            user
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
