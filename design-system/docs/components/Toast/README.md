The transient confirmation — one line that says what just happened, with an optional action.

## When to use

After an action the user took, to confirm it landed or to say why it didn't. Not for errors a field should own (that is `HelperText`), not for anything the user must act on before continuing (that is `Dialog`), and not for standing state (that is `Badge` or `StatusPill`).

## What the consumer provides

Everything, including the lifecycle. `Toast` renders the surface and nothing else — **dismissal, timers, stacking and queueing live in your own notification manager.** Pass `onClose` and `onAction` handlers; the close button only appears when `onClose` is given.

```tsx
<Toast
  intent="success"
  subject="Approved."
  message="Decision letter queued."
  onClose={() => dismiss(id)}
/>

<Toast
  intent="error"
  subject="Upload failed."
  message="Pay stub was larger than 10 MB."
  action="Retry"
  onAction={retry}
  onClose={() => dismiss(id)}
/>
```

## The spec

The site documents fourteen edge cases, and the card mirrors them: short message, long message truncated, long message wrapped, long subject, long action label, no icon, persistent error, loading, action in progress, repeated event, keyboard and hover, primary CTA, too many at once, and small screens. Those are the shapes to design against — they are where a toast usually breaks.

## Rules

- `subject` is the bold outcome and ends in a full stop — "Approved.", "Upload failed.". `message` is the detail. Together they should read as one sentence.
- Intents: `success` landed, `error` failed, `warning` landed with a caveat, `info` neutral progress, `neutral` no icon at all. Error toasts announce assertively to screen readers; the rest are polite.
- One line by default, truncated. Set `wrap` for two lines when the message genuinely needs them, which also top-aligns the icon. Three lines means it is not a toast.
- `state="loading"` swaps the icon for a spinner and hides the close button — the user cannot dismiss work in flight. `state="busy"` disables the action and spins inside it.
- `actionVariant="text"` is the default and the right choice. Reach for `primary`, which inlines a real Button, only when the action is time-sensitive and would otherwise be missed.
- `count` shows a `×N` pill for deduped toasts. Dedupe rather than stacking five identical toasts.
- `layout="compact"` hugs the content up to 560px and is the default; `full` stretches to its container, for a toast docked across a panel.
- The action is `gray-900` text against a divider, not brand orange — the three-colour rule applies here as everywhere.
