# Cross-deployment data consistency

- [x] Confirmed app data operations use the existing shared server-side database client and five-second refreshes.
- [x] Guard against server/browser database URL mismatches; isolate account caches and prevent false zero balances on read errors.
- [x] Run focused tests and verify the preview status.
- [ ] Apply the required package security update and confirm it remains buildable.
- [ ] Configure every external deployment with the same backend URL and server credential (blocked: external hosting settings are unavailable here).