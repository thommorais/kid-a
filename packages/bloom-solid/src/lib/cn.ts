import type { JSX } from '@solidjs/web'
import { cn as mergeClasses } from 'tailwind-variants'

const cn = (...classes: JSX.ClassValue[]): string => mergeClasses(...classes) ?? ''

export { cn }
