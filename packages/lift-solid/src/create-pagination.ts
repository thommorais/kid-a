import { createMemo } from 'solid-js'
import { createUncontrolled } from './create-uncontrolled'

const DOTS = '...' as const

type PaginationItem = number | typeof DOTS

type PaginationOptions = {
	initialPage?: number
	page?: number
	total: number
	siblings?: number
	boundaries?: number
	onChange?: (page: number) => void
}

const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, index) => index + start)

const createPagination = (options: PaginationOptions) => {
	const initial = options.initialPage ?? 1
	const [page, setPage] = createUncontrolled({
		get value() {
			return options.page
		},
		defaultValue: initial,
		onChange: (page: number) => options.onChange?.(page),
	})
	const active = () => page() ?? initial
	const paginationRange = createMemo((): PaginationItem[] => {
		const { siblings = 1, boundaries = 1, total } = options
		const totalPages = Math.max(Math.trunc(total), 0)
		const activePage = active()
		const totalPageNumbers = siblings * 2 + 3 + boundaries * 2
		if (totalPageNumbers >= totalPages) {
			return range(1, totalPages)
		}

		const leftSiblingIndex = Math.max(activePage - siblings, boundaries)
		const rightSiblingIndex = Math.min(activePage + siblings, totalPages - boundaries)

		const shouldShowLeftDots = leftSiblingIndex > boundaries + 2
		const shouldShowRightDots = rightSiblingIndex < totalPages - (boundaries + 1)

		if (!shouldShowLeftDots && shouldShowRightDots) {
			const leftItemCount = siblings * 2 + boundaries + 2
			return [...range(1, leftItemCount), DOTS, ...range(totalPages - (boundaries - 1), totalPages)]
		}

		if (shouldShowLeftDots && !shouldShowRightDots) {
			const rightItemCount = boundaries + 1 + 2 * siblings
			return [...range(1, boundaries), DOTS, ...range(totalPages - rightItemCount, totalPages)]
		}

		return [
			...range(1, boundaries),
			DOTS,
			...range(leftSiblingIndex, rightSiblingIndex),
			DOTS,
			...range(totalPages - boundaries + 1, totalPages),
		]
	})

	return { range: paginationRange, active, setPage }
}

export { DOTS, createPagination }
