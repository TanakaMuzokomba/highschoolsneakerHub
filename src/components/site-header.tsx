import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogOut, Plus, User as UserIcon, Download, ShoppingBag, Shield } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { usePwaInstall } from "@/hooks/use-pwa-install";

export function SiteHeader() {
  const [email, setEmail] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const router = useRouter();
  const qc = useQueryClient();
  const { installed, install } = usePwaInstall();

  useEffect(() => {
    let mounted = true;
    async function loadRole(uid: string | undefined) {
      if (!uid) return setIsOwner(false);
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid)
        .eq("role", "owner")
        .maybeSingle();
      if (mounted) setIsOwner(!!data);
    }
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setEmail(data.user?.email ?? null);
      loadRole(data.user?.id);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? null);
      loadRole(session?.user?.id);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <ShoppingBag className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-extrabold leading-none tracking-tight">
            Sneaker<span className="text-primary">Hub</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          {!installed && (
            <Button
              variant="outline"
              size="sm"
              onClick={install}
              className="hidden sm:inline-flex"
            >
              <Download className="h-4 w-4" /> Install app
            </Button>
          )}
          {email ? (
            <>
              {isOwner && (
                <Button asChild variant="ghost" size="sm">
                  <Link to="/admin">
                    <Shield className="h-4 w-4" /> Orders
                  </Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="sm">
                <Link to="/my-listings">
                  <UserIcon className="h-4 w-4" /> My orders
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/sell">
                  <Plus className="h-4 w-4" /> Place order
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={signOut} title="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth">Create account</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}