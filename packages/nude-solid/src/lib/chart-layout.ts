type ChartDatum = Readonly<Record<string, string | number | null | undefined>>
const numeric = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0)
const domainFor = (data: readonly ChartDatum[], keys: readonly string[]): readonly [number, number] => {
	const values = data.flatMap(row => keys.map(key => numeric(row[key])))
	const min = Math.min(0, ...values)
	const max = Math.max(0, ...values)
	return min === max ? [0, 1] : [min, max]
}
const scaleY = (value: number, domain: readonly [number, number], top: number, height: number): number =>
	top + height - ((value - domain[0]) / (domain[1] - domain[0] || 1)) * height
const pieArc = (start: number, end: number, outer: number, inner: number, cx: number, cy: number): string => {
	const point = (radius: number, angle: number) => `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`
	const large = end - start > Math.PI ? 1 : 0
	if (inner <= 0) return `M${cx},${cy} L${point(outer, start)} A${outer},${outer} 0 ${large} 1 ${point(outer, end)} Z`
	return `M${point(outer, start)} A${outer},${outer} 0 ${large} 1 ${point(outer, end)} L${point(inner, end)} A${inner},${inner} 0 ${large} 0 ${point(inner, start)} Z`
}
export { numeric, domainFor, scaleY, pieArc }
export type { ChartDatum }
