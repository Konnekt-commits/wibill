import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {createDocument, getDocument} from "@/controllers/document.controller"
import {documentCreationRequestSchema, documentShowRequestSchema} from "@/schemas/document.schema"
import {authenticate} from "@/middleware/auth"

const router = express.Router()
router.post('/create-document', [validateRequest(documentCreationRequestSchema), authenticate], createDocument)
router.get('/document/:id', validateRequest(documentShowRequestSchema), getDocument)
export default router
