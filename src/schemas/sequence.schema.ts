import * as z from 'zod'
import {idValidator} from "@/validations/commons.validator"
import {
    zDocType,
    zPadding,
    zPolicy,
    zPrefix
} from "@/validations/field.validator"

export const sequenceIndexRequestSchema = z.strictObject({
    query: z.strictObject({
            userId: idValidator.optional(),
        },
    ).optional(),
})

export const sequenceShowRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export const sequenceCreationRequestSchema = z.strictObject({
    body: z.looseObject({
        org_id: idValidator,
        doc_type: zDocType,
        prefix: zPrefix,
        suffix: zPrefix,
        padding: zPadding,
        reset_policy: zPolicy,
    }),
})

export const sequenceUpdateRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
    body: z.looseObject({
        org_id: idValidator.optional(),
        doc_type: zDocType.optional(),
        prefix: zPrefix.optional(),
        suffix: zPrefix.optional(),
        padding: zPadding.optional(),
        reset_policy: zPolicy.optional(),
        next_value: z.number().optional()
    }),
})

export const sequenceDestroyRequestSchema = z.strictObject({
    params: z.strictObject({
        id: idValidator,
    }),
})

export type sequenceCreatePayload = z.infer<typeof sequenceCreationRequestSchema>['body']
export type sequenceUpdatePayload = z.infer<typeof sequenceUpdateRequestSchema>['body']
