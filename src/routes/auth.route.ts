import '@/controllers/passport'
import express from 'express'
import {validateRequest} from "@/middleware/validateRequest"
import {userLoginRequestSchema} from "@/schemas/user.schema"
import {authMiddlewares, authenticate} from "@/middleware/auth"
import {login, logout, me, refresh} from "@/controllers/auth.controller"

const router = express.Router()
router.post('/login', [validateRequest(userLoginRequestSchema), authMiddlewares['local']], login)
router.get('/me', authenticate, me)
router.post('/refresh', authMiddlewares['jwt-refresh'], refresh)
router.post('/logout', authMiddlewares['jwt-refresh'], logout)

export default router
