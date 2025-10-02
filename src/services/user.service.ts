import * as argon2 from '@node-rs/argon2'
import {Roles} from "@/CustomTypes"
import UserDB, {UserWithoutHashedPassword} from "@/models/user.model"
import userRepository from "@/repository/user.repository"
import {parseUser} from "@/helpes/parser.helper"
import UserRepository from "@/repository/user.repository"
import {NotFoundException} from "@/utils/http-errors"
import {UserRegistrationPayload, UserUpdatePayload} from "@/schemas/user.schema"
import {formatMySqlDate} from "@/helpes/date.helper"
import Logging from "@/librairies/logging"

const prepareUserPayload = async (payloadRaw: UserUpdatePayload) => {
    const full_name = (payloadRaw.full_name as string)?.toLocaleLowerCase('en')
    const email = payloadRaw.email
    const org_id = payloadRaw.org_id
    const is_active = payloadRaw.is_active ? payloadRaw.is_active as boolean : false
    const role = payloadRaw.role ? payloadRaw.role : Roles.READONLY
    const password = payloadRaw.password
    const password_hash = password ? await argon2.hash(password) : undefined

    const userPayload = {
        full_name,
        email,
        org_id,
        is_active,
        role,
        password_hash
    }

    Object.keys(userPayload).forEach((key) => {
        const _key = key as keyof typeof userPayload
        if (userPayload[_key] == null || userPayload[_key] === undefined) {
            delete userPayload[_key]
        }
    })

    return userPayload
}

export const allUserService = async ({role}: {role?: Roles}) => {
    let filter = {}
    if (role) {
        filter = {role: role}
    }
    const usersRaw: UserWithoutHashedPassword[] = await userRepository.find(filter)
    return usersRaw.map(userRaw => parseUser(userRaw))
}

export const getUserService = async (id: number) => {
    const userRaw = await UserRepository.findOneByID(id)
    if (!userRaw) {
        throw new NotFoundException('User not found Repository')
    }
    return parseUser(userRaw)
}

export const saveUserService = async (payloadRaw: UserRegistrationPayload) => {
    const payload = await prepareUserPayload(payloadRaw)

    const p = {
        ...payload,
        created_at: formatMySqlDate(new Date()),
        updated_at: formatMySqlDate(new Date())
    }
    Logging.info(p)
    const userRaw = await UserRepository.save(p as UserDB)
    return parseUser(userRaw)
}

export const updateUserService = async (id: number, payloadRaw: UserUpdatePayload) => {
    const payload = await prepareUserPayload(payloadRaw)

    const isExistUser = await UserRepository.findOneByID(id)

    if (!isExistUser) {
        throw new NotFoundException('User not found')
    }

    const affectedRow = await userRepository.update({
        ... isExistUser,
        ...payload,
        updated_at: formatMySqlDate( new Date())
    } as UserDB)

    return affectedRow === 1
}

export const deleteUserService = async (id: number) => {
    const deleteUserCount = await userRepository.delete(id)
    return deleteUserCount === 1
}
