import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parseArgs } from 'node:util'

type Violation = { file: string; line: number; rule: string; token: string; message: string }

type Token = { text: string; base: string; variants: string[]; offset: number }

const COLOR_PREFIX =
	'(?:bg|text|border(?:-[xytblrse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to|decoration|divide|shadow|accent|caret|placeholder)'
const PALETTE =
	'(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)'

const paletteColor = new RegExp(`^-?${COLOR_PREFIX}-${PALETTE}(?:-\\d{2,3})?(?:/.+)?$`)
const arbitraryColor = new RegExp(`^${COLOR_PREFIX}-\\[(.+)\\](?:/.+)?$`)
const colorFunction = /^(?:#|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color\()/
const namedValue = /^[a-zA-Z]+$/
// CSS system colors, used under forced-colors, plus the keywords that are not a color choice.
const allowedNames = new Set([
	'Highlight',
	'HighlightText',
	'Canvas',
	'CanvasText',
	'ButtonFace',
	'ButtonText',
	'LinkText',
	'GrayText',
	'Field',
	'FieldText',
	'inherit',
	'currentColor',
	'transparent',
])

const fontFamily = /^font-(?:sans|serif|\[.+\])$/
const arbitrarySpacing = /^-?(?:gap(?:-[xy])?|p[xytblrse]?|m[xytblrse]?)-\[(.+)\]$/
const spaceBetween = /^-?space-[xy]-/
const arbitraryRadius = /^rounded(?:-[a-z]{1,2})?-\[(.+)\]$/
const scrollOverflow = /^overflow(?:-[xy])?-(?:auto|scroll)$/
const nudeLibrary =
	/from\s+'(@radix-ui\/[^']+|vaul|cmdk|sonner|embla-carousel-react|@tanstack\/react-table|react-markdown)'/g
const stringLiteral = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g

const isRawColor = (value: string) => colorFunction.test(value) || (namedValue.test(value) && !allowedNames.has(value))

/** Splits `sm:hover:bg-x` into its variants and the utility, leaving colons inside brackets alone. */
const splitVariants = (text: string): { base: string; variants: string[] } => {
	const parts: string[] = []
	let depth = 0
	let start = 0
	for (let index = 0; index < text.length; index++) {
		const char = text[index]
		if (char === '[' || char === '(') depth++
		else if (char === ']' || char === ')') depth--
		else if (char === ':' && depth === 0) {
			parts.push(text.slice(start, index))
			start = index + 1
		}
	}
	return { base: text.slice(start), variants: parts }
}

type TokenRule = {
	rule: string
	message: (prefix: string) => string
	fails: (token: Token, file: string) => boolean
}

const tokenRules: TokenRule[] = [
	{
		rule: 'color',
		message: prefix => `use a ${prefix}-* token, current, transparent or inherit`,
		fails: ({ base }) => {
			if (paletteColor.test(base)) return true
			const value = arbitraryColor.exec(base)?.[1]
			return value !== undefined && isRawColor(value)
		},
	},
	{
		rule: 'dark',
		message: () => 'write light and dark pairings in src/lib/theme.ts and import them',
		fails: ({ variants }, file) => variants.includes('dark') && !/(?:^|\/)lib\//.test(file),
	},
	{
		rule: 'font',
		message: prefix => `the only font families are font-${prefix}-display and font-mono`,
		fails: ({ base }) => fontFamily.test(base),
	},
	{
		rule: 'focus',
		message: () => 'focus uses outline with an offset, not a ring',
		fails: ({ base, variants }) => base.startsWith('ring') && variants.some(variant => variant.includes('focus')),
	},
	{
		rule: 'spacing',
		message: () => 'use the spacing scale and gap; only safe-area env() values may be arbitrary',
		fails: ({ base }) => {
			if (spaceBetween.test(base)) return true
			const value = arbitrarySpacing.exec(base)?.[1]
			return value !== undefined && !value.includes('env(safe-area-inset')
		},
	},
	{
		rule: 'radius',
		message: prefix => `use rounded-${prefix}, rounded-full or the radius scale`,
		fails: ({ base }) => {
			const value = arbitraryRadius.exec(base)?.[1]
			return value !== undefined && value !== 'inherit'
		},
	},
]

const tokensOf = (content: string, offset: number): Token[] =>
	[...content.matchAll(/\S+/g)].map(match => ({
		text: match[0],
		...splitVariants(match[0]),
		offset: offset + match.index,
	}))

/** Every design-rule violation in one source file, in reading order. `prefix` is the package's token prefix. */
const findViolations = (file: string, source: string, prefix = 'journ'): Violation[] => {
	const scrollbar = `scrollbar-${prefix}`
	const found: Array<Violation & { offset: number }> = []
	const lineAt = (offset: number) => source.slice(0, offset).split('\n').length
	const report = (rule: string, message: string, token: string, offset: number) =>
		found.push({ file, line: lineAt(offset), rule, token, message, offset })

	for (const match of source.matchAll(nudeLibrary)) {
		report('import', 'this library belongs to @journ/nude; wrap the nude part instead', match[1]!, match.index)
	}

	for (const match of source.matchAll(stringLiteral)) {
		const raw = match[1] ?? match[2] ?? match[3] ?? ''
		// Interpolations become spaces so the offsets of the remaining tokens stay true.
		const content = raw.replace(/\$\{[^}]*\}/g, expression => ' '.repeat(expression.length))
		const tokens = tokensOf(content, match.index + 1)

		for (const token of tokens) {
			for (const { rule, message, fails } of tokenRules) {
				if (fails(token, file)) report(rule, message(prefix), token.text, token.offset)
			}
		}

		const scroller = tokens.find(token => scrollOverflow.test(token.base))
		if (scroller && !tokens.some(token => token.base === scrollbar)) {
			report('scroll', `add ${scrollbar} to the same class string`, scroller.text, scroller.offset)
		}
	}

	return found.sort((a, b) => a.offset - b.offset).map(({ offset: _offset, ...violation }) => violation)
}

const sourceFiles = (directory: string): string[] =>
	readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
		const path = join(directory, entry.name)
		if (entry.isDirectory()) return sourceFiles(path)
		const isSource = /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && entry.name !== 'test-setup.ts'
		return isSource ? [path] : []
	})

if (import.meta.main) {
	const { values, positionals: directories } = parseArgs({
		allowPositionals: true,
		options: { prefix: { type: 'string', default: 'journ' } },
	})
	if (directories.length === 0) {
		console.error('Usage: node tools/check-design.ts [--prefix <token prefix>] <directory>...')
		process.exit(2)
	}

	const files = directories.flatMap(sourceFiles)
	const violations = files.flatMap(file =>
		findViolations(relative(process.cwd(), file), readFileSync(file, 'utf8'), values.prefix),
	)

	if (violations.length > 0) {
		const lines = violations.map(
			({ file, line, rule, token, message }) => `  ${file}:${line}  ${rule}  ${token}  (${message})`,
		)
		console.error(`Design check failed:\n${lines.join('\n')}`)
		process.exit(1)
	}

	console.log(`Design check passed for ${files.length} files.`)
}

export { findViolations }
export type { Violation }
