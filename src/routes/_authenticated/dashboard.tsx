import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/tanstack-react-start";
import { listProjects, deleteProject } from "@/lib/projects.functions";
import { PromptComposer } from "@/components/PromptComposer";
import { AlertTriangle, FileText, Trash2, Loader2, Sparkles, Crown } from "lucide-react";
import { Footer } from "@/components/Footer";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { useHasUnlimited } from "@/lib/billing";
import { projectQueryKey } from "@/lib/sync-query-keys";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Your presentation dashboard — Slide Sphere" },
      { name: "description", content: "View and manage your Slide Sphere presentation decks and account plan." },
      { property: "og:title", content: "Your presentation dashboard — Slide Sphere" },
      { property: "og:description", content: "Manage your Slide Sphere presentation decks and account plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Dashboard() {
  const fetchProjects = useServerFn(listProjects);
  const del = useServerFn(deleteProject);
  const { user } = useUser();
  const accountId = user?.id;
  const router = useRouter();
  const hasUnlimited = useHasUnlimited();
  const { data, error, isError, isLoading, refetch } = useQuery({
    queryKey: projectQueryKey(accountId),
    queryFn: () => fetchProjects(),
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: "always",
    refetchInterval: 5_000,
    refetchIntervalInBackground: false,
    staleTime: 0,
    retry: 2,
  });


  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Deck deleted"); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary border text-xs text-muted-foreground mb-5">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.05]">
          What should we <span className="italic text-gradient-ember">create</span> today?
        </h1>
        <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
          Describe your idea, attach a document, choose your length. Slide Sphere do the rest.
        </p>
      </div>

      <div className="mb-8">
        <PromptComposer onCreated={() => refetch()} />
      </div>

      {/* Plan status */}
      <div className="mb-12 glass border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`grid place-items-center w-10 h-10 rounded-xl ${hasUnlimited ? "bg-gradient-to-br from-amber-400 to-fuchsia-500" : "bg-secondary"}`}>
            {hasUnlimited ? <Crown className="w-5 h-5 text-white" /> : <Sparkles className="w-5 h-5 text-primary" />}
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Current plan</div>
            <div className="font-display text-lg text-ink">
              {hasUnlimited ? "Unlimited Plan" : "Free Plan"}
              {hasUnlimited && (
                <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-fuchsia-500 text-white">
                  Premium
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {hasUnlimited
                ? "12–15 slide decks unlocked. Thanks for supporting Slide Sphere."
                : "Generate decks up to 12 slides. Upgrade to unlock 12–15."}
            </p>
          </div>
        </div>
        {hasUnlimited ? (
          <Link to="/pricing" className="text-sm px-4 py-2 rounded-full border hover:bg-accent">
            Manage subscription
          </Link>
        ) : (
          <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-fuchsia-500 text-white shadow-glow hover:opacity-90">
            <Crown className="w-4 h-4" /> Upgrade — $1/month
          </Link>
        )}
      </div>

      {/* Projects */}
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl text-ink">Your decks</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {data?.projects.length ? `${data.projects.length} deck${data.projects.length === 1 ? "" : "s"}` : "Updates in real time"}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0,1,2,3,4,5].map(i => (
            <div key={i} className="h-48 rounded-2xl bg-card border animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="glass border rounded-3xl p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-destructive/10 grid place-items-center mb-5">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <h3 className="font-display text-2xl text-ink">Workspace data couldn't load</h3>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            {(error as Error)?.message || "Please retry. The issue has been logged for diagnosis."}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-90"
          >
            Retry
          </button>
        </div>
      ) : !data?.projects.length ? (
        <div className="glass border rounded-3xl p-14 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary grid place-items-center mb-5">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-display text-2xl text-ink">No decks yet</h3>
          <p className="text-muted-foreground mt-2">Generate your first presentation above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.projects.map((p) => (
            <div
              key={p.id}
              className="group rounded-2xl border bg-card p-5 hover:shadow-soft hover:-translate-y-0.5 transition cursor-pointer animate-fade-in"
              onClick={() => router.navigate({ to: "/editor/$id", params: { id: p.id } })}
            >
              <div className="aspect-video rounded-xl mb-4 overflow-hidden relative shadow-soft ring-1 ring-border/60">
                {p.cover_image_url ? (
                  <img src={p.cover_image_url} alt={p.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 gradient-ember" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="text-[10px] uppercase tracking-widest text-white/80">Deck</div>
                  <div className="font-display text-white text-lg leading-tight line-clamp-2">{p.title}</div>
                </div>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium text-ink truncate">{p.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Updated {formatDistanceToNow(new Date(p.updated_at), { addSuffix: true })}
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); if (confirm("Delete this deck?")) delMut.mutate(p.id); }}
                  className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
                  aria-label="Delete deck"
                >
                  {delMut.isPending && delMut.variables === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
    <Footer />
    </>
  );
}
