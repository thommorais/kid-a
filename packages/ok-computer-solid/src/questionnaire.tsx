import type { JSX } from '@solidjs/web'
import { createUniqueId, For, Show } from 'solid-js'
export type Question = { id: string; question: string; options: readonly string[]; multiple?: boolean }
export type QuestionnaireProps = {
	questions: readonly Question[]
	onSubmit: (answers: Record<string, string[]>) => void
	class?: string
}
export const Questionnaire = (props: QuestionnaireProps): JSX.Element => {
	const id = createUniqueId()
	return (
		<form
			class={props.class}
			data-slot='ok-questions'
			onSubmit={event => {
				event.preventDefault()
				const data = new FormData(event.currentTarget)
				props.onSubmit(Object.fromEntries(props.questions.map(q => [q.id, data.getAll(id + q.id).map(String)])))
			}}
		>
			<For each={props.questions}>
				{q => (
					<fieldset>
						<legend>{q.question}</legend>
						<For each={q.options}>
							{option => (
								<label>
									<Show when={q.multiple} fallback={<input type='radio' name={id + q.id} required value={option} />}>
										<input type='checkbox' name={id + q.id} value={option} />
									</Show>
									{option}
								</label>
							)}
						</For>
					</fieldset>
				)}
			</For>
			<button type='submit' class='ok-action ok-primary'>
				Submit
			</button>
		</form>
	)
}
