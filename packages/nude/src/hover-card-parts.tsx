'use client'
import { createRoot, createTrigger, type RootProps, type TriggerProps } from './lib/floating'
import type { JSX } from 'react'
const Root: (props: RootProps) => JSX.Element = createRoot('hover-card')
const Trigger: (props: TriggerProps<'a'>) => JSX.Element = createTrigger('a')
export { Root, Trigger }
export { Content } from './lib/floating'
