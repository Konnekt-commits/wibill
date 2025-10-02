import {RowDataPacket} from "mysql2"
import {Roles} from "@/CustomTypes"

export default interface UserDB extends RowDataPacket {
    id?: number
    org_id?: number
    full_name?: string
    email?: string
    role: Roles
    is_active: boolean
    password_hash: string
    created_at: string
    updated_at: string
}

export interface UserWithoutHashedPassword extends Omit<UserDB, 'password_hash'> {
}

export interface User extends Omit<UserWithoutHashedPassword, 'created_at' | 'updated_at'> {
    created_at: Date
    updated_at: Date
}

export interface UserWithHashedPassword extends User {
    password_hash: string
}
