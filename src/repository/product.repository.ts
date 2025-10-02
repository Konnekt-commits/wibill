import dbConnection from "@/repository/db"
import {ResultSetHeader} from "mysql2"
import ProductDB from "@/models/product.model"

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
interface IProductRepository {
    save(product: ProductDB): Promise<ProductDB>
    findOneByID(id: number): Promise<ProductDB| undefined>
    findOne(key: DynamicObject): Promise<ProductDB | undefined>
    update(product: ProductDB): Promise<number>
    find(data: DynamicObject): Promise<ProductDB[]>
    delete(id: number): Promise<number>
    deleteBatch(ids: number[]): Promise<number>
}

class ProductRepository implements IProductRepository {

    private queryBuilder(table: string, data: DynamicObject):string {
        let query: string = `SELECT * FROM ${table}`
        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'org_id' || c.key === 'name' || c.key === 'is_active') {
                    partial =c.key === 'name'? `${c.key} = '${c.value}'`: `${c.key} = ${c.value}`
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
    save(product: ProductDB): Promise<ProductDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "INSERT INTO products (org_id, name, description, unit_id, net_unit_price, default_tax_rate_id, is_active, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?)",
                [ product.org_id, product.name, product.description, product.unit_id, product.net_unit_price, product.default_tax_rate_id, product.is_active, product.created_at, product.updated_at ],
                (err, res) => {
                    if (err) reject(err)
                    else this.findOneByID(res.insertId)
                        .then((product) => resolve(product))
                        .catch(reject)
                }
            )
        })
    }
    findOneByID(id: number): Promise<ProductDB> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ProductDB[]>(
                "SELECT * FROM products WHERE id = ?",
                [id],
                (err,res) =>{
                    if (err) reject(err)
                    else resolve(res?.[0])
                }
            )
        })
    }

    findOne(data: DynamicObject): Promise<ProductDB | undefined> {
        const query = this.queryBuilder('products', data)
        return new Promise((resolve, reject) => {
            dbConnection.query<ProductDB[]>(query,
                (err, res) => {
                    if (err) reject(err)
                    else  resolve(res?.[0])
                }
            )
        })
    }

    update(product: ProductDB): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "UPDATE products SET org_id = ?, name = ?, description = ?, unit_id = ?, net_unit_price = ?, default_tax_rate_id = ?, is_active = ?, created_at = ?, updated_at = ? WHERE id = ?",
                [ product.org_id, product.name, product.description, product.unit_id, product.net_unit_price, product.default_tax_rate_id, product.is_active, product.created_at, product.updated_at, product.id ],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }
    find(data: DynamicObject): Promise<ProductDB[]> {
        let query: string = "SELECT * FROM products"

        const q = processDynamicData(data)

        let partial: string = ''
        if (q.length > 0) {
            query += " WHERE "
            q.map((c, index) => {
                if (c.key === 'org_id' || c.key === 'unit_id'|| c.key === 'net_unit_price'|| c.key === 'default_tax_rate_id'|| c.key === 'is_active') {
                    partial = `${c.key} = ${c.value}`
                }else if( c.key === 'description' || c.key === 'name') {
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
            dbConnection.query<ProductDB[]>(query, (err, res) => {
                if(err) reject(err)
                else resolve(res)
            })
        })

    }

    delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(
                "DELETE FROM products WHERE id = ?",
                [id],
                (err, res) => {
                    if (err) reject(err)
                    else resolve(res.affectedRows)
                }
            )
        })
    }

    deleteBatch(ids: number[]): Promise<number> {
        const query: string = `DELETE FROM products WHERE id IN (${ids.join(',')});`
        return  new Promise((resolve, reject) => {
            dbConnection.query<ResultSetHeader>(query,(err,res) =>{
                if (err) reject(err)
                else resolve(res.affectedRows)
            })
        })
    }
}

export default new ProductRepository()
