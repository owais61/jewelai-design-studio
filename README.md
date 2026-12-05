# JewelAI Design Studio

Build a demo web app "JewelAI" (MVP, frontend only, mock data, no real API).



Style: elegant, dark navy + gold, clean, responsive.



Pages:

1. Login: email + password (fake auth). 3 demo jewellers: Jeweller A, B, C. Each sees ONLY their own designs (store in localStorage per user).

2. Create Design: prompt textbox + optional reference image upload + "Generate" button. Show a 2s loader, then 4 jewellery placeholder images (use unsplash jewellery image URLs).

3. After generating, for each image show:

   - Similarity score (random 5-95%) with badge: Low (green), Medium (amber), High (red).

   - Quality check: Pass/Fail.

   - If High similarity: warning "Possible similarity. Regenerate or send for review."

   - Buttons: Approve, Regenerate, Send for review.

   - Approve and Download are disabled unless similarity scan and quality check are done and passed.

4. My Designs (private gallery): cards with image, prompt, date, status (Approved / Under review).

5. Design Record page: table of approved/downloaded designs with columns: Record ID (DR-2026-0001), Design, User, Prompt, Image fingerprint (fake hash), Similarity score, Quality result, Status, Timestamp, Downloads count. Append-only (no edit/delete). Button "Download ownership report" (simple PDF or printable page).

6. Download action: adds a log entry to the record, shows a toast "Record created".



Add a small note on dashboard: "Similarity score is a warning, not proof of originality."



No QR codes. Keep code simple, few components.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/df1ef4e2-1cff-4470-a9c5-b79b34ed5ff0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
