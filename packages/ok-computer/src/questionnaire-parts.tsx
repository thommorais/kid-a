'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import type { Styled } from '@journ/nude/styled'
import { useId, type ComponentPropsWithRef, type JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type QuestionItem = { id: string; question: string; options: readonly string[]; multiple?: boolean }
type Answers = Record<string, string[]>
type QuestionnaireContextValue = { meta: { name: (question: QuestionItem) => string } }
type QuestionContextValue = { state: { question: QuestionItem; name: string } }
type RootProps = Omit<ComponentPropsWithRef<'form'>, 'onSubmit'> & {
	questions: readonly QuestionItem[]
	onSubmit: (answers: Answers) => void
}
type QuestionProps = ComponentPropsWithRef<'fieldset'> & { question: QuestionItem }
type OptionProps = ComponentPropsWithRef<'label'> & { option: string }

const [QuestionnaireContext, useQuestionnaireContext] =
	createRequiredContext<QuestionnaireContextValue>('Questionnaire.Root')
const useQuestionnaire: () => QuestionnaireContextValue = useQuestionnaireContext
const [QuestionContext, useQuestionContext] = createRequiredContext<QuestionContextValue>('Questionnaire.Question')
const useQuestion: () => QuestionContextValue = useQuestionContext

const Root = ({ questions, onSubmit, ...props }: RootProps): JSX.Element => {
	const id = useId()
	const name = (question: QuestionItem) => id + question.id
	return (
		<QuestionnaireContext value={{ meta: { name } }}>
			<form
				data-slot='questionnaire'
				{...props}
				onSubmit={event => {
					event.preventDefault()
					const data = new FormData(event.currentTarget)
					onSubmit(
						Object.fromEntries(questions.map(question => [question.id, data.getAll(name(question)).map(String)])),
					)
				}}
			/>
		</QuestionnaireContext>
	)
}

const Question = ({ question, ...props }: QuestionProps): JSX.Element => {
	const { meta } = useQuestionnaire()
	return (
		<QuestionContext value={{ state: { question, name: meta.name(question) } }}>
			<fieldset data-slot='questionnaire-question' data-multiple={question.multiple ? '' : undefined} {...props} />
		</QuestionContext>
	)
}

const Legend: Styled<'legend'> = ({ children, ...props }) => {
	const { state } = useQuestion()
	return (
		<legend data-slot='questionnaire-legend' {...props}>
			{children ?? state.question.question}
		</legend>
	)
}

const Option = ({ option, children, ...props }: OptionProps): JSX.Element => {
	const { question, name } = useQuestion().state
	return (
		<label data-slot='questionnaire-option' {...props}>
			<input type={question.multiple ? 'checkbox' : 'radio'} name={name} required={!question.multiple} value={option} />
			{children ?? option}
		</label>
	)
}

const Submit = (props: ActionProps): JSX.Element => <Button data-slot='questionnaire-submit' {...props} type='submit' />

export { Legend, Option, Question, Root, Submit, useQuestion, useQuestionnaire }
export type {
	Answers,
	OptionProps,
	QuestionContextValue,
	QuestionItem,
	QuestionnaireContextValue,
	QuestionProps,
	RootProps,
}
