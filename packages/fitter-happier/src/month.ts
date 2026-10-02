export function startOfMonth(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date: Date, amount: number): Date {
	return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

/** "October 2026", localized. */
export function formatMonthYear(date: Date, locale?: string): string {
	return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date)
}
