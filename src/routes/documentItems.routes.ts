import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {authenticate} from "@/middleware/auth"
import {documentItemsCreationRequestSchema, documentItemsShowRequestSchema} from "@/schemas/documentItems.schema"
import {createDocumentItems, getDocumentItems} from "@/controllers/documentItems.controller"

const router = express.Router()
router.post('/create-document-items', [validateRequest(documentItemsCreationRequestSchema), authenticate], createDocumentItems)
router.get('/document-items/:id', validateRequest(documentItemsShowRequestSchema), getDocumentItems)
export default router
