# JewelAI Design Studio

Demo MVP of an AI jewellery design and protection platform. Frontend only, with mock data and no real AI or database.

## What the demo shows

- Fake sign-in for three demo jewellers (A, B, C). Each sees only their own designs.
- Create a design from a prompt and optional reference image (mock generation of 4 images).
- Mock similarity score and quality check. Approve and download are blocked until both pass.
- Private gallery of the jeweller's designs.
- Append-only design records (record ID, fingerprint, scores, timestamp) and a printable ownership report.

A similarity score is a warning, not proof of originality or copying.

## Run locally

```sh
npm i
npm run dev
```

See `HANDOFF.md` for current status and the next task.
