import express from 'express'
import {createOrganisation} from "@/controllers/organisation.controller"
import {validateRequest} from "@/middleware/validateRequest"
import {organisationCreationRequestSchema} from "@/schemas/organisation.schema"

const router = express.Router()
router.post('/create-organisation', validateRequest(organisationCreationRequestSchema), createOrganisation)
export default router
