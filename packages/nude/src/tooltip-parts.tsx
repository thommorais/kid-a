'use client'
import { createRoot, createTrigger, type RootProps, type TriggerProps } from './lib/floating'
import type { JSX } from 'react'
const Root: (props: RootProps) => JSX.Element = createRoot('tooltip')
const Trigger: (props: TriggerProps<'button'>) => JSX.Element = createTrigger('button')
export { Root, Trigger }
export { Content, Provider } from './lib/floating'
