import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import DocumentItemsDB from "@/models/documentItems.model"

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
interface IDocumentItemsRepository {
    save(ligne: DocumentItemsDB): Promise<DocumentItemsDB>
    findOneByID(id: number): Promise<DocumentItemsDB| undefined>
    findOne(key: DynamicObject): Promise<DocumentItemsDB | undefined>
    update(ligne: DocumentItemsDB): Promise<number>
    find(data: DynamicObject): Promise<DocumentItemsDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class DocumentItemsRepository implements IDocumentItemsRepository {
    save(ligne: DocumentItemsDB): Promise<DocumentItemsDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO document_items (document_id, product_id, name, description, unit_id, quantity, unit_price, discount_type, discount_value, tax_rate_id, tax_rate_percent, line_total_excl, line_tax, line_total_incl, position) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [ ligne.document_id, ligne.product_id, ligne.name, ligne.description, ligne.unit_id, ligne.quantity, ligne.unit_price, ligne.discount_type, ligne.discount_value, ligne.tax_rate_id, ligne.tax_rate_percent, ligne.line_total_excl, ligne.line_tax, ligne.line_total_incl, ligne.position],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((ligne) => resolve(ligne))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<DocumentItemsDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<DocumentItemsDB[]>(
                "SELECT * FROM document_items WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<DocumentItemsDB | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<DocumentItemsDB[]>(
                `SELECT * FROM document_items WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(ligne: DocumentItemsDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE document_items SET document_id = ?, product_id = ?, name = ?, description = ?, unit_id = ?, quantity = ?, unit_price = ?, discount_type = ?, discount_value = ?, tax_rate_id = ?, tax_rate_percent = ?, line_total_excl = ?, line_tax = ?, line_total_incl = ?, position = ? WHERE id = ?",
                [ ligne.document_id, ligne.product_id, ligne.name, ligne.description, ligne.unit_id, ligne.quantity, ligne.unit_price, ligne.discount_type, ligne.discount_value, ligne.tax_rate_id, ligne.tax_rate_percent, ligne.line_total_excl, ligne.line_tax, ligne.line_total_incl, ligne.position, ligne.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<DocumentItemsDB[]> {
        let query: string = "SELECT * FROM document_items"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'document_id' || c.key === 'product_id'|| c.key === 'unit_id' || c.key === 'tax_rate_id' || c.key === 'discount_type' ) {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'name' || c.key === 'description') {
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
            dbConnection.query<DocumentItemsDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM document_items WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM document_items WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new DocumentItemsRepository()
