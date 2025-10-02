import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import CustomerDB from "@/models/customer.model"
import Logging from "@/librairies/logging"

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
interface ICustomerRepository {
    save(customer: CustomerDB): Promise<CustomerDB>
    findOneByID(id: number): Promise<CustomerDB| undefined>
    findOne(key: DynamicObject): Promise<CustomerDB | undefined>
    update(customer: CustomerDB): Promise<number>
    find(data: DynamicObject): Promise<CustomerDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class CustomerRepository implements ICustomerRepository {

    private queryBuilder(table: string, data: DynamicObject):string {
        let query: string = `SELECT * FROM ${table}`
        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'org_id' || c.key === 'name' || c.key === 'email') {
                    partial =  c.key === 'email' ? `${c.key} = '${c.value}'` : `${c.key} = ${c.value}`
                }
                if (index === 0) {
                    query+= partial
                }else{
                    query+= ` AND ${partial}`
                }
            })
        }

        return query
    }
    save(customer: CustomerDB): Promise<CustomerDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO customers (org_id, name, email, phone, addr_line1, addr_line2, postal_code, city, country_code, vat_number, notes, is_active, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [ customer.org_id, customer.name, customer.email, customer.phone, customer.addr_line1, customer.addr_line2, customer.postal_code, customer.city, customer.country_code, customer.vat_number, customer.notes, customer.is_active, customer.created_at, customer.updated_at],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((customer) => resolve(customer))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<CustomerDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<CustomerDB[]>(
                "SELECT * FROM customers WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<CustomerDB | undefined> {
        const query = this.queryBuilder('customers', data)
        Logging.log(query)
        return new Promise((resolve, reject) => {
            dbConnection.query<CustomerDB[]>(query,
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(customer: CustomerDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE customers SET org_id = ?, name = ?, email = ?, phone = ?, addr_line1 = ?, addr_line2 = ?, postal_code = ?, city = ?, country_code = ?, vat_number = ?, notes = ?, is_active = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [ customer.org_id, customer.name, customer.email, customer.phone, customer.addr_line1, customer.addr_line2, customer.postal_code, customer.city, customer.country_code, customer.vat_number, customer.notes, customer.is_active, customer.created_at, customer.updated_at, customer.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    find(data: DynamicObject): Promise<CustomerDB[]> {
        let query: string = "SELECT * FROM customers"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'id' || c.key === 'org_id') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'name' || c.key === 'city' || c.key === 'email') {
                    partial = `LOWER(${c.key}) LIKE '%${c.value}%'`
                }
                if (index === 0) {
                    query+= partial
                }else{
                    query+= ` AND ${partial}`
                }
            })
        }
        Logging.info(query)
        return new Promise((resolve, reject) => {
            dbConnection.query<CustomerDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM customers WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM customers WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new CustomerRepository()
