import type { ComponentPropsWithRef, ElementType, JSX } from 'react'

type Styled<T extends ElementType> = (props: ComponentPropsWithRef<T>) => JSX.Element

export type { Styled }
