import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import OrganisationDB from "@/models/organisation.model"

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
interface IOrganisationRepository {
    save(org: OrganisationDB): Promise<OrganisationDB>
    findOneByID(id: number): Promise<OrganisationDB| undefined>
    findOne(key: DynamicObject): Promise<OrganisationDB | undefined>
    update(org: OrganisationDB): Promise<number>
    find(data: DynamicObject): Promise<OrganisationDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class OrganisationRepository implements IOrganisationRepository {
    save(org: OrganisationDB): Promise<OrganisationDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO orgs (name, legal_name, email, phone, tax_id, vat_number, addr_line1, addr_line2, postal_code, city, country_code, iban, bic, default_currency, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [ org.name, org.legal_name, org.email, org.phone, org.tax_id, org.vat_number, org.addr_line1, org.addr_line2, org.postal_code, org.city, org.country_code, org.iban, org.bic, org.default_currency, org.created_at, org.updated_at ],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((org) => resolve(org))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<OrganisationDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<OrganisationDB[]>(
                "SELECT * FROM orgs WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<OrganisationDB | undefined> {
        const q = processDynamicData(data)[0]
        return new Promise((resolve, reject) => {
            dbConnection.query<OrganisationDB[]>(
                `SELECT * FROM orgs WHERE ${q.key} = ?`,
                [q.value],
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(org: OrganisationDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE orgs SET name = ?, legal_name = ?, email = ?, phone = ?, tax_id = ?, vat_number = ?, addr_line1 = ?, addr_line2 = ?, postal_code = ?, city = ?, country_code = ?, iban = ?, bic = ?, default_currency = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [ org.name, org.legal_name, org.email, org.phone, org.tax_id, org.vat_number, org.addr_line1, org.addr_line2, org.postal_code, org.city, org.country_code, org.iban, org.bic, org.default_currency, org.created_at, org.updated_at, org.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<OrganisationDB[]> {
        let query: string = "SELECT * FROM orgs"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'id' || c.key === 'email'|| c.key === 'iban'|| c.key === 'country_code') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'name' || c.key === 'bic' || c.key === 'city') {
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
            dbConnection.query<OrganisationDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM orgs WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM orgs WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new OrganisationRepository()
