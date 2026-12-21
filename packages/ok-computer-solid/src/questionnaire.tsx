import { Button, type ButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { createUniqueId, omit, Show } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type Question = { id: string; question: string; options: readonly string[]; multiple?: boolean }
type Answers = Record<string, string[]>
type QuestionnaireContextValue = { meta: { readonly name: (question: Question) => string } }
type QuestionContextValue = { state: { readonly question: Question; readonly name: string } }
type QuestionnaireProps = Omit<JSX.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> & {
	questions: readonly Question[]
	onSubmit: (answers: Answers) => void
}

const { Provider, use: useQuestionnaire } = createPartContext<QuestionnaireContextValue>()
const { Provider: QuestionProvider, use: useQuestion } = createPartContext<QuestionContextValue>()

const Root = (props: QuestionnaireProps): JSX.Element => {
	const id = createUniqueId()
	const name = (question: Question) => id + question.id
	return (
		<Provider meta={{ name }}>
			<form
				{...omit(props, 'questions', 'onSubmit')}
				data-slot='questionnaire'
				onSubmit={event => {
					event.preventDefault()
					const data = new FormData(event.currentTarget)
					props.onSubmit(
						Object.fromEntries(props.questions.map(question => [question.id, data.getAll(name(question)).map(String)])),
					)
				}}
			/>
		</Provider>
	)
}

const QuestionPart = (props: JSX.FieldsetHTMLAttributes<HTMLFieldSetElement> & { question: Question }): JSX.Element => {
	const context = useQuestionnaire()
	return (
		<QuestionProvider
			state={{
				get question() {
					return props.question
				},
				get name() {
					return context.meta.name(props.question)
				},
			}}
		>
			<fieldset
				{...omit(props, 'question')}
				data-slot='questionnaire-question'
				data-multiple={props.question.multiple ? '' : undefined}
			/>
		</QuestionProvider>
	)
}

const Legend = (props: JSX.HTMLAttributes<HTMLLegendElement>): JSX.Element => {
	const context = useQuestion()
	return (
		<legend {...omit(props, 'children')} data-slot='questionnaire-legend'>
			{props.children ?? context.state.question.question}
		</legend>
	)
}

const Option = (props: JSX.LabelHTMLAttributes<HTMLLabelElement> & { option: string }): JSX.Element => {
	const context = useQuestion()
	return (
		<label {...omit(props, 'option', 'children')} data-slot='questionnaire-option'>
			<Show
				when={context.state.question.multiple}
				fallback={<input type='radio' name={context.state.name} required value={props.option} />}
			>
				<input type='checkbox' name={context.state.name} value={props.option} />
			</Show>
			{props.children ?? props.option}
		</label>
	)
}

const Submit = (props: Omit<ButtonProps, 'type'>): JSX.Element => (
	<Button {...props} type='submit' data-slot='questionnaire-submit' />
)

const Questionnaire = { Root, Provider, Question: QuestionPart, QuestionProvider, Legend, Option, Submit }

export { Questionnaire, useQuestion, useQuestionnaire }
export type { Answers, Question, QuestionContextValue, QuestionnaireContextValue, QuestionnaireProps }
