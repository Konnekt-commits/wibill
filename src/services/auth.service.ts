import * as argon2 from '@node-rs/argon2'
import UserDB, {User} from "@/models/user.model"
import UserRepository from "@/repository/user.repository"
import {NotFoundException, UnprocessableEntityException} from "@/utils/http-errors"
import {parseRefreshToken, parseUser} from "@/helpes/parser.helper"
import RefreshTokenDb, {RtPayload} from "@/models/token.model"
import process from "node:process"
import {convertToSeconds, formatMySqlDate} from "@/helpes/date.helper"
import TokenRepository from "@/repository/token.repository"
import tokenRepository from "@/repository/token.repository"
import jwt from "jsonwebtoken"
import Logging from "@/librairies/logging"

// interface ITokenOptions {
//     expires: Date
//     maxAge: number
//     httpOnly: boolean
//     sameSite: 'lax' | 'strict' | 'none' | undefined
//     secure?: boolean
// }

// parse environment variables to integrates with fallback values
const accessTokenExpire = parseInt(process.env.ACCESS_TOKEN_EXPIRE || '900', 10)        // 15 minutes
const refreshTokenExpire = parseInt(process.env.REFRESH_TOKEN_EXPIRE || '86400', 10)    // 1 day

export const ACCESS_TOKEN = process.env.ACCESS_TOKEN!
export const REFRESH_TOKEN = process.env.REFRESH_TOKEN!

const allTokenSettings = {
    accessToken: {
        expiresIn: accessTokenExpire,
        secret: ACCESS_TOKEN,
    },
    refreshToken: {
        expiresIn: refreshTokenExpire,
        secret: REFRESH_TOKEN,
    },
}

interface IUpsertRefreshToken {
    user_id: number,
    issueAt: Date,
    tokenExpiresAt: Date,
    oldRtPayload: RtPayload | undefined
}

const verifyPassword = (hashedPassword: string, password: string) => {
    return argon2.verify(hashedPassword, password)
}
export const findUserFromCredentialsService = async (email: string, password: string) => {
    const userRaw: UserDB | undefined = await UserRepository.findOne({email})
    Logging.log('yesss run in to fin service')
    if (!userRaw) {
        throw new NotFoundException('User not found')
    }

    const passwordMatch = await verifyPassword(userRaw.password_hash, password)
    Logging.info(passwordMatch)
    if (!passwordMatch) {
        throw new NotFoundException('User not found')
    }
    return parseUser(userRaw)
}

const generateAuthToken = async (user:User, type: 'accessToken' | 'refreshToken', iat:Date, oldRtPayload?: RtPayload) => {
    let jti: number | undefined

    const iatDate = new Date(iat)
    iatDate.setMilliseconds(0)

    const tokenSettings = allTokenSettings[type]

    const tokenExpiresIn = tokenSettings.expiresIn
    const tokenExpiresAt = new Date(iatDate)
    tokenExpiresAt.setSeconds(tokenExpiresAt.getSeconds() + tokenExpiresIn, 0)

    if (type === 'refreshToken') {
        jti = await upsertRefreshToken({
            user_id: user.id,
            issueAt: iatDate,
            tokenExpiresAt,
            oldRtPayload
        })
    }

    const iatAsDeconds = convertToSeconds(iatDate)
    const exp = convertToSeconds(tokenExpiresAt)
    const secret = tokenSettings.secret

    return jwt.sign({
        sub: user.id,
        jti,
        iat: iatAsDeconds,
        exp,
    }, secret)

}

const upsertRefreshToken = async ({user_id, issueAt, tokenExpiresAt, oldRtPayload}:IUpsertRefreshToken) => {
    let jti = oldRtPayload?.jti
    const tokenExpiresAtString = formatMySqlDate(tokenExpiresAt)
    const iatString = formatMySqlDate(issueAt)

    if (!oldRtPayload) {
        // We need to store the jti of the refresh token in the database
        const refreshTokenDB = await TokenRepository.save({
            id_user: user_id,
            expires_at: tokenExpiresAtString,
            created_at: iatString,
            updated_at: iatString
        } as RefreshTokenDb)
        jti = refreshTokenDB.id
    } else {
        const refreshTokenDB = await tokenRepository.findOneByID(jti ?? 0)
        if (!refreshTokenDB) {
            throw new NotFoundException('Invalid refresh token')
        }

        const refreshToken = parseRefreshToken(refreshTokenDB)
        if (refreshToken.revoked_at) {
            throw new UnprocessableEntityException('Refresh token revoked')
        }

        if (refreshToken.expires_at < new Date()) {
            throw new UnprocessableEntityException('Refresh token expired')
        }

        const refreshTokenDbIssuedAt = refreshToken.updated_at

        const oldRefreshTokenIssuedAt = new Date(0)
        oldRefreshTokenIssuedAt.setUTCSeconds(oldRtPayload.iat)

        // We need to check if these dates are equal because we need to make sure that the refresh token is not used
        // after it was updated in the database
        if (refreshTokenDbIssuedAt.getTime() !== oldRefreshTokenIssuedAt.getTime()) {
            throw new UnprocessableEntityException('Refresh token already consumed')
        }

        await tokenRepository.update({
            ...refreshTokenDB,
            expires_at: tokenExpiresAtString,
            updated_at: iatString
        })
    }
    return  jti!
}

 export const generateAuthTokens = async (user: User, oldRtPayload?: RtPayload):Promise<{
    accessToken: string,
    refreshToken: string
}> => {
    const now = new Date()

    const accessToken = await generateAuthToken(user, 'accessToken', now)
    const refreshToken = await generateAuthToken(user, 'refreshToken', now, oldRtPayload)

    return {accessToken, refreshToken}

}

export const revokeRefreshToken = async (jti: number) => {
    const refreshTokenDB = await tokenRepository.findOneByID(jti)

    if (!refreshTokenDB) {
        throw new NotFoundException('Refresh token not found')
    }

    const refreshToken = parseRefreshToken(refreshTokenDB)

    if (refreshToken.revoked_at) {
        throw new UnprocessableEntityException('Refresh token already revoked')
    }

    const affectedRaw = await tokenRepository.update({
        ...refreshTokenDB,
        revoked_at: formatMySqlDate(new Date())
    })

    return affectedRaw === 1
}

export const revokeAllRefreshTokenOfUser = async (user_id: number) => {
    const rfTokensRaws: RefreshTokenDb[] = await tokenRepository.find({userId: user_id})
    const revokedTokenCount = await Promise.all(
        rfTokensRaws.map(async (rt) =>{
           return  await tokenRepository.update({
                ...rt,
                revoked_at: formatMySqlDate( new Date())
            })
        })
    )
    return revokedTokenCount.reduce((accumulator, currentValue) => accumulator + currentValue, 0)
}
