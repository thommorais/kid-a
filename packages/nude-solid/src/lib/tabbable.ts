const candidates = [
	'a[href]',
	'area[href]',
	'button',
	"input:not([type='hidden'])",
	'select',
	'textarea',
	'iframe',
	'summary',
	'audio[controls]',
	'video[controls]',
	"[contenteditable]:not([contenteditable='false'])",
	'[tabindex]',
].join(',')

const radioGroup = (element: Element): HTMLInputElement[] => {
	if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) return []
	const scope = element.form
		? [...element.form.elements]
		: [...(element.getRootNode() as ParentNode).querySelectorAll(`input[name="${CSS.escape(element.name)}"]`)]
	return scope.filter(
		(radio): radio is HTMLInputElement =>
			radio instanceof HTMLInputElement &&
			radio.type === 'radio' &&
			radio.name === element.name &&
			radio.form === element.form,
	)
}

type Focusable = HTMLElement | SVGElement

const isVisible = (element: Focusable): boolean =>
	typeof element.checkVisibility === 'function'
		? element.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })
		: element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden'

const tabIndexOf = (element: Focusable): number =>
	element instanceof HTMLElement && !element.hasAttribute('tabindex') && element.isContentEditable
		? 0
		: element.tabIndex

const isTabbable = (element: Element): element is Focusable => {
	if (!(element instanceof HTMLElement || element instanceof SVGElement) || tabIndexOf(element) < 0) return false
	if (element.matches(':disabled') || element.closest('[inert]')) return false
	const group = (element as HTMLInputElement).checked ? [] : radioGroup(element)
	if (group.some(radio => radio.checked && isTabbable(radio))) return false
	return isVisible(element)
}

const tabbables = (root: ParentNode): Focusable[] => [...root.querySelectorAll(candidates)].filter(isTabbable)

export { isTabbable, tabbables }
export type { Focusable }
