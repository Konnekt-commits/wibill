import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {registration} from "@/controllers/user.controller"
import {userRegistrationRequestSchema} from "@/schemas/user.schema"

const router = express.Router()

router.post('/registration', validateRequest(userRegistrationRequestSchema),registration)
export default router
