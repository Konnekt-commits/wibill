import * as express from 'express'
import * as http from 'http'
import cors from 'cors'
import * as mysql from 'mysql2'
import cookieParser from 'cookie-parser'
import swaggerUi from 'swagger-ui-express'
import {config} from './config/config'
import { ErrorMiddleware } from '@/middleware/error'
import swaggerDocument from "swagger-output.json"
import Logging from "@/librairies/logging"
import organisationRoutes from "@/routes/organisation.routes"
import userRoute from "@/routes/user.route"
import authRoute from "@/routes/auth.route"
import customerRoutes from "@/routes/customer.routes"
import productRoutes from "@/routes/product.routes"
import sequenceRoutes from "@/routes/sequence.routes"
import documentRoutes from "@/routes/document.routes"
import documentItemsRoutes from "@/routes/documentItems.routes"

//cloudinary config

const router = express()

/**
 * connect to mysql
 */
const connection = mysql.createConnection({
    host: config.mysql.HOST,
    user: config.mysql.USER,
    password: config.mysql.PASSWORD,
    database: config.mysql.DB
})
connection.connect((error) => {
    if (error) {
        Logging.error('Unable to connect to database')
        Logging.error(error as object)
    }
    Logging.info(`connected to mysql database as id ${connection.threadId}`)
    StartServer()
    redisClient()
})

/**
 * Redis connection
 * @returns  the url redis connection
 */
const redisClient = () => {
    if (config.redis_conf.url) {
        Logging.info('Redis Connected')
        return config.redis_conf.url
    }
    throw new Error('Redis Connection Failed')
}

/**
 * Only start the server if Mongo is connected
 */
const StartServer = () => {
    router.use((req, res, next) => {
        /** Log the request */
        Logging.info(`Incoming -> Method: [${ req.method }] - Url: [${ req.url }] - IP:[${ req.socket.remoteAddress?.toString() }]`)

        res.on('finish', () => {
            /** Log the response */
            Logging.info(`Incoming -> Method: [${ req.method }]
            - Url: [${ req.url }]
            - IP: [${ req.socket.remoteAddress?.toString() }]
            - Status: [${ res.statusCode.toString() }]`)
        })
        next()
    })
    router.use(express.urlencoded({ extended: true }))

    /** body parser */
    router.use(express.json({limit: '50mb'}))

    /** cookie parser */
    router.use(cookieParser())

    /** cors => cross-origin resource sharing */
    router.use(cors({
        origin: true,
        credentials: true
    }))

    /** Rules of our Api */
    router.use((req, res, next) => {
        res.header('Access-Control-Allow-Origin', '*')
        res.header('Access-Control-Allow-Headers', 'Origin, X-requested-With, Content-type,' +
            'Accept, Authorization')
        if (req.method === 'OPTIONS') {
            res.header('Access-Control-Allow-Methods','PUT, POST, PATCH, DELETE, GET')
            res.status(200).json({})
        }
        next()
    })
    /** routes */
    router.use('/api/v1', organisationRoutes)
    router.use('/api/v1', userRoute)
    router.use('/api/v1', authRoute)
    router.use('/api/v1', customerRoutes)
    router.use('/api/v1', productRoutes)
    router.use('/api/v1', sequenceRoutes)
    router.use('/api/v1', documentRoutes)
    router.use('/api/v1', documentItemsRoutes)

    /* doc swagger route*/
    router.use('/api-docs', swaggerUi.serve)
    router.get('/api-docs', swaggerUi.setup(swaggerDocument))

    /** healthCheck */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    router.get('/ping',(req, res, next) => {
        const param = req.body
        res.status(200).json({ message: `pong: ${param}` })
        return
    })

    /** Error handling */
    router.use((req,res,next) => {
        const error = new Error('not found')
        Logging.error(error)
        res.status(404).json({ message: error.message })
        next()
        return
    })

    router.use(ErrorMiddleware)
    // router.use(ErrorMiddleware)
    http.createServer(router).listen(config.server.port, () => {
        Logging.info(`
    Server is running on port ${ config.server.port.toString() }.`)
    })
}
