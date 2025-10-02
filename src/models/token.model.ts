import {RowDataPacket} from "mysql2"

export default interface RefreshTokenDb extends RowDataPacket {
    id?: number
    id_user: number
    revoked_at?: string | null
    expires_at: string
    created_at: string
    updated_at: string
}

export interface RefreshToken extends Omit<RefreshTokenDb, 'revoked_at' | 'expires_at' | 'created_at' | 'updated_at'> {
    revoked_at: Date | null
    expires_at: Date
    created_at: Date
    updated_at: Date
}

export interface AtPayload {
    sub: number
    iat: number
    exp: number
}

export interface RtPayload extends AtPayload {
    jti: number
}
