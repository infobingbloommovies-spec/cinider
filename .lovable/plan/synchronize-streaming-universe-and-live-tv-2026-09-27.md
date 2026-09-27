# Synchronize Streaming Universe and Live TV

## Changes
- Add every service from the uploaded Streaming Universe list, grouped by subscription, free, live, anime, K-drama, and regional.
- Keep each service card linked to its supplied destination and provide reliable branded fallbacks where local logo files are unavailable.
- Move custom Live TV channel storage into a shared helper so the Live TV page and home row use the same data.
- Update the home Live TV row immediately when channels are added or removed, and link each card back to its saved channel.

## Technical details
- Dispatch a same-window storage event after channel changes because native `storage` events only fire in other tabs.
- Preserve the existing browser-only channel storage and player behavior.
- Verify the app build and both mobile views after implementation.
