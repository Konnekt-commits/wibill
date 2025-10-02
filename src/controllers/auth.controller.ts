import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {NextFunction, Request, Response} from "express"
import {generateAuthTokens, revokeAllRefreshTokenOfUser, revokeRefreshToken} from "@/services/auth.service"
import {User} from "@/models/user.model"
import {RtPayload} from "@/models/token.model"
import {BadRequestException} from "@/utils/http-errors"
import Logging from "@/librairies/logging";

export const login = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Auth']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new User',
            schema: { $ref: '#/definitions/Login'}
          }
    */
    try {

        const user = req.user!
        const { accessToken, refreshToken } = await generateAuthTokens(user as User)

        res.status(201).json({
            success: true,
            user,
            accessToken,
            refreshToken
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const me = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Auth']*/

    try {
        const user = req.user!
        res.status(201).json({
            success: true,
            user,
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const refresh = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Auth']*/

        const user = req.user!
        const rtPayload: RtPayload = (req as any).jwtPayload

        const { accessToken, refreshToken } = await generateAuthTokens(user as User, rtPayload)
        res.status(201).json({
            success: true,
            user,
            accessToken,
            refreshToken

        })
})

export const logout = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Auth']*/

    try {
        const rtPayload: RtPayload = (req as any).jwtPayload
        await revokeRefreshToken(rtPayload.jti)
        res.status(201).json({
            success: true,
            message: 'Logged out successfully'

        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const logoutAll = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['Auth']*/

    try {
        const user = req.user as User

        const sessionCount = await revokeAllRefreshTokenOfUser(user.id)

        if (sessionCount === 0) {
            return  new BadRequestException('No active sessions to logout')
        }

        res.status(201).json({
            success: true,
            message: 'Logged out all sessions'

        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
