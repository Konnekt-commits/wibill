export function formatMySqlDate(date: Date): string {
    // format to YYYY-MM-DD hh:mm:ss and remove timezone for mysql format compatibility
    return date.toISOString().slice(0, 19).replace('T', ' ')
}

export function convertToSeconds(date: Date): number {
    return Math.floor(date.getTime() / 1000)
}

export function parseMySqlDate(date: string): Date {
    // the format is YYYY-MM-DD hh:mm:ss
    return new Date(date + ' GMT')
}
