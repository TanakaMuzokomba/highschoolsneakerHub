import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, School, Ruler, Palette, Search, CheckCircle2, UserPlus, ShoppingBag, Trophy, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import heroImg from "@/assets/hero-sneaker.jpg";

type Listing = {
  id: string;
  shoe_name: string;
  size: string;
  color: string;
  school: string;
  price: number | null;
  condition: string;
  image_url: string | null;
  created_at: string;
  user_id: string;
};

export const Route = createFileRoute("/")({
  component: BrowsePage,
});

function BrowsePage() {
  const [q, setQ] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) throw error;
      return data as Listing[];
    },
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter(
      (l) =>
        l.shoe_name.toLowerCase().includes(term) ||
        l.school.toLowerCase().includes(term) ||
        l.color.toLowerCase().includes(term),
    );
  }, [data, q]);

  return (
    <div>
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-border"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Built for high school students
            </span>
            <h1 className="text-5xl leading-[1.05] md:text-6xl">
              Order fresh sneakers <span className="text-primary">without leaving class.</span>
            </h1>
            <p className="mt-6 max-w-md text-base text-muted-foreground md:text-lg">
              High School Sneaker Hub lets students place sneaker orders in seconds —
              pick your size, color and school, and we handle the rest.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/sell">
                  Place an order <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#how-it-works">How it works</a>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <a href="#feed">Browse sneakers</a>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Free to join</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> All schools welcome</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Installs like an app</li>
            </ul>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-primary/10 blur-3xl" aria-hidden />
            <img
              src={heroImg}
              alt="Blue and white sneakers floating on a soft light background"
              width={1600}
              height={1200}
              className="relative aspect-[4/3] w-full rounded-2xl object-cover shadow-xl ring-1 ring-border"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
              How it works
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl">Order sneakers in 3 easy steps</h2>
            <p className="mt-3 text-sm text-muted-foreground md:text-base">
              From your desk to your doorstep — no lines, no hassle.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: UserPlus, title: "Create your account", desc: "Sign up with your name, school and email in under a minute." },
              { icon: ShoppingBag, title: "Place your order", desc: "Pick the shoe, size, color and upload a photo of the pair you want." },
              { icon: Trophy, title: "Get your sneakers", desc: "We deliver to your school. Top liked shoe wins a free pair + $20." },
            ].map((s, i) => (
              <div key={i} className="relative rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Step {i + 1}</div>
                <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feed */}
      <section id="feed" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl md:text-4xl">The drop</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Fresh listings from students across every school.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search shoe, school, color..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-primary">Monthly giveaway</div>
            <p className="mt-1 text-base font-extrabold leading-snug text-foreground md:text-lg">
              One with the best shoe likes gets away with a pair of shoes and{" "}
              <span className="text-primary">$20 USD</span> on top.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-card" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
      <h3 className="text-2xl">Nothing on the shelf yet</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        Be the first to drop a pair. Your school gets the heat before anyone else.
      </p>
      <Button asChild className="btn-neon hover:btn-neon-hover mt-6">
        <Link to="/sell">List the first shoe</Link>
      </Button>
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_20px_60px_-20px_oklch(0.89_0.22_118_/_0.4)]">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.shoe_name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted-foreground">
            No photo
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur">
          {listing.condition}
        </span>
        {listing.price != null && (
          <span className="absolute right-3 top-3 rounded-md bg-primary px-2.5 py-1 text-sm font-black text-primary-foreground">
            ${Number(listing.price).toFixed(0)}
          </span>
        )}
      </div>
      <div className="space-y-3 p-4">
        <h3 className="text-lg leading-tight line-clamp-2">{listing.shoe_name}</h3>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Tag icon={<Ruler className="h-3 w-3" />}>Size {listing.size}</Tag>
          <Tag icon={<Palette className="h-3 w-3" />}>{listing.color}</Tag>
          <Tag icon={<School className="h-3 w-3" />}>{listing.school}</Tag>
        </div>
      </div>
    </article>
  );
}

function Tag({ children, icon }: { children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-1">
      {icon}
      {children}
    </span>
  );
}
