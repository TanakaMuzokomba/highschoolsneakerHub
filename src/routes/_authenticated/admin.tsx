import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Phone, School, Ruler, Palette, Calendar } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Orders — Sneaker Hub" }] }),
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id;
    if (!uid) throw redirect({ to: "/auth" });
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", uid)
      .eq("role", "owner")
      .maybeSingle();
    if (!data) throw redirect({ to: "/" });
  },
  component: AdminPage,
});

type OrderRow = {
  id: string;
  shoe_name: string;
  size: string;
  color: string;
  school: string;
  price: number | null;
  condition: string;
  image_url: string | null;
  phone: string;
  created_at: string;
  user_id: string;
};

function AdminPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data: listings, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const rows = (listings ?? []) as OrderRow[];
      const ids = Array.from(new Set(rows.map((r) => r.user_id)));
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, display_name, school")
        .in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
      const map = new Map((profs ?? []).map((p) => [p.id, p]));
      return rows.map((r) => ({ ...r, buyer: map.get(r.user_id) }));
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Orders dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every order placed on Sneaker Hub, with contact details.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/">Back to shop</Link>
        </Button>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading orders…</div>
        ) : !data || data.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No orders yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {data.map((o) => (
              <div key={o.id} className="grid gap-4 p-4 sm:grid-cols-[80px_1fr_auto] sm:items-center">
                <div className="h-20 w-20 overflow-hidden rounded-lg bg-muted">
                  {o.image_url ? (
                    <img src={o.image_url} alt={o.shoe_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-widest text-muted-foreground">
                      No photo
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-lg font-bold">{o.shoe_name}</h3>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest">
                      {o.condition}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" /> Size {o.size}</span>
                    <span className="inline-flex items-center gap-1"><Palette className="h-3 w-3" /> {o.color}</span>
                    <span className="inline-flex items-center gap-1"><School className="h-3 w-3" /> {o.school}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-2 text-sm">
                    <span className="font-semibold">{o.buyer?.display_name ?? "Unknown student"}</span>
                    <a href={`tel:${o.phone}`} className="ml-3 inline-flex items-center gap-1 text-primary hover:underline">
                      <Phone className="h-3.5 w-3.5" /> {o.phone || "—"}
                    </a>
                  </div>
                </div>
                <div className="text-right">
                  {o.price != null && (
                    <div className="text-2xl font-black text-primary">${Number(o.price).toFixed(0)}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}