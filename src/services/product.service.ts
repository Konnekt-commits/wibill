import {NotFoundException} from "@/utils/http-errors"
import {formatMySqlDate} from "@/helpes/date.helper"
import ProductRepository from "@/repository/product.repository"
import {parseProduct} from "@/helpes/parser.helper"
import ProductDB from "@/models/product.model"
import {ProductCreatePayload, ProductUpdatePayload} from "@/schemas/product.schema"

interface IFilter {
    is_active?: string,
    name?: string,
    org_id?: number
}
export const allProductService = async (filter: IFilter) => {
    const customersRaw: ProductDB[] = await ProductRepository.find(filter)
    return customersRaw.map(productRaw => parseProduct(productRaw)!)
}

export const getProductService = async (id: number) => {
    const productRaw = await ProductRepository.findOneByID(id)

    if (!productRaw) {
        throw NotFoundException('Product not Found')
    }
    return parseProduct(productRaw)
}

export const storeProductService = async (payload: ProductCreatePayload) => {
    const productRaw =  await ProductRepository.save({
        ...payload,
        created_at: formatMySqlDate(new Date()),
        updated_at: formatMySqlDate(new Date())
    } as ProductDB)
    const Product = parseProduct(productRaw)
    return Product!
}

export const updateProductService = async (id: number, payload: ProductUpdatePayload)  =>{
    const isExistProduct = await ProductRepository.findOneByID(id)
    if (!isExistProduct) {
        throw new NotFoundException('Product not Found')
    }
    const affectedRows = await ProductRepository.update({
        ...isExistProduct,
        ...payload,
        updated_at: formatMySqlDate(new Date())
    })

    return affectedRows === 1
}

export const deleteOrgService = async (id: number) => {
    const deleteOrgCount = await ProductRepository.delete(id)
    return deleteOrgCount === 1
}
