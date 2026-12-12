---
description: UI rules - all UI must be built with shadcn/ui components
applyTo: "app/**/*.tsx,components/**/*.tsx"
---

# UI instructions (shadcn/ui)

All UI in this app MUST be built with shadcn/ui components. Do not create custom components unless absolutely necessary. Before writing any UI, load the `shadcn` skill (`.agents/skills/shadcn/SKILL.md`) and follow its rules; it is the source of truth for up-to-date usage.

## Project setup (from `npx shadcn@latest info`)

- Framework: Next.js App Router, RSC enabled (`"use client"` is required for hooks, event handlers, browser APIs).
- Base: **`base` (Base UI)** - NOT Radix. Use the `render` prop for custom triggers, never `asChild`. See `.agents/skills/shadcn/rules/base-vs-radix.md`.
- Style: `base-nova`, Tailwind v4, global CSS in `app/globals.css` (edit it; never create another CSS file).
- Icons: `lucide-react`.
- Aliases: `@/components/ui` (components), `@/lib/utils` (`cn`), `@/hooks`, `@/lib`.
- Toasts: use the `toast` component for Base UI (`toast.add()`), not `sonner`.

Run the CLI through `npx shadcn@latest`. Run `npx shadcn@latest info` to refresh this context.

## Workflow

1. Check `components/ui/` for installed components before adding or importing anything. Don't re-add installed ones.
2. If a component is missing, find it with `npx shadcn@latest search @shadcn -q "<term>"` and install it with `npx shadcn@latest add <name>`. Never hand-write a shadcn component.
3. Before using a component, run `npx shadcn@latest docs <component>` and fetch the returned URLs to confirm the current API.
4. After adding a component or block, read the added files and fix imports, composition and icon library.
5. Never use `--overwrite` or modify files in `components/ui/` without explicit user approval. Preview upstream changes with `--dry-run` / `--diff`.
6. When asked to add a block or component from a registry, don't guess the registry - ask which one.

## Custom components

Allowed only when no shadcn component or composition covers the need. If one is necessary:

- Compose it from shadcn components; put it in `components/` (not `components/ui/`).
- Style it with semantic tokens and `cn()`.
- Keep it small, and say in the PR/response why no shadcn component sufficed.

Prefer composition (e.g. Tabs + Card + form controls, Sidebar + Card + Table) over new components.

## Critical rules

Full Incorrect/Correct examples live in `.agents/skills/shadcn/rules/`.

### Styling

- `className` is for layout only; don't override component colors or typography. Use built-in variants (`variant`, `size`) first.
- Semantic colors only (`bg-primary`, `text-muted-foreground`); no raw colors like `bg-blue-500` and no manual `dark:` color overrides.
- No `space-x-*` / `space-y-*`; use `flex` + `gap-*` (`flex flex-col gap-4`).
- `size-*` when width equals height; `truncate` shorthand.
- Conditional classes via `cn()`, not template-literal ternaries.
- No manual `z-index` on Dialog, Sheet, Popover, etc.

### Forms

- Layout with `FieldGroup` + `Field` (`FieldLabel`, `FieldDescription`, `FieldError`); never `div` + `space-y-*`/`grid gap-*`.
- Group related checkboxes/radios with `FieldSet` + `FieldLegend`.
- Validation: `data-invalid` on `Field`, `aria-invalid` on the control; disabled: `data-disabled` on `Field`, `disabled` on the control.
- Inputs with adornments/buttons use `InputGroup` + `InputGroupInput`/`InputGroupTextarea` + `InputGroupAddon`.
- 2-7 option sets use `ToggleGroup`, not looped `Button`s.

### Composition

- Items go inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`).
- `Dialog`, `Sheet`, `Drawer` always need a title (`DialogTitle`, etc.); use `className="sr-only"` if hidden.
- Full `Card` composition: `CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`.
- `TabsTrigger` only inside `TabsList`; `Avatar` always has `AvatarFallback`.
- Use components instead of custom markup: `Alert` for callouts, `Empty` for empty states, `Separator` instead of `<hr>`/border divs, `Skeleton` for loading, `Badge` instead of styled spans.
- Button has no `isLoading`; compose `Spinner` + `data-icon` + `disabled`.

### Icons

- Icons in `Button` use `data-icon="inline-start"` / `"inline-end"`.
- No sizing classes (`size-4`, `w-4 h-4`) on icons inside components.
- Pass icons as component objects (`icon={CheckIcon}`), not string keys.

## Component selection

| Need | Use |
| --- | --- |
| Actions | `Button` |
| Form inputs | `Input`, `Select`, `Combobox`, `Switch`, `Checkbox`, `RadioGroup`, `Textarea`, `InputOTP`, `Slider` |
| Data display | `Table`, `Card`, `Badge`, `Avatar` |
| Navigation | `Sidebar`, `NavigationMenu`, `Breadcrumb`, `Tabs`, `Pagination` |
| Overlays | `Dialog`, `Sheet`, `Drawer`, `AlertDialog` |
| Feedback | `toast`, `Alert`, `Progress`, `Skeleton`, `Spinner` |
| Layout | `Card`, `Separator`, `Resizable`, `ScrollArea`, `Accordion`, `Collapsible` |
| Menus | `DropdownMenu`, `ContextMenu`, `Menubar` |
| Tooltips / info | `Tooltip`, `HoverCard`, `Popover` |
| Empty states | `Empty` |
