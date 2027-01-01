# What was built

The plan in `PROPOSAL.md`, on this branch only. Palette A with its dark variant. Skill ratings kept.

    npm install
    npm run dev      # local preview
    npm test         # content, layout, search and relation checks
    npm run build    # includes prerendering the profile view

Content lives in `src/content/`. The scripts in this folder produced the first version of those files
and the mockups; they are history, and `seed-content.mjs` would overwrite hand edits.

## Second pass: decluttered

- The tree is three levels (root, branch, item) with five branches; one branch is open at a time.
- About and Contact are panels, not branches.
- A skill gets a node only with two or more pieces of evidence; the rest sit under "Other skills".
  This is computed, so adding evidence promotes a skill automatically.
- Experience is one node per company. Writing is a flat list, with the interview series as one node.
- Nodes are rounded boxes tinted by branch, on a dot grid, as in the first design. The legend,
  overview card and "Expand 2 levels" are gone.
- The detail panel takes half the width on desktop and half the height on tablets.
- The Profile view has a fixed identity sidebar and uses the full width beside it.
- Each tool's run command was copied from `origin/main` as of 2027-01-02. Experience, About, skill
  and article wording is from the branch point.
- `pinned` on a skill draws it even with one piece of evidence (Kubernetes).
- `src/components/Cards.tsx` holds the experience cards, skill matrix, project cards and badge wall.
- Opening Credentials shows all certificates in the panel; each one opens as a certificate.
- Profile order: Credentials, Experience, Skills, Projects, Writing, About, Contact.
- The tree fits itself to the screen; search no longer changes the tree while you type.

`PROPOSAL.md` and `mockups.html` describe the first design and are kept for comparison.

## Differences from the proposal

- Display order is the order in each file; there is no `order` field.
- New nodes fade and slide in. They do not grow out of the parent.
- Curve animation on connectors does not run in Safari; they move at once.
- The animated count-up on the four stats is gone.
- `short` in a content file sets the tree label for a long title.

## Not checked

- No axe scan and no screen-reader pass.
- Not tried in Safari or Firefox, or on a real phone or tablet (drag and pinch are untested).
- The contact form was not submitted, to avoid sending a real message.
- Fullscreen, zoom buttons and "Copy link" were not exercised.
