The modal — a decision or a short form that has to be settled before the page continues.

## When to use

For a commit the user must confirm, a focused form, or a destructive action that needs a deliberate second step. Not for information the page could simply show, and not for anything long enough to be its own screen. One dialog at a time; never stack them.

## What the consumer provides

A trigger, and the parts in order. `DialogBody` is the only part that scrolls — the header and footer stay put, so a long form keeps its actions visible.

```tsx
<Dialog>
  <DialogTrigger asChild><Button>Assign</Button></DialogTrigger>
  <DialogContent size="md">
    <DialogHeader>
      <DialogTitle>Assign this application</DialogTitle>
      <DialogDescription>The assignee is notified straight away.</DialogDescription>
    </DialogHeader>
    <DialogBody><Field label="Analyst" htmlFor="a"><Input id="a" /></Field></DialogBody>
    <DialogFooter>
      <DialogClose asChild><Button hierarchy="secondary-gray">Cancel</Button></DialogClose>
      <Button>Assign</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## The four shapes the site documents

- **Form** — an editable task on top of the page. Icon slot, Cancel / Save, `gray-900` primary.
- **Details** — read-first content with a single commit action: a record preview, an audit entry, meta.
- **Status** — a post-action moment. The header icon carries the status; one follow-up action.
- **Destructive** — `intent="destructive"`, which turns the title red, defaults the icon to the error intent and moves initial focus to Cancel.

## Rules

- **Destructive work sets `intent="destructive"` on `DialogContent`, not just a red button.** The intent turns the title red, defaults the header icon to the error intent, and moves initial focus to *Cancel* — so a reflexive Enter backs out instead of deleting. Pair it with `destructive-primary` on the confirm button.
- Sizes: `sm` (400px) for a confirm, `md` (480px, the default) for a short form, `lg` (600px) for a form with two columns or a letter preview, `xl` (720px) only when the content genuinely needs it.
- Initial focus defaults to the last footer button, so Enter commits. That is right for routine dialogs and wrong for destructive ones, which is why `intent` flips it. Pass a ref to `initialFocus` when the first useful stop is a field instead.
- Set `preventClose` once the form is dirty, so an overlay click doesn't throw away typing. The top-right X still closes — that is an explicit choice by the user. Use `onClosePrevented` to say why nothing happened.
- Set `isSubmitting` during an async commit. It blocks Esc and overlay dismissal, sets `aria-busy`, and runs a brand-orange progress bar along the top edge. You still wire the button's own `loading`.
- The title is the decision, not the feature: "Delete this decision?" beats "Delete". The description carries the consequence.
- `DialogHeader` takes an optional `icon` with `iconIntent` and a `theme`. Use one for status moments; leave it off plain forms, where the title carries the scent on its own.
