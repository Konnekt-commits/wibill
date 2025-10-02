import dbConnection from "@/repository/db"
import UserDB from "@/models/user.model"
import {ResultSetHeader} from "mysql2"

interface DynamicObject {
    [key: string]: any // Defines that any string key will have a value of 'any' type
}
const processDynamicData = (data: DynamicObject) => {
    const arrayKeyValue = []
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            arrayKeyValue.push({key:key, value: data[key]})
            // console.log(`Key: ${key}, Value: ${data[key]}`)
        }
    }
    return arrayKeyValue
}

interface IUserRepository {
    save(user: UserDB): Promise<UserDB>
    findOneByID(id: number): Promise<UserDB| undefined>
    findOne(key: DynamicObject): Promise<UserDB | undefined>
    update(user: UserDB): Promise<number>
    find(data: DynamicObject): Promise<UserDB[]>
    delete(id: number): Promise<number>
    // find(searchParams: SearchParam): Promise<User[]>
}

class UserRepository implements IUserRepository {
    save(user: UserDB): Promise<UserDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO users (org_id, full_name, email, role, is_active, password_hash, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?)",
                [user.org_id, user.full_name, user.email, user.role, user.is_active, user.password_hash, user.created_at, user.updated_at],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((user) => resolve(user))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<UserDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<UserDB[]>(
                "SELECT * FROM users WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    find(data: DynamicObject): Promise<UserDB[]> {
        let query: string = "SELECT * FROM users"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'org_id' || c.key === 'is_active'|| c.key === 'role') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'full_name') {
                    partial = `LOWER(${c.key}) LIKE '%${c.value}%'`
                }
                if (index === 0) {
                    query+= partial
                }else{
                    query+= ` AND ${partial}`
                }
            })
        }
        return new Promise((resolve, reject) => {
            dbConnection.query<UserDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    findOne(data: DynamicObject): Promise<UserDB | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<UserDB[]>(
                `SELECT * FROM users WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(user: UserDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE users SET org_id = ?, full_name = ?, email = ?, role = ?, is_active = ?, password_hash = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [user.org_id, user.full_name, user.email, user.role, user.is_active, user.password_hash, user.created_at, user.updated_at, user.id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM users WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
}

export default new UserRepository()
