# Bloom Solid design system

`@journ/bloom-solid` applies Bloom's visual language to SolidJS 2 primitives. It owns styles and decorative content. `@journ/nude-solid` owns state, browser behavior, keyboard navigation, and ARIA.

## Appearance

Use monochrome surfaces, hairline borders, square corners, and restrained status colors. Use Hedvig Letters Sans for body text and monospace for numbers and status labels. Load the typeface in the application or override `--font-bloom-display`.

Use `bloom-*` tokens for color. Shared light and dark pairings live in `src/lib/theme.ts`. Tone maps live in `src/lib/tones.ts`. Components must not repeat dark variants or introduce raw colors.

Primary buttons invert with the theme. Colored buttons use a solid fill. Colored cards and dialogs use a faint wash with a colored border. Secondary text uses opacity.

Use `rounded-bloom` for square shapes. The `--radius-bloom` token controls their radius. Use round shapes for badges, radio inputs, and switches.

## Composition

- Wrap the corresponding `nude-solid` part. Keep state and event handling in the primitive.
- Keep provider and root contracts intact. Re-export each compound's `useX` function for custom parts.
- Use independent parts and children. Avoid layout flags that insert or remove optional sections.
- Read reactive props where they are used. Do not destructure props in a component body.
- Use functional components and immutable data. New source files contain no code comments.
- Structural parts preserve typed `as` composition. Native control refs point to the input or select.
- Merge Solid's `class` values through the shared `cn` helper. Keep consumer overrides last.
- Remove variant props before forwarding props to the DOM.

## Controls and feedback

Use native inputs inside the Checkbox, Radio, and Switch label structures. Decorative marks must remain hidden from assistive technology. Keep inputs focusable and preserve their native form behavior.

Pressable controls use keyboard focus outlines. Touch layouts provide at least 44px hit areas. Text inputs use 16px on mobile and 14px on larger screens.

Native dialogs enter the browser's modal top layer. Closed dialogs must retain their native hidden state. Apply flex layout only under the `open` selector. The primitive manages focus and dismissal.

Use transforms and opacity for motion. Overlays and disclosures animate in and out with the presets in `@journ/nude-solid/motion`, which play nothing under reduced motion. Dialog entry lasts 100ms, popover entry 200ms and content reveal 120ms. Gate CSS animations behind `motion-safe` and remove transition motion under reduced motion.

## CSS delivery

`styles.css` includes precompiled Tailwind utilities and tokens. Consumers can use it without Tailwind.

`tokens.css` provides theme tokens, theme selection, motion utilities, and the scrollbar utility for applications that run Tailwind themselves. The visual values match React Bloom, but the Solid library has no dependency on that package.

## Scope

The catalog covers the 40 components currently available in `nude-solid`. Spinner and TouchTarget are additional presentational helpers. Add new behavioral components to `nude-solid` before introducing their Bloom style layer.

Run the package lint target to check token colors, shared theme pairings, typography, focus outlines, scrollbar styling, and spacing.

The Midday compositions follow the React Bloom reference styles. Chart rendering uses Solid SVG parts. Native popovers own combobox dismissal and focus behavior. Scenario and billing roots render no DOM, with a separate Frame for layout and keyboard navigation.
