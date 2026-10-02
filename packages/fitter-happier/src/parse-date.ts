type DatePart = 'day' | 'month' | 'year'
export type DateOrder = readonly [DatePart, DatePart, DatePart]

const isDatePart = (type: string): type is DatePart => type === 'day' || type === 'month' || type === 'year'

const shortDate = (locale: string): Intl.DateTimeFormat =>
	new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit' })

/** Field order of a locale's short numeric date, e.g. month, day, year for `en`. */
export function dateOrder(locale: string): DateOrder {
	const parts = shortDate(locale).formatToParts(new Date(2001, 10, 22))
	return parts.flatMap(part => (isDatePart(part.type) ? [part.type] : [])) as unknown as DateOrder
}

/** Placeholder such as `mm/dd/yyyy`, built from the locale's order and separator. */
export function datePlaceholder(locale: string): string {
	const labels = { day: 'dd', month: 'mm', year: 'yyyy' } as const
	return shortDate(locale)
		.formatToParts(new Date(2001, 10, 22))
		.map(part => (isDatePart(part.type) ? labels[part.type] : part.value))
		.join('')
}

function build(year: number, month: number, day: number): Date | null {
	const date = new Date(year, month - 1, day)
	return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

/**
 * Accepts what people type: ISO (2024-01-15), or three numbers separated by
 * `/`, `-`, `.` or spaces in the locale's order. Two digit years mean 20xx.
 * Returns null when it is not a real calendar date.
 */
export function parseDate(text: string, locale: string = 'en'): Date | null {
	const input = text.trim()
	if (!input) return null

	const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input)
	if (iso) return build(Number(iso[1]), Number(iso[2]), Number(iso[3]))

	const match = /^(\d{1,4})[\s/.-]+(\d{1,2})[\s/.-]+(\d{1,4})$/.exec(input)
	if (!match) return null

	const order = dateOrder(locale)
	const values = { [order[0]]: Number(match[1]), [order[1]]: Number(match[2]), [order[2]]: Number(match[3]) } as Record<
		DatePart,
		number
	>
	const year = values.year < 100 ? 2000 + values.year : values.year
	return build(year, values.month, values.day)
}

export function formatDate(date: Date, locale: string = 'en'): string {
	return shortDate(locale).format(date)
}
