# Cross-Deployment Data Consistency

## What will change

- Keep the existing shared database and server-side data operations as the single source of truth.
- Detect a mismatch between the browser and server database URLs within a deployment, rather than silently reading different databases.
- Scope dashboard and credit caches to the signed-in account so changing accounts cannot briefly show another user's cached data.
- Keep the existing five-second refresh, focus, and reconnect behavior; make profile read failures visible as unavailable instead of reporting a false zero balance.
- Preserve existing ownership checks, atomic credit routines, records, screens, and workflows. No database schema changes or public data subscriptions.

## Limitation

Every host still needs the same backend URL and its own server-side database credential configured. I cannot change or verify Vercel's private deployment settings here. Public database subscriptions are not safe with the current Clerk sign-in and locked-down table permissions, so this plan keeps cross-host refreshes on the existing protected server calls.

## Technical details

- Update the shared server database client to reject conflicting server/browser backend URLs.
- Include the Clerk account ID in dashboard and profile query keys.
- Route profile lookup failures through the existing sanitized error helper.
- Verify the preview and current build after the changes.