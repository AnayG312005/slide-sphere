import assert from "node:assert/strict";
import test from "node:test";
import { projectQueryKey, profileQueryKey } from "../src/lib/sync-query-keys.ts";

test("project cache entries are isolated by signed-in account", () => {
  assert.deepEqual(projectQueryKey("user_a"), ["projects", "user_a"]);
  assert.notDeepEqual(projectQueryKey("user_a"), projectQueryKey("user_b"));
});

test("credit profile cache entries are isolated by signed-in account", () => {
  assert.deepEqual(profileQueryKey("user_a"), ["my-profile", "user_a"]);
  assert.notDeepEqual(profileQueryKey("user_a"), profileQueryKey("user_b"));
});