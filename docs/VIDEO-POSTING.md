# Automated video posting (plan, 2026-12-08)

The designer: "Look into automated video posting. Handled by you". Nothing is built yet; the open questions are in Riffle
(deck `r25-posting`).

## What each platform allows today (checked 2026-12-08)

| | YouTube Shorts | Instagram Reels | TikTok |
|---|---|---|---|
| Official upload API | yes, `videos.insert` | yes, Content Publishing (container, then publish) | yes, Content Posting API |
| Account needed | a YouTube channel | a professional (Creator) account | any account |
| App setup | a Google Cloud project with an OAuth client; one sign-in by the owner | a Meta developer app; the film must sit at a public URL while it posts | a TikTok developer app |
| Review before posting publicly | none any more: Google's revision history, 2 Nov 2026, "no longer restricted to private viewing mode" | none for your own account at Standard access | an audit, no stated turnaround; until then posts are private only, to private accounts |
| Limits | 100 uploads a day per project (own quota bucket, 1 unit each) | 100 API posts per 24 h (the docs also say 50 in one place) | 5 posting users a day before audit |
| Cost | free | free | free |

Sources: developers.google.com/youtube/v3/docs/videos/insert and /revision_history; developers.facebook.com/docs/
instagram-platform/content-publishing; developers.tiktok.com content-posting-api-reference-direct-post.

## The lead's pick

1. **YouTube Shorts first.** No review, generous limits, free, and our tall films already fit.
2. **Instagram Reels second**, the same film. Needs a Creator account and a public URL for each film (a short-lived file on
   the Pages site or a Cloudflare tunnel, removed after posting).
3. **TikTok later.** Until the app passes TikTok's audit it can only post privately. Meanwhile the films can go to the
   account's drafts inbox and be posted with one tap in the app.
4. No paid scheduler (Ayrshare, Upload-Post) and no Postiz: they still need our own developer apps for these three, or cost
   a monthly fee. A small script of our own does the same.

## How it would run

- **Every night, on the PC:** pick a fight from the scenarios not posted lately, search seeds for a close, dramatic one
  (the show21 film tool already scores drama), film it tall with sound and the chosen opening, run the film-check pass,
  and write a title, a description and tags (no dialogue: titles like "73 rats vs one Paladin").
- **The designer approves:** each film goes into a Riffle "to post" deck. A go swipe is the yes; nothing goes public
  without it. A batch can be approved at once.
- **Posting:** an approved film is uploaded at a set time of day (YouTube can schedule it itself with a publish time).
  Each post is logged in `docs/posted.json` (platform, link, fight, seed, date).
- **Weekly:** views, likes and watch time per film read back from each platform into a short Riffle report, so we learn
  which fights and openings hold people.

## What only the designer can do (one time)

- Make the accounts (YouTube channel; Instagram Creator account; TikTok account) and choose the public name.
- Sign in once to let the posting script use each account. The tokens stay on the PC, outside every repo, like the Riffle
  push key.
- Make the Google Cloud and Meta developer apps, or let the lead walk through them on screen while they click.
