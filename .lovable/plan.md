# Simplified servers and cinematic Cinider opening

## What will change
- Keep each server setting to one plain website link with one Update action.
- Build the movie or episode address automatically by adding the title ID, plus season and episode when needed.
- Preserve existing saved server links and the built-in restore option.
- Replace the current opening slideshow with a 15-second Cinider sequence on black: a dark C appears, begins glowing, ignites for about six seconds, reveals Cinider and “More than entertainment,” then fades into the app.
- Keep the opening usable on smaller screens and reduce intense motion when the device requests reduced motion.

## Technical details
- Centralize automatic movie/TV path completion in the existing shared server module so Settings and playback remain synchronized.
- Use the existing Cinider flame mark and CSS animation only; no new network-loaded media.
- Verify the Settings page, movie/episode URL generation, opening timing, and current preview diagnostics.
