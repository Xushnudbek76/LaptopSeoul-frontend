---
name: frontend-design
description: Token-efficient UI/UX design rules for building clean, modern web interfaces
---

# Frontend Design Rules

Apply these rules when building or refactoring UI components and pages.

## Typography
- Use a strict modular scale (e.g., `12 / 14 / 16 / 20 / 24 / 32px`); limit to 2 font families max.
- Keep body line-height `1.5`, headings `1.15–1.25`, and line length `45–75ch`.
- Establish hierarchy through size, weight, and opacity—not excessive borders or boxes.

## Spacing & Layout
- Use an 8px spacing scale (`4, 8, 12, 16, 24, 32, 48, 64px`) via CSS variables or theme tokens.
- Build mobile-first responsive layouts with CSS Grid for page/card structure and Flexbox for alignment.
- Maintain consistent inner padding, generous whitespace, and zero horizontal overflow across breakpoints.

## Color & Contrast
- Limit the palette to 1 neutral surface scale, 1 primary accent, and semantic status colors.
- Meet WCAG AA contrast: at least `4.5:1` for body text and `3:1` for large text and UI controls.
- Use elevation or subtle `1px` borders to separate surfaces; avoid heavy drop shadows.

## Interactive States & Accessibility
- Style every interactive element for `hover`, `active`, `disabled`, and `focus-visible` states.
- Use semantic HTML (`button`, `a`, `nav`, `main`, `label`), keyboard navigation, and `aria-*` only when needed.
- Provide clear loading, empty, and error states; respect `prefers-reduced-motion`.

## Code Quality
- Write minimal, modular components using existing theme/design tokens rather than one-off inline styles.
- Avoid filler comments, dead code, and redundant wrappers; rely on clear naming.
