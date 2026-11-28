'use client'

import type { ReactNode } from 'react'
import * as Nude from '@journ/nude/form-parts'
import type { ComponentPropsWithRef } from 'react'
import { Field as StyledField } from './field'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'
const FieldProvider: typeof Nude.FieldProvider = Nude.FieldProvider
const Provider: typeof Nude.Provider = Nude.Provider
const Frame = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Frame>): ReactNode => (
	<Nude.Frame {...props} className={cn('flex flex-col gap-4', className)} />
)
const Field: typeof Nude.Field = Nude.Field
const Item = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Item>): ReactNode => (
	<Nude.Item {...props} className={cn('flex flex-col gap-2', className)} />
)
const Control: typeof Nude.Control = Nude.Control
const Label: typeof StyledField.Label = StyledField.Label
const Description: typeof StyledField.Description = StyledField.Description
const Error = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Error>): ReactNode => (
	<Nude.Error {...props} className={cn(mutedText, 'text-bloom-coral', className)} />
)
const useFormField: typeof Nude.useFormField = Nude.useFormField
export { FieldProvider, Provider, Frame, Field, Item, Control, Error, Label, Description, useFormField }
