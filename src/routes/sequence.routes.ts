import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {sequenceCreationRequestSchema, sequenceShowRequestSchema} from "@/schemas/sequence.schema"
import {createSequence, getSequence} from "@/controllers/sequence.controller"

const router = express.Router()
router.post('/create-sequence', validateRequest(sequenceCreationRequestSchema), createSequence)
router.get('/sequence/:id', validateRequest(sequenceShowRequestSchema), getSequence)
export default router
