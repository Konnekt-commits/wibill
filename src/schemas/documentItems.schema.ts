import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {
    zAddress, zDesc,
    zEmail,
    zFloat,
    zFullName,
    zNameOrg
} from "@/validations/field.validator"
import {UnitsTypes} from "@/CustomTypes"

const ItemsSchema = z.object({
    desc: zDesc,
    name: zFullName,
    price: zFloat,
    qty: idValidator,
    unit: z.enum(UnitsTypes),
})
export const documentItemsIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const documentItemsShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const documentItemsCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        client: z.strictObject({
            address: zAddress,
            email: zEmail,
            name: zFullName,
            vat: zNameOrg
        }),
        date: z.string(),
        discount: z.number(),
        dueDays: z.number().default(8),
        items: z.array(ItemsSchema),
        notes: zDesc,
        number: idValidator
    }),
})

export const documentItemsUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.looseObject({
        client: z.strictObject({
            address: zAddress,
            email: zEmail,
            name: zFullName,
            vat: zNameOrg
        }),
        date: z.strictObject({
            date: z.date(),
            discount: z.number(),
            dueDays: z.number().default(8)
        }),
        items: z.array(ItemsSchema),
        notes: zDesc,
        number: idValidator
    }),
})

export const documentItemsDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type documentItemsCreatePayload = z.infer<typeof documentItemsCreationRequestSchema>['body']
export type documentItemsUpdatePayload = z.infer<typeof documentItemsUpdateRequestSchema>['body']
