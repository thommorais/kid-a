import { Code, Copy, CopyButton, Header, Language, Root } from './code-block-parts'

const CodeBlock: {
	Root: typeof Root
	Header: typeof Header
	Language: typeof Language
	Copy: typeof Copy
	Code: typeof Code
} = { Root, Header, Language, Copy, Code }

export { CodeBlock, CopyButton }
export { useCodeBlock, useCopyButton } from '@journ/ok-computer/code-block'
export type {
	CodeBlockContextValue,
	CodeBlockProps,
	CopyButtonContextValue,
	CopyButtonProps,
	CopyStatus,
} from '@journ/ok-computer/code-block'
