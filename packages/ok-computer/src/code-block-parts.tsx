'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import {
	createContext,
	Fragment,
	use,
	useEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type Context,
	type JSX,
} from 'react'

type CopyStatus = 'idle' | 'copied' | 'failed'
type CopyButtonContextValue = { state: { status: CopyStatus } }
type CopyButtonProps = Omit<ComponentPropsWithRef<'button'>, 'type'> & { text: string }

const CopyContext: Context<CopyButtonContextValue> = createContext<CopyButtonContextValue>({
	state: { status: 'idle' },
})
const useCopyButton = (): CopyButtonContextValue => use(CopyContext)

/** Copies `text` and holds the result in `data-state` for two seconds. */
const CopyButton = ({ text, onClick, ...props }: CopyButtonProps): JSX.Element => {
	const [result, setResult] = useState<{ status: CopyStatus }>({ status: 'idle' })
	const mounted = useRef(false)

	useEffect(() => {
		mounted.current = true
		return () => {
			mounted.current = false
		}
	}, [])

	useEffect(() => {
		if (result.status === 'idle') return
		const timer = setTimeout(() => setResult({ status: 'idle' }), 2000)
		return () => clearTimeout(timer)
	}, [result])

	const copy = async () => {
		let status: CopyStatus = 'copied'
		try {
			await navigator.clipboard.writeText(text)
		} catch {
			status = 'failed'
		}
		if (mounted.current) setResult({ status })
	}

	return (
		<CopyContext value={{ state: result }}>
			<Button
				data-slot='copy-button'
				aria-live='polite'
				{...props}
				data-state={result.status}
				onClick={event => {
					onClick?.(event)
					if (!event.defaultPrevented) void copy()
				}}
			/>
		</CopyContext>
	)
}

type CodeBlockContextValue = { state: { code: string; language: string | undefined } }
type RootProps = ComponentPropsWithRef<'div'> & { code: string; language?: string }

const [CodeBlockContext, useCodeBlockContext] = createRequiredContext<CodeBlockContextValue>('CodeBlock.Root')
const useCodeBlock: () => CodeBlockContextValue = useCodeBlockContext

const Root = ({ code, language, ...props }: RootProps): JSX.Element => (
	<CodeBlockContext value={{ state: { code, language } }}>
		<div data-slot='code-block' data-language={language} {...props} />
	</CodeBlockContext>
)

const Header: Styled<'div'> = part('div', 'code-block-header')

const Language: Styled<'span'> = ({ children, ...props }) => {
	const { state } = useCodeBlock()
	return (
		<span data-slot='code-block-language' {...props}>
			{children ?? state.language}
		</span>
	)
}

const Copy = (props: Omit<CopyButtonProps, 'text'>): JSX.Element => {
	const { state } = useCodeBlock()
	return <CopyButton {...props} text={state.code} />
}

type CodeProps = ComponentPropsWithRef<'pre'> & { lineNumbers?: boolean }

const Code = ({ lineNumbers = true, ...props }: CodeProps): JSX.Element => {
	const { code } = useCodeBlock().state
	const lines = code.split('\n')
	return (
		<pre data-slot='code-block-code' {...props}>
			<code>
				{lineNumbers
					? lines.map((line, index) => (
							// oxlint-disable-next-line react/no-array-index-key -- a line has no identity besides its position
							<Fragment key={index}>
								<span data-slot='code-block-line-number' aria-hidden='true'>
									{index + 1}
								</span>
								{line}
								{index < lines.length - 1 ? '\n' : ''}
							</Fragment>
						))
					: code}
			</code>
		</pre>
	)
}

export { Code, Copy, CopyButton, Header, Language, Root, useCodeBlock, useCopyButton }
export type { CodeBlockContextValue, CodeProps, CopyButtonContextValue, CopyButtonProps, CopyStatus, RootProps }
