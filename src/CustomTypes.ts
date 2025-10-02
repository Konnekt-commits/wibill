export enum Roles {
    OWNER ='owner' ,
    ADMIN ='admin' ,
    BILLING ='billing',
    READONLY ='readonly'
}

export enum UnitsTypes {
    PIECE="pièce",
    JOUR="jour",
    HEURE="heure",
    KG="kg"
}

export enum DocumentTypes {
    INVOICE= 'INVOICE',
    QUOTE= 'QUOTE',
    CREDIT_NOTE= 'CREDIT_NOTE',
    DELIVERY_NOTE= 'DELIVERY_NOTE',
    RECURRING= 'RECURRING'
}

export enum DiscountTypes {
    NONE= 'NONE',
    AMOUNT= 'AMOUNT',
    PERCENT= 'PERCENT'
}

export enum DocumentStatus {
    DRAFT = 'DRAFT',
    ISSUED = 'ISSUED',
    SENT = 'SENT',
    PARTIALLY_PAID = 'PARTIALLY_PAID',
    PAID = 'PAID',
    CANCELLED = 'CANCELLED'
}

export enum Status {
    ACTIVE='active',
    TERMINER='terminer',
    ANNULER='annuler'
}

export enum ResetPolicyTypes {
    NEVER = 'NEVER',
    YEAR = 'YEAR',
    MONTH = 'MONTH'
}
