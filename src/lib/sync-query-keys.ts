export function projectQueryKey(clerkUserId: string | null | undefined) {
  return ["projects", clerkUserId ?? "anonymous"] as const;
}

export function profileQueryKey(clerkUserId: string | null | undefined) {
  return ["my-profile", clerkUserId ?? "anonymous"] as const;
}