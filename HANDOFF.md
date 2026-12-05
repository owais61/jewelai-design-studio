# HANDOFF

Any AI tool continuing this project should read this file first and update it after every task.

## Project
JewelAI Design Studio: a demo MVP to show a senior how an AI jewellery design and protection platform would work. Mock data only. No real AI, no database.

## Stack
React, TanStack Start, Tailwind, Vite. Built with Lovable, synced to GitHub.

## Done
- Fake sign-in for 3 isolated demo jewellers (data kept per user in localStorage).
- Design creation: prompt, optional reference image, mock generation, mock similarity score and quality check, review actions.
- Approve/download blocked unless similarity scan and quality check pass.
- Private gallery.
- Append-only design records with printable ownership report. No QR codes: records use a record ID and an image fingerprint.
- Removed the "Lovable" author and twitter meta tags and rewrote README.

## Not done / next task
1. Verify desktop and mobile flows, run the tests, and clear preview errors (last open item in `roadmap.md`).
2. Replace placeholder jewellery images with a clearer "sample only" label.

## Folder map
- `src/routes/`: pages (`index.tsx` login, `_studio.design.tsx`, `_studio.gallery.tsx`, `_studio.records.tsx`)
- `src/lib/jewelai.ts`: mock generation, similarity and record logic
- `src/components/app-shell.tsx`: shared layout; `src/components/ui/`: UI parts, do not edit
- `src/test/`: tests

## Rules
- Keep it a simple demo with mock data.
- No QR codes.
- Do not rewrite or force-push git history (Lovable syncs from it).
- Do not edit generated files such as `src/routeTree.gen.ts`.
- After each task: update this file, commit, and push.

## Real product (later phases, not in this demo)
Real image-generation API, database and cloud storage, real similarity search (CLIP + vector search), human review, exclusivity rules, security review.
