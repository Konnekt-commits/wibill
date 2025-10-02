import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {zBool, zCountryCode, zEmail, zLegalName, zNameOrg} from "@/validations/field.validator"

export const customerIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const customerShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const customerCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        name: zLegalName,
        email: zEmail,
        vat: z.number(),
        address: z.string()
    }),
})

export const customerUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.strictObject({
        name: zNameOrg,
        country_code: zCountryCode,
        org_id: idValidator,
        is_active: zBool
    }),
})

export const customerDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type customerCreatePayload = z.infer<typeof customerCreationRequestSchema>['body']
export type customerUpdatePayload = z.infer<typeof customerUpdateRequestSchema>['body']
