import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { ListingCard } from "@/routes/index";

export const Route = createFileRoute("/_authenticated/my-listings")({
  head: () => ({
    meta: [{ title: "My listings — Sneaker Hub" }],
  }),
  component: MyListingsPage,
});

function MyListingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["my-listings"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user?.id;
      if (!uid) return [];
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function del(id: string) {
    if (!confirm("Delete this listing?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["my-listings"] });
    qc.invalidateQueries({ queryKey: ["listings"] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl">Your locker</h1>
          <p className="mt-2 text-sm text-muted-foreground">Everything you've listed.</p>
        </div>
        <Button asChild className="btn-neon hover:btn-neon-hover">
          <Link to="/sell"><Plus className="h-4 w-4" /> New listing</Link>
        </Button>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-card" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <h3 className="text-2xl">No listings yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Post your first pair to get started.</p>
            <Button asChild className="btn-neon hover:btn-neon-hover mt-6">
              <Link to="/sell">List a shoe</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((l) => (
              <div key={l.id} className="relative">
                <ListingCard listing={l as never} />
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => del(l.id)}
                  className="absolute right-2 bottom-2"
                  title="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}