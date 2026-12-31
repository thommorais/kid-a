import { parse } from '@babel/parser'
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'

// TypeScript emits a single object for Card = { Root, Title, ... }. Publishing
// an ESM namespace instead lets bundlers follow Card.Root as a static binding.
// Keep helpers (useCard, etc.) out of that namespace and the parts out of the
// package barrel. The original declarations still describe the same members.
export function splitParts(file: string, source: string) {
	const { body } = parse(source, { sourceType: 'module', plugins: ['jsx'] }).program
	const exports = body.filter(node => node.type === 'ExportNamedDeclaration')
	const names = new Set<string>()
	for (const node of exports) {
		for (const spec of node.specifiers) {
			if (spec.exported.type === 'Identifier') names.add(spec.exported.name)
		}
	}

	const edits: { start: number; end: number; text: string }[] = []
	const parts: string[] = []
	let compound: string | undefined
	for (const node of body) {
		if (node.type !== 'VariableDeclaration' || node.declarations.length !== 1) continue
		const { id, init } = node.declarations[0]!
		if (!init || id.type !== 'Identifier') continue
		if (init.type === 'CallExpression' && init.callee.type === 'Identifier' && factories.has(init.callee.name)) {
			edits.push({ start: init.start!, end: init.start!, text: '/* @__PURE__ */ ' })
		}
		if (!file.endsWith('.jsx') || init.type !== 'ObjectExpression' || !names.has(id.name) || !/^[A-Z]/.test(id.name))
			continue
		if (!init.properties.some(p => p.type === 'ObjectProperty' && p.key.type === 'Identifier' && p.key.name === 'Root'))
			continue
		if (compound) throw new Error(`${file}: expected one compound per entry`)
		compound = id.name
		const bindings = init.properties.map(property => {
			if (property.type !== 'ObjectProperty' || property.computed || property.key.type !== 'Identifier') {
				throw new Error(`${file}: ${id.name} needs explicit part names`)
			}
			const {
				key: { name },
				value,
			} = property
			const expression = source.slice(value.start!, value.end!)
			const pure =
				value.type === 'CallExpression' && value.callee.type === 'Identifier' && factories.has(value.callee.name)
			parts.push(`_${name} as ${name}`)
			return `export const _${name} = ${pure ? '/* @__PURE__ */ ' : ''}${expression};`
		})
		edits.push({ start: node.start!, end: node.end!, text: bindings.join('\n') })
	}

	if (compound) {
		names.delete(compound)
		for (const node of exports) {
			if (node.declaration) throw new Error(`${file}: use a named export list`)
			const keep = node.specifiers.filter(
				spec => spec.exported.type !== 'Identifier' || spec.exported.name !== compound,
			)
			if (keep.length === node.specifiers.length) continue
			const list = keep.map(spec => source.slice(spec.start!, spec.end!))
			edits.push({ start: node.start!, end: node.end!, text: list.length ? `export { ${list.join(', ')} };` : '' })
		}
	}

	let implementation = source
	for (const { start, end, text } of edits.sort((a, b) => b.start - a.start)) {
		implementation = implementation.slice(0, start) + text + implementation.slice(end)
	}
	if (!compound) return { entry: implementation }

	const base = basename(file, '.jsx')
	const entry = [`export * as ${compound} from './${base}.parts.js';`]
	if (names.size) entry.push(`export { ${[...names].join(', ')} } from './${base}.impl.jsx';`)
	return {
		implementation,
		parts: `export { ${parts.join(', ')} } from './${base}.impl.jsx';\n`,
		entry: entry.join('\n') + '\n',
	}
}

// These top-level calls only construct components or style recipes. tsc strips
// source comments, so mark the emitted calls where the bundler will see them.
const factories = new Set([
	'statusRoot',
	'statusTrigger',
	'statusContent',
	'modalRoot',
	'modalContent',
	'modalTitle',
	'modalDescription',
	'modalTrigger',
	'modalClose',
	'toggleRoot',
	'toggleControl',
	'toggleIndicator',
	'toggleThumb',
	'createPicker',
	'part',
	'styledPart',
	'pressablePart',
	'stepButton',
	'tv',
	'cn',
	'markdownCode',
	'lineTrigger',
	'styledTrigger',
	'styledContent',
	'lineItem',
	'valueFrame',
	'pickerTrigger',
	'pickerValue',
	'answer',
	'valuePart',
	'labelledButton',
])

if (import.meta.main) {
	// Only process tsc output. A prior build may have left generated files in dist.
	for (const input of globSync(['src/*.tsx', 'src/lib/*.ts', 'src/lib/*.tsx'])) {
		if (input.includes('.test.')) continue
		const file = input.replace(/^src/, 'dist').replace(/\.ts(x?)$/, '.js$1')
		const source = readFileSync(file, 'utf8')
		const result = splitParts(file, source)
		if (result.implementation && result.parts) {
			writeFileSync(file.replace(/\.jsx$/, '.impl.jsx'), result.implementation)
			writeFileSync(file.replace(/\.jsx$/, '.parts.js'), result.parts)
		}
		if (source !== result.entry) writeFileSync(file, result.entry)
	}
}
