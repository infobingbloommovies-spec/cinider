# TV Remote Focus and Theater Cards

## Build
- Add directional remote/keyboard navigation across the left ad rail, center player controls, and right recommendation/episode rail.
- Give every remote target a strong Cinider focus ring, raised state, and automatic scroll-into-view behavior.
- Restyle recommendation and episode cards after the supplied TV reference: wide landscape artwork, compact metadata overlays, and a bold selected state.
- Keep phone and tablet layouts and all existing playback behavior unchanged.

## Technical details
- Use a shared spatial-navigation hook based on each target's screen position, so arrow keys choose the nearest item in the requested direction.
- Mark theater zones and focus targets explicitly; keep ad iframes isolated while making each ad tile remote-focusable.
- Verify movie and TV watch pages at desktop and TV dimensions, including arrow movement and Enter activation, then confirm a clean build.
