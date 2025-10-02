import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import * as process from "node:process"
import ErrorHandler from "@/utils/ErrorHandler"
import {User} from "@/models/user.model"

const emailRegexPatten = /^((?:[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~]|(?<=^|\.)"|"(?=$|\.|@)|(?<=".)[ .](?=.*")|(?<!\.)\.){1,64})(@)([A-Za-z0-9.-]*[A-Za-z0-9]\.[A-Za-z0-9]{2,})$/
const passwordRegexPatten = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

export const comparePassword = async(user: User, password: string): Promise<boolean> => {
    return await bcrypt.compare(password, user?.hash_mot_de_passe || '')
}

export const signAccessToken = (user: User) => {
    return jwt.sign({id: user.id_user}, process.env.ACCESS_TOKEN || '', {expiresIn: '15m'})
}

export const signRefreshToken = (user: User) => {
    return jwt.sign({id: user.id_user}, process.env.REFRESH_TOKEN || '', {expiresIn: '3d'})
}

export const validateRegistrationData = (data: any, update: boolean) => {
    const { nom, email,password, prenom, newPassword, oldPassword} = data

    if (!update) {
        if ( [email,nom, prenom, password].some(el => el == null || el == '') ) {
            throw new ErrorHandler(`email,nom, and password can not be nullable`, 400)

        }
    }
    if (email && !emailRegexPatten.test(email)) {
        throw new ErrorHandler('Invalid email format!', 400)
    }
    if (password && !passwordRegexPatten.test(password)) {
        throw new ErrorHandler('Invalid password format!', 400)
    }
    if (oldPassword && !passwordRegexPatten.test(oldPassword)) {
        throw new ErrorHandler('Invalid password format!', 400)
    }
    if (newPassword && !passwordRegexPatten.test(newPassword)) {
        throw new ErrorHandler('Invalid password format!', 400)
    }
}
