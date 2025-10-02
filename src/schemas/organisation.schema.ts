import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {zCountryCode, zCurrency, zNameOrg} from "@/validations/field.validator"

export const organisationIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const organisationShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const organisationCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        name: zNameOrg,
        country_code: zCountryCode,
        default_currency: zCurrency,
    }),
})

export const organisationUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.strictObject({
        name: zNameOrg,
        country_code: zCountryCode,
        default_currency: zCurrency,
    }),
})

export const organisationDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type OrganisationCreatePayload = z.infer<typeof organisationCreationRequestSchema>['body']
export type OrganisationUpdatePayload = z.infer<typeof organisationUpdateRequestSchema>['body']
