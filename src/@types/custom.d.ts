import {User} from "@/models/user.model"

declare global {
    type AuthUser = User
    namespace Express {
        interface User extends AuthUser {
        }
    }
}
