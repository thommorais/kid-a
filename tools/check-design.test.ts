import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findViolations } from './check-design.ts'

const rulesIn = (source: string, file = 'src/card.tsx') => findViolations(file, source).map(violation => violation.rule)
const classes = (value: string) => `const x = '${value}'`

describe('color', () => {
	it('flags Tailwind palette colors, with or without variants and opacity', () => {
		assert.deepEqual(rulesIn(classes('bg-red-500')), ['color'])
		assert.deepEqual(rulesIn(classes('hover:text-white')), ['color'])
		assert.deepEqual(rulesIn(classes('dark:data-[state=open]:border-zinc-200/50'), 'src/lib/theme.ts'), ['color'])
	})

	it('flags raw color values', () => {
		assert.deepEqual(rulesIn(classes('bg-[#fff]')), ['color'])
		assert.deepEqual(rulesIn(classes('text-[oklch(22%_0.005_270)]')), ['color'])
		assert.deepEqual(rulesIn(classes('border-[red]')), ['color'])
	})

	it('allows tokens, currentColor, transparent, inherit and system colors', () => {
		assert.deepEqual(
			rulesIn(
				classes(
					'bg-journ-coral/25 text-current/50 bg-transparent text-inherit forced-colors:outline-[Highlight] border-current/15',
				),
			),
			[],
		)
	})

	it('leaves non-color uses of the same prefixes alone', () => {
		assert.deepEqual(rulesIn(classes('text-sm/6 border-2 outline-2 ring-1 text-3xl/[0.95] to-journ-foreground/40')), [])
	})
})

describe('dark', () => {
	it('flags a dark: variant outside src/lib', () => {
		assert.deepEqual(rulesIn(classes('dark:bg-journ-surface-dark'), 'src/button.tsx'), ['dark'])
	})

	it('allows dark: inside src/lib', () => {
		assert.deepEqual(rulesIn(classes('dark:bg-journ-surface-dark'), 'src/lib/theme.ts'), [])
	})
})

describe('font', () => {
	it('flags font families outside the system', () => {
		assert.deepEqual(rulesIn(classes('font-sans')), ['font'])
		assert.deepEqual(rulesIn(classes('font-[Inter]')), ['font'])
	})

	it('allows the display and mono families and any weight', () => {
		assert.deepEqual(rulesIn(classes('font-journ-display font-mono font-semibold font-medium')), [])
	})
})

describe('focus', () => {
	it('flags ring utilities under a focus variant', () => {
		assert.deepEqual(rulesIn(classes('focus-visible:ring-2')), ['focus'])
		assert.deepEqual(rulesIn(classes('sm:focus-within:ring-journ-sky')), ['focus'])
	})

	it('allows rings that are not focus styles and outlines on focus', () => {
		assert.deepEqual(rulesIn(classes('ring-1 ring-journ-foreground/10 focus-visible:outline-2')), [])
	})
})

describe('scroll', () => {
	it('flags a scroll container without the journ scrollbar', () => {
		assert.deepEqual(rulesIn(classes('flex overflow-y-auto p-2')), ['scroll'])
		assert.deepEqual(rulesIn(classes('overflow-x-scroll')), ['scroll'])
	})

	it('allows it with scrollbar-journ in the same class string, and non-scrolling overflow', () => {
		assert.deepEqual(rulesIn(classes('scrollbar-journ max-h-72 overflow-y-auto')), [])
		assert.deepEqual(rulesIn(classes('overflow-hidden')), [])
	})
})

describe('spacing', () => {
	it('flags arbitrary gaps, paddings and margins, and space utilities', () => {
		assert.deepEqual(rulesIn(classes('gap-[13px]')), ['spacing'])
		assert.deepEqual(rulesIn(classes('sm:px-[1.1rem]')), ['spacing'])
		assert.deepEqual(rulesIn(classes('-mt-[3px]')), ['spacing'])
		assert.deepEqual(rulesIn(classes('space-y-2')), ['spacing'])
	})

	it('allows the scale and safe-area values', () => {
		assert.deepEqual(
			rulesIn(
				classes('gap-3 px-4 -mt-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]'),
			),
			[],
		)
	})
})

describe('radius', () => {
	it('flags an arbitrary radius', () => {
		assert.deepEqual(rulesIn(classes('rounded-[10px]')), ['radius'])
		assert.deepEqual(rulesIn(classes('rounded-t-[1rem]')), ['radius'])
	})

	it('allows the token, the scale and inherit', () => {
		assert.deepEqual(
			rulesIn(classes('rounded-journ rounded-t-journ rounded-full rounded-2xl after:rounded-[inherit]')),
			[],
		)
	})
})

describe('import', () => {
	it('flags libraries that belong to nude', () => {
		assert.deepEqual(rulesIn("import * as Dialog from '@radix-ui/react-dialog'"), ['import'])
		assert.deepEqual(rulesIn("import { Drawer } from 'vaul'"), ['import'])
		assert.deepEqual(rulesIn("import { useTable } from '@tanstack/react-table'"), ['import'])
	})

	it('allows nude, lift, lucide and local imports', () => {
		assert.deepEqual(
			rulesIn(
				"import * as Nude from '@journ/nude/dialog-parts'\nimport { Check } from 'lucide-react'\nimport { cn } from './lib/cn'",
			),
			[],
		)
	})
})

describe('findViolations', () => {
	it('reports the file, the line and the offending token', () => {
		const source = ["const a = 'flex gap-3'", 'const b = cn(', "\t'rounded-full',", "\t'px-4 bg-blue-500',", ')'].join(
			'\n',
		)

		assert.deepEqual(findViolations('src/card.tsx', source), [
			{
				file: 'src/card.tsx',
				line: 4,
				rule: 'color',
				token: 'bg-blue-500',
				message: 'use a journ-* token, current, transparent or inherit',
			},
		])
	})

	it('reads template literals and skips their interpolations', () => {
		assert.deepEqual(rulesIn('const x = `${raised} flex bg-black`'), ['color'])
		assert.deepEqual(rulesIn('const x = `${raised} flex ${foreground}`'), [])
	})

	it('names the scrollbar utility and the messages after the token prefix it is given', () => {
		const scroller = classes('scrollbar-bloom overflow-y-auto')

		assert.deepEqual(findViolations('src/card.tsx', scroller, 'bloom'), [])
		assert.deepEqual(
			findViolations('src/card.tsx', scroller).map(violation => violation.message),
			['add scrollbar-journ to the same class string'],
		)
		assert.deepEqual(
			findViolations('src/card.tsx', classes('scrollbar-journ overflow-y-auto bg-red-500 font-sans'), 'bloom').map(
				violation => violation.message,
			),
			[
				'add scrollbar-bloom to the same class string',
				'use a bloom-* token, current, transparent or inherit',
				'the only font families are font-bloom-display and font-mono',
			],
		)
	})

	it('ignores prose that only looks like a class', () => {
		assert.deepEqual(
			rulesIn("const label = 'Previous slide'\nthrow new Error('Must be rendered inside Stack.Root')"),
			[],
		)
	})
})
