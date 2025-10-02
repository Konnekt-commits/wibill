import {NextFunction, Request, Response} from "express"
import {CatchAsyncError} from "@/middleware/CatchAsyncErrors"
import {getDocumentItemsService} from "@/services/documentItems.service"
import CustomerRepository from "@/repository/customer.repository"
import {storeCustomerService} from "@/services/customer.service"
import ProductRepository from "@/repository/product.repository"
import {storeProductService} from "@/services/product.service"
import {DiscountTypes, DocumentStatus, DocumentTypes} from "@/CustomTypes"
import {getFacturationNumber, getSequenceNumber, storeDocumentService} from "@/services/document.service"
import DocumentItemsRepository from "@/repository/documentItems.repository"
import DocumentItemsDB from "@/models/documentItems.model"

interface IArticleBody {
    desc: string,
    name: string,
    price: number,
    qty: number,
    unit: string
}
const payloadArticle = (article: IArticleBody, org: number) => {
    return {
        org_id: org,
        name: article.name,
        net_unit_price: article.price,
        unit_id: 1,
        description: article.desc,
        is_active: true
    }
}

const subTotalCompute = (items: IArticleBody[]) => {
    return items.reduce((accumulator, currentItem) => {
        return accumulator + (currentItem.price * currentItem.qty)
    }, 0)
}
export const createDocumentItems= CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['DocumentItem']*/
    /*  #swagger.parameters['body'] = {
            in: 'body',
            description: 'Create new DocumentItem',
            schema: { $ref: '#/definitions/DocumentItem'}
          }
    */
    try {
        const user = req.user
        const {client, items} = req.body
        const isExistClient = await CustomerRepository.findOne({org_id: user?.org_id, email: client.email})

        // create or retrieve customer
        const customer = isExistClient
            ? isExistClient
            : await storeCustomerService({
                org_id: user?.org_id,
                name: client.name,
                email: client.email,
                vat_number: client.vat,
                addr_line1: client.address,
                country_code: 'FR',
                is_active: true
            })

        // create all article if not define
        const articles = await Promise.all(
            await items.map(async (item: IArticleBody) =>{
                const isArticleExist = await ProductRepository.findOne({org_id:user?.org_id, name: item.name})
                if (isArticleExist) return isArticleExist
                const articlePayload = payloadArticle(item, user?.org_id)
                return await storeProductService(articlePayload)
            })
        )

        const seq = await getSequenceNumber(1)
        const numero = await getFacturationNumber(new Date(), DocumentTypes.INVOICE, seq.nu, seq.padding)

        // create document
        const payloadDocument = {
            org_id: user?.org_id,
            customer_id: customer.id,
            type: DocumentTypes.INVOICE,
            number: numero,
            sequence_id: 1,
            currency: 'EUR',
            subtotal: subTotalCompute(items),
            discount_type: DiscountTypes.NONE,
            discount_value: 0.00,
            tax_total: 0.00,
            grand_total: subTotalCompute(items),
            status: DocumentStatus.DRAFT
        }
        const document = await storeDocumentService(payloadDocument)

        // create document item map
        await Promise.all(
             articles.map(async (article, index) => {
                const line = await DocumentItemsRepository.save({
                    document_id: document.id,
                    product_id: article.id,
                    name: 'ligne name',
                    quantity: items[index].qty,
                    unit_price: items[index].price,
                    discount_type: DiscountTypes.NONE,
                    discount_value: 0.00,
                    tax_rate_percent: 0.00,
                    line_total_incl: document.subtotal,
                    line_tax: 0.00,
                    line_total_excl: 0.00,
                    position: 1
                } as DocumentItemsDB)
                return line
            })
        )

        res.status(201).json({
            success: true,
            message: 'create'
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})

export const getDocumentItems = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    /*  #swagger.tags = ['DocumentItems']*/

    try {
        const id = +req.params.id
        const document = await getDocumentItemsService(id)
        res.status(201).json({
            success: true,
            document
        })
    }catch (err: unknown) {
        const error = err as Error
        next(error)
    }
})
