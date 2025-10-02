import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import RefreshTokenDb from "@/models/token.model"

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
interface ITokenRepository {
    save(token: RefreshTokenDb): Promise<RefreshTokenDb>
    findOneByID(id: number): Promise<RefreshTokenDb| undefined>
    findOne(key: DynamicObject): Promise<RefreshTokenDb | undefined>
    update(token: RefreshTokenDb): Promise<number>
    find(data: DynamicObject): Promise<RefreshTokenDb[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class TokenRepository implements ITokenRepository {
    save(token: RefreshTokenDb): Promise<RefreshTokenDb> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO token (id_user, revoked_at, expires_at, created_at, updated_at) VALUES(?,?,?,?,?)",
                [ token.id_user, token.revoked_at, token.expires_at, token.created_at, token.updated_at ],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((token) => resolve(token))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<RefreshTokenDb> {
        return new Promise((resolve, reject) => {
            dbConnection.query<RefreshTokenDb[]>(
                "SELECT * FROM token WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<RefreshTokenDb | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<RefreshTokenDb[]>(
                `SELECT * FROM token WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(token: RefreshTokenDb): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE token SET id_user = ?, revoked_at = ?, expires_at = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [ token.id_user, token.revoked_at, token.expires_at, token.created_at, token.updated_at, token.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<RefreshTokenDb[]> {
        let query: string = "SELECT * FROM token"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'id_user' || c.key === 'revoked_at'|| c.key === 'expires_at') {
                    partial = `${c.key} = ${c.value}`
                }
                if (index === 0) {
                    query+= partial
                }else{
                    query+= ` AND ${partial}`
                }
            })
        }
        return new Promise((resolve, reject) => {
            dbConnection.query<RefreshTokenDb[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM token WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM token WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new TokenRepository()
