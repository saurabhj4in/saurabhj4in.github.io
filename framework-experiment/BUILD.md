# What was built

The plan in `PROPOSAL.md`, on this branch only. Palette A with its dark variant. Skill ratings kept.

    npm install
    npm run dev      # local preview
    npm test         # content, layout, search and relation checks
    npm run build    # includes prerendering the profile view

Content lives in `src/content/`. The scripts in this folder produced the first version of those files
and the mockups; they are history, and `seed-content.mjs` would overwrite hand edits.

## Differences from the proposal

- Display order is the order in each file; there is no `order` field.
- New children fade and slide in. They do not grow out of the parent.
- Curve animation on connectors does not run in Safari; they move at once.
- The animated count-up on the four stats is gone.
- The contact form now sits in its node's panel as well as on the profile page.

## Not checked

- No axe scan and no screen-reader pass.
- Not tried in Safari or Firefox, or on a real phone or tablet (drag and pinch are untested).
- The contact form was not submitted, to avoid sending a real message.
- Fullscreen and "Copy link" were not exercised.
