# Auth email templates

Notes live here, not in the HTML, because Supabase sends the HTML as is:
a comment inside a template goes out in every email.

## magic_link.html (sign-in email, 2026-12-09)

The Home Screen app on an iPhone opens a tapped link in Safari, not in the
app, so the learner signs in to the wrong place. This template puts the
one-time code first and keeps the link for a computer. The sign-in screen
already takes a typed code (`src/lib/sign-in-link.ts` accepts 6 to 10 digits
and calls `verifyOtp` with type `email`).

Tokens: `{{ .Token }}` is the one-time code, `{{ .ConfirmationURL }}` the
sign-in link.

Same look as `invite.html`: table layout, inline styles, dark ground, the
violet accent, Plex Mono for the wordmark and the code.

Local dev reads it through `[auth.email.template.magic_link]` in
`supabase/config.toml`. The hosted project does not read this repo: paste
the file into Authentication, Email Templates, Magic Link, subject
"your jargon sign-in code". Before that paste, the sign-in screen must
show the code box first (see the ledger), and if "Confirm email" is on in
the hosted project, the Confirm signup template needs the code too.

## invite.html

The gift invite. Its token list is in its own header comment.
