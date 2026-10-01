# Cinider TV controls and startup experience

## What will change

- Add an **Update Servers** section to Settings listing every current player source.
  - Tapping a server opens a small editor for its replacement embed link.
  - **Update** saves that link on the current device and immediately makes the player use it for that source.
  - Each source can be restored to its built-in link.
  - Links may include `{id}`, `{type}`, `{season}`, and `{episode}` placeholders; if no `{id}` is present, Cinider appends the title ID.
- Replace the existing poster slideshow with a 10-second Cinider opening shown once per fresh app launch.
  - Animate the flame-C with firelight, sparks, and a burn/reveal effect.
  - Show the white tagline: **Cinider — More than entertainment**.
  - Fade smoothly into the app and respect reduced-motion preferences.
- Restyle the desktop/TV sidebar as distinct focusable navigation cards with stronger active and remote-focus states.
- Turn Explore into a TV-friendly search experience on desktop and TV.
  - Add a full on-screen QWERTY keyboard, space, backspace, clear, and search controls.
  - Keyboard presses update the existing search box and results.
  - Keep the normal compact search experience on phones.
  - Ensure arrow/tab focus is clear for remote and keyboard users.

## Technical details

- Store server overrides locally and notify open players immediately through a shared browser event.
- Keep the eight current server choices and URL-building rules as defaults; only the selected source is overridden.
- Mount the opening animation at the app root so it appears on every fresh launch, independent of the starting page.
- Reuse Cinider design tokens and existing button components; add only semantic fire/spark animation styling.
- Validate the project types, current preview build, and desktop/mobile layouts after implementation.
