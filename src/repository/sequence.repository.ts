import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import SequenceDB from "@/models/sequence.model"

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
interface ISequenceRepository {
    save(sequence: SequenceDB): Promise<SequenceDB>
    findOneByID(id: number): Promise<SequenceDB| undefined>
    findOne(key: DynamicObject): Promise<SequenceDB | undefined>
    update(sequence: SequenceDB): Promise<number>
    find(data: DynamicObject): Promise<SequenceDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class SequenceRepository implements ISequenceRepository {
    save(sequence: SequenceDB): Promise<SequenceDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO number_sequences (org_id, doc_type, prefix, suffix, padding, next_value, reset_policy, last_reset) VALUES(?,?,?,?,?,?,?,?)",
                [ sequence.org_id, sequence.doc_type, sequence.prefix, sequence.suffix, sequence.padding, sequence.next_value, sequence.reset_policy, sequence.last_reset],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((sequence) => resolve(sequence))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<SequenceDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<SequenceDB[]>(
                "SELECT * FROM number_sequences WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<SequenceDB | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<SequenceDB[]>(
                `SELECT * FROM number_sequences WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(sequence: SequenceDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE number_sequences SET org_id = ?, doc_type = ?, prefix = ?, suffix = ?, padding = ?, next_value = ?, reset_policy = ?, last_reset = ? WHERE id = ?",
                [ sequence.org_id, sequence.doc_type, sequence.prefix, sequence.suffix, sequence.padding, sequence.next_value, sequence.reset_policy, sequence.last_reset, sequence.id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<SequenceDB[]> {
        let query: string = "SELECT * FROM number_sequences"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'org_id' || c.key === 'doc_type'|| c.key === 'reset_policy') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'prefix' || c.key === 'suffix') {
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
            dbConnection.query<SequenceDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM number_sequences WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM number_sequences WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new SequenceRepository()
