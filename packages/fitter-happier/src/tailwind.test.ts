import { describe, expect, expectTypeOf, it } from 'vitest'
import { mergeClasses, recipe } from './tailwind'

describe('mergeClasses', () => {
	it('flattens nested classes and reads only enabled object keys', () => {
		expect(mergeClasses(null, true, undefined, false)).toBe('')
		expect(mergeClasses('px-2', [0, [false, { 'px-6 py-2': true, hidden: false }]], 'custom')).toBe(
			'0 px-6 py-2 custom',
		)
	})

	it('reads changes to an object even when the class array is reused', () => {
		const active = { 'px-6': false }
		const classes = ['px-3', active]
		expect(mergeClasses(classes)).toBe('px-3')
		active['px-6'] = true
		expect(mergeClasses(classes)).toBe('px-6')
		active['px-6'] = false
		expect(mergeClasses(classes)).toBe('px-3')
	})

	it.each([
		['p-2 px-3 pl-4 p-5', 'p-5'],
		['p-2 pl-4 px-3', 'p-2 px-3'],
		['w-3 h-5 size-6 h-8', 'size-6 h-8'],
		['-ml-3 mx-2 sm:ml-1', 'mx-2 sm:ml-1'],
		['flex flex-col shrink-0 flex-1 gap-x-1 gap-3', 'flex flex-col flex-1 gap-3'],
		['border-l-2 border-bloom-line border border-red-500', 'border border-red-500'],
		[
			'outline-none outline-2 outline-solid outline-offset-2 outline-journ-focus',
			'outline-2 outline-solid outline-offset-2 outline-journ-focus',
		],
		[
			'text-pretty text-sm/5 text-left text-journ-ink leading-6 text-[0.625rem]/4',
			'text-pretty text-left text-journ-ink text-[0.625rem]/4',
		],
		['font-bloom-display font-bold font-medium font-mono', 'font-medium font-mono'],
		['bg-linear-to-r bg-white dark:bg-black bg-current/40', 'bg-linear-to-r dark:bg-black bg-current/40'],
		['px-3 sm:px-4 hover:px-2 sm:px-6 !px-2 px-1!', 'px-3 hover:px-2 sm:px-6 px-1!'],
		['hover:focus:p-2 focus:hover:p-4', 'focus:hover:p-4'],
		['[&:is(a,b)]:size-2 [&>svg]:size-2 [&:is(a,b)]:size-4', '[&>svg]:size-2 [&:is(a,b)]:size-4'],
		['[--fill:var(--x)] [color:red] [--fill:blue]', '[color:red] [--fill:blue]'],
	])('resolves %s in its own scope', (input, expected) => {
		expect(mergeClasses(input)).toBe(expected)
	})

	it('preserves custom utilities and class names', () => {
		const classes = 'rounded-bloom rounded-lg touch-target touch-none animate-journ-reveal animate-none custom custom'
		expect(mergeClasses(classes)).toBe(classes)
	})
})

describe('recipe', () => {
	const button = recipe({
		base: ['flex', 'px-2'],
		variants: { size: { md: 'px-3', lg: 'px-6' }, tone: { plain: '', active: 'text-black' } },
		defaultVariants: { size: 'md', tone: 'active' },
	})

	it('applies defaults, explicit selections and caller overrides in order', () => {
		expect(button()).toBe('flex px-3 text-black')
		expect(button({ size: undefined, tone: 'plain' })).toBe('flex px-3')
		expect(button({ size: 'lg', tone: null })).toBe('flex px-6')
		expect(button({ size: 'lg', class: 'px-4 text-white' })).toBe('flex px-4 text-white')
	})

	it('infers the allowed variant keys and values', () => {
		type Props = NonNullable<Parameters<typeof button>[0]>
		expectTypeOf<Props['size']>().toEqualTypeOf<'md' | 'lg' | undefined | null>()
		expectTypeOf<keyof Props>().toEqualTypeOf<'size' | 'tone' | 'class'>()
	})
})
