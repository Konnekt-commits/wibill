import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {
    zCurrency,
    zDiscountType,
    zDocStatus,
    zDocType,
    zFloat,
    zNameOrg
} from "@/validations/field.validator"
import {DocumentStatus, DocumentTypes} from "@/CustomTypes"

export const documentIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const documentShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const documentCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        org_id: idValidator,
        customer_id: idValidator,
        type: zDocType.default(DocumentTypes.INVOICE),
        number: zNameOrg,
        sequence_id: idValidator,
        currency: zCurrency.default('EUR'),
        subtotal: zFloat,
        discount_type: zDiscountType,
        discount_value: zFloat,
        tax_total: zFloat,
        grand_total: zFloat,
        status: zDocStatus.default(DocumentStatus.DRAFT),
        reference_document_id: idValidator.optional()
    }),
})

export const documentUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.looseObject({
        org_id: idValidator,
        customer_id: idValidator,
        type: zDocType,
        number: zNameOrg,
        sequence_id: idValidator,
        currency: zCurrency,
        subtotal: zFloat,
        discount_type: zDiscountType,
        discount_value: zFloat,
        tax_total: zFloat,
        grand_total: zFloat,
        status: zDocStatus.default(DocumentStatus.DRAFT),
        reference_document_id: idValidator.optional()
    }),
})

export const documentDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type documentCreatePayload = z.infer<typeof documentCreationRequestSchema>['body']
export type documentUpdatePayload = z.infer<typeof documentUpdateRequestSchema>['body']
