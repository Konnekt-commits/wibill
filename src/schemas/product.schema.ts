import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {zBool, zFloat, zNameOrg} from "@/validations/field.validator"

export const ProductIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const ProductShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const ProductCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        org_id: idValidator,
        name: zNameOrg,
        unit_id: idValidator.optional(),
        net_unit_price: zFloat,
        default_tax_rate_id: idValidator.optional(),
        is_active: zBool,
    }),
})

export const ProductUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.looseObject({
        org_id: idValidator,
        name: zNameOrg,
        unit_id: idValidator.optional(),
        net_unit_price: zFloat,
        default_tax_rate_id: idValidator.optional(),
        is_active: zBool,
    }),
})

export const ProductDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type ProductCreatePayload = z.infer<typeof ProductCreationRequestSchema>['body']
export type ProductUpdatePayload = z.infer<typeof ProductUpdateRequestSchema>['body']
