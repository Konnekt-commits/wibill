
// Utility type to infer all keys with Date-like values including null and undefined
import {parseMySqlDate} from "@/helpes/date.helper"
import UserDB, {User, UserWithoutHashedPassword} from "@/models/user.model"
import OrganisationDB, {Organisation} from "@/models/organisation.model"
import RefreshTokenDb, {RefreshToken} from "@/models/token.model"
import CustomerDB, {Customer} from "@/models/customer.model"
import ProductDB, {Product} from "@/models/product.model"
import SequenceDB, {Sequence} from "@/models/sequence.model"
import DocumentDB, {Document} from "@/models/document.model"

type DateKey<T> = {
    [K in keyof T]: NonNullable<T[K]> extends Date ? K : never
}[keyof T]

type ExtractDateKeys<T> = DateKey<T>[]

// The parseRow function with inferred dateFields type
function parseRow<ReturnType>(
    row: any,
    dateFields: ExtractDateKeys<ReturnType>,
): ReturnType {
    const parsedRow = { ...row }

    dateFields.forEach((field) => {
        if (parsedRow[field]) {
            parsedRow[field] = parseMySqlDate(parsedRow[field])
        }
    })

    return parsedRow as ReturnType
}

export function parseUser(user: UserDB | UserWithoutHashedPassword) {
    const dateFields: DateKey<User>[] = ['created_at', 'updated_at']

    const parsedUser = parseRow<User>(user, dateFields)

    delete (parsedUser as any).password_hash

    return parsedUser
}

export function parseOrganisation(org: OrganisationDB) {
    const dateFields: DateKey<Organisation>[] = ['created_at', 'updated_at']

    return parseRow<Organisation>(org, dateFields)
}

export function parseCustomer(customer: CustomerDB) {
    const dateFields: DateKey<Customer>[] = ['created_at', 'updated_at']
    return parseRow<Customer>(customer, dateFields)
}

export function parseProduct(product: ProductDB) {
    const dateFields: DateKey<Product>[] = ['created_at', 'updated_at']
    return parseRow<Product>(product, dateFields)
}

export function parseSequence(sequence: SequenceDB) {
    const dateFields: DateKey<Sequence>[] = ['last_reset']
    return parseRow<Sequence>(sequence, dateFields)
}

export function parseDocument(document: DocumentDB) {
    const dateFields: DateKey<Document>[] = ['issue_date', 'due_date', 'created_at', 'updated_at']
    return parseRow<Document>(document, dateFields)
}

// Example usage with RefreshTokenDb and UserDb
export function parseRefreshToken(refreshToken: RefreshTokenDb) {
    const dateFields: DateKey<RefreshToken>[] = ['revoked_at', 'expires_at', 'created_at', 'updated_at']
    return parseRow<RefreshToken>(refreshToken, dateFields)
}
