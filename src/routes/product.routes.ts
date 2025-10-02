import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {createProduct, getAllProducts, getProduct, SearchProduct} from "@/controllers/product.controller"
import {ProductCreationRequestSchema, ProductShowRequestSchema} from "@/schemas/product.schema"
import {authenticate} from "@/middleware/auth"

const router = express.Router()
router.post('/create-product', validateRequest(ProductCreationRequestSchema), createProduct)
router.get('/product/:id', validateRequest(ProductShowRequestSchema), getProduct)
router.post('/search-product', authenticate, SearchProduct)
router.get('/products', authenticate, getAllProducts)
export default router
