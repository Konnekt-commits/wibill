import * as z from 'zod'

export const idValidator = z.preprocess((id) => Number(id), z.number().int().positive())
