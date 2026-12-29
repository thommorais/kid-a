import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from '../../lib/cn'
import * as CodeBlock from '../code-block-parts'
import { codeFrame } from './classes'

/** Frames a code value with a label and a copy button. Children replace both. */
const valueFrame = <P extends ComponentPropsWithRef<'div'>>(
	Part: (props: P) => JSX.Element | null,
	label: string,
): ((props: P) => JSX.Element) => {
	const Value = (props: P): JSX.Element => (
		<Part {...props} className={cn(codeFrame, props.className)}>
			{props.children ?? (
				<>
					<CodeBlock.Header>
						<CodeBlock.Language>{label}</CodeBlock.Language>
						<CodeBlock.Copy />
					</CodeBlock.Header>
					<CodeBlock.Code lineNumbers={false} />
				</>
			)}
		</Part>
	)
	return Value
}

export { valueFrame }
