import * as z from 'zod'
import {zEmail, zFullName, zPassword, zRole} from "@/validations/field.validator"
import {idValidator} from "@/validations/commons.validator"

export const userShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})
export const userRegistrationRequestSchema = z.strictObject({
    body: z.looseObject({
        full_name: zFullName,
        password: zPassword,
        email: zEmail,
        org_id: idValidator,
        role: zRole.optional(), // You probably want to remove this line in a real project and set the role in the backend
    })
})

export const userUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.looseObject({
        full_name: zFullName,
        password: zPassword,
        email: zEmail,
        org_id: idValidator,
        role: zRole.optional(), // You probably want to remove this line in a real project and set the role in the backend
    })
})

export const userLoginRequestSchema = z.strictObject({
    body: z.strictObject({
        email: zEmail,
        password: zPassword,
    }),
})

export const userDestroyRequestSchema = userShowRequestSchema

export type UserRegistrationPayload = z.infer<typeof userRegistrationRequestSchema>['body']
export type UserUpdatePayload = z.infer<typeof userUpdateRequestSchema>['body']
