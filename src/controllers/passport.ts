
import { ExtractJwt, Strategy as JwtStrategy, StrategyOptions as JwtStrategyOptions } from 'passport-jwt'
import { Strategy as LocalStrategy } from 'passport-local'
import {ACCESS_TOKEN, findUserFromCredentialsService, REFRESH_TOKEN} from "@/services/auth.service"
import passport from "passport"

import Logging from "@/librairies/logging"
import {getUserService} from "@/services/user.service"

const optsForAt: JwtStrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: ACCESS_TOKEN,
}

const optsForRt: JwtStrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: REFRESH_TOKEN,
    passReqToCallback: true,
}

passport.use('local', new LocalStrategy(
    {
        passReqToCallback: true,
        usernameField: 'email',
        session: false
    },
    async function(req, usernameRaw, password, done) {
        const email = req.body.email
        try {
            const user = await findUserFromCredentialsService(email, password)
            return done(null, user)
        } catch (e) {
            Logging.error(`eroor is: ${e}`)
            return done(null, false, { message: `Incorrect username or password: ${e}` })
        }
    },
))

passport.use('jwt', new JwtStrategy(optsForAt,  async function(jwtPayload, done) {
    try {

        const user = await getUserService(+jwtPayload.sub)
        return done(null, user)
    } catch (e) {
        Logging.error(e)
        return done(null, false)
    }
}))

passport.use('jwt-refresh', new JwtStrategy(optsForRt, async function(req, jwtPayload, done) {
    try {
        const user = await getUserService(+jwtPayload.sub)
        req.jwtPayload = jwtPayload

        return done(null, user)
    } catch (e) {
        Logging.error(`the error => ${e}`)
        return done(null, false)
    }
}))
