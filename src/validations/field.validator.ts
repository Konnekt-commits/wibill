import * as z from 'zod'
import {DiscountTypes, DocumentStatus, DocumentTypes, ResetPolicyTypes, Roles} from "@/CustomTypes"
import parsePhoneNumberFromString from "libphonenumber-js"
const passwordRegexPatten = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

export const zEmail = z.email()
export const zPassword = z.string().min(8).max(32).regex(passwordRegexPatten)
export const zLegalName = z.string().min(3).max(160)
export const zAddress = z.string().min(5).max(200)
export const zFullName = z.string().min(2).max(32)
export const zNameOrg = z.string().min(2).max(120)
export const zCountryCode = z.string().min(2).max(2)
export const zCurrency = z.string().min(2).max(3)
export const zPrefix = z.string().max(16)
export const zPadding = z.number().default(5)
export const zRole = z.enum(Roles).default(Roles.READONLY)
export const zDesc = z.string().max(500)
export const zDocType = z.enum(DocumentTypes).default(DocumentTypes.INVOICE)
export const zPolicy = z.enum(ResetPolicyTypes).default(ResetPolicyTypes.YEAR)
export const zDiscountType = z.enum(DiscountTypes).default(DiscountTypes.NONE)
export const zDocStatus = z.enum(DocumentStatus)

export const zFloat = z.number().refine(
    val => Number.isFinite(val) && /^\d+\.\d{2}$/.test(val.toFixed(2)),
    { message: "Must have exactly 2 decimal places" }
)
export const zBool = z.boolean()
export const zPhone = z.string().transform((arg, ctx) => {
    const phone = parsePhoneNumberFromString(arg, {
        // set this to use a default country when the phone number omits country code
        defaultCountry: 'FR',

        // set to false to require that the whole string is exactly a phone number,
        // otherwise, it will search for a phone number anywhere within the string
        extract: false,
    })

    // when it's good
    if (phone && phone.isValid()) {
        return phone.number
    }

    // when it's not
    ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid phone number',
    })
    return z.NEVER
})
