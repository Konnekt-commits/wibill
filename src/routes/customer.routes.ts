import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {customerCreationRequestSchema, customerShowRequestSchema} from "@/schemas/customer.schema"
import {createCustomer, getAllCustomer, getCustomer, SearchCustomer} from "@/controllers/customer.controller"
import {authenticate} from "@/middleware/auth"

const router = express.Router()
router.post('/create-customer', [validateRequest(customerCreationRequestSchema), authenticate], createCustomer)
router.get('/show-customer/:id', validateRequest(customerShowRequestSchema), getCustomer)
router.post('/search-customer', authenticate, SearchCustomer)
router.get('/customers', authenticate, getAllCustomer)
export default router
