'use client'
import { createRoot, createTrigger, type RootProps, type TriggerProps } from './lib/floating'
import type { JSX } from 'react'
const Root: (props: RootProps) => JSX.Element = createRoot('popover')
const Trigger: (props: TriggerProps<'button'>) => JSX.Element = createTrigger('button')
export { Root, Trigger }
export { Content, Close } from './lib/floating'
