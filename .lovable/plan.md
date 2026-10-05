# Fullscreen watch experience

## What will change
- Make every movie and series card open its watch screen directly, without passing through an information page or redirect.
- Rebuild movie and series watch screens as a true fullscreen, distraction-free player inspired by the supplied Dulo page: black stage, top back/title bar, Cinider identity, and controls kept around the embedded stream.
- Keep all configured player servers visible in the fullscreen experience, with Dulo first.
- For series, add clear season and episode dropdowns on the watch screen; changing either loads that episode without leaving the fullscreen experience.
- Use in-app navigation for recommendations, episodes, back actions, and “Up next” so the app never reloads.
- Show the 15-second Cinider opening only once per browser/app launch, not again during internal navigation.
- Remove the remaining download control from the player, matching the earlier no-download requirement.
- Remove the stale ad-row references that are producing warnings on watch pages.

## Technical details
- Keep the existing `/watch/movie/:id` and `/watch/tv/:id/:season/:episode` addresses as the single playback entry points.
- Replace hard browser redirects with router navigation so React and splash state remain mounted.
- Store splash completion in session memory for the current page session, while allowing a fresh browser/app launch to show it again.
- Reuse the shared server URL builder so custom server links and automatic TMDB/season/episode completion continue working.

## Verification
- Open a movie card and confirm the fullscreen watch screen appears directly.
- Open a series card, switch season and episode, and confirm the player URL updates correctly.
- Switch servers, navigate back, open another title, and confirm the opening animation does not replay.
- Check desktop and mobile layouts, browser console, and the latest build result.
