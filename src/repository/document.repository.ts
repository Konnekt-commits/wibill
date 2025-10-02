import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import DocumentDB from "@/models/document.model"

interface DynamicObject {
    [key: string]: any; // Defines that any string key will have a value of 'any' type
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
interface IDocumentRepository {
    save(document: DocumentDB): Promise<DocumentDB>
    findOneByID(id: number): Promise<DocumentDB| undefined>
    findOne(key: DynamicObject): Promise<DocumentDB | undefined>
    update(document: DocumentDB): Promise<number>
    find(data: DynamicObject): Promise<DocumentDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class DocumentRepository implements IDocumentRepository {
    save(document: DocumentDB): Promise<DocumentDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO documents (org_id, customer_id, type, number, sequence_id, issue_date, due_date, terms_days, currency, title, notes, subtotal, discount_type, discount_value, tax_total, grand_total, status, reference_document_id, created_by, created_at, updated_at ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [ document.org_id, document.customer_id, document.type, document.number, document.sequence_id, document.issue_date, document.due_date, document.terms_days, document.currency, document.title, document.notes, document.subtotal, document.discount_type, document.discount_value, document.tax_total, document.grand_total, document.status, document.reference_document_id, document.created_by, document.created_at, document.updated_at ],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((document) => resolve(document))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<DocumentDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<DocumentDB[]>(
                "SELECT * FROM documents WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<DocumentDB | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<DocumentDB[]>(
                `SELECT * FROM documents WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(document: DocumentDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE documents SET org_id = ?, customer_id = ?, type = ?, number = ?, sequence_id = ?, issue_date = ?, due_date = ?, terms_days = ?, currency = ?, title = ?, notes = ?, subtotal = ?, discount_type = ?, discount_value = ?, tax_total = ?, grand_total = ?, status = ?, reference_document_id = ?, created_by = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [ document.org_id, document.customer_id, document.type, document.number, document.sequence_id, document.issue_date, document.due_date, document.terms_days, document.currency, document.title, document.notes, document.subtotal, document.discount_type, document.discount_value, document.tax_total, document.grand_total, document.status, document.reference_document_id, document.created_by, document.created_at, document.updated_at, document.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<DocumentDB[]> {
        let query: string = "SELECT * FROM documents"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'created_by' || c.key === 'status' || c.key === 'org_id' || c.key === 'sequence_id' || c.key === 'type' || c.key === 'discount_type') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'number' || c.key === 'title') {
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
            dbConnection.query<DocumentDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM documents WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM documents WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new DocumentRepository()
