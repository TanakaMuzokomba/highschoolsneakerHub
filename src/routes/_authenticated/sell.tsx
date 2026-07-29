import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { z } from "zod";
import { Upload, MessageCircle, Copy, Check, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sell")({
  head: () => ({
    meta: [
      { title: "List a sneaker — Sneaker Hub" },
      { name: "description", content: "Post a pair of sneakers for students to buy." },
    ],
  }),
  component: SellPage,
});

const listingSchema = z.object({
  shoe_name: z.string().trim().min(2, "Shoe name required").max(120),
  customer_name: z.string().trim().min(2, "Your name is required").max(120),
  size: z.string().trim().min(1, "Size required").max(10),
  color: z.string().trim().min(2, "Color required").max(60),
  school: z.string().trim().min(2, "School required").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number required")
    .max(20, "Phone number too long")
    .regex(/^[+0-9 ()-]+$/, "Invalid phone number"),
  address: z.string().trim().min(5, "Delivery address required").max(300),
});

function SellPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [waMessage, setWaMessage] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [orderData, setOrderData] = useState<z.infer<typeof listingSchema> | null>(null);
  const OWNER_PHONE_NUMBER = "263712425501";
  const OWNER_PHONE_DISPLAY = "+263 71 242 5501";

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) setPreviewUrl(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = listingSchema.safeParse({
      shoe_name: fd.get("shoe_name"),
      customer_name: fd.get("customer_name"),
      size: fd.get("size"),
      color: fd.get("color"),
      school: fd.get("school"),
      phone: fd.get("phone"),
      address: fd.get("address"),
    });
    if (!parsed.success) return toast.error(parsed.error.issues[0]!.message);

    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("Not signed in");

      let image_url: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${uid}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("sneakers")
          .upload(path, file, { contentType: file.type });
        if (upErr) throw upErr;
        const { data: signed } = await supabase.storage
          .from("sneakers")
          .createSignedUrl(path, 60 * 60 * 24 * 365);
        image_url = signed?.signedUrl ?? null;
      }

      const { address: _addr, customer_name, ...rest } = parsed.data;
      const { error } = await supabase.from("listings").insert({
        user_id: uid,
        ...rest,
        condition: "new",
        price: null,
        image_url,
      });
      if (error) throw error;
      const d = parsed.data;
      const msg =
        `New sneaker order\n\n` +
        `Shoe: ${d.shoe_name}\n` +
        `Customer name: ${d.customer_name}\n` +
        `Size (US): ${d.size}\n` +
        `Color: ${d.color}\n` +
        `School: ${d.school}\n` +
        `Phone: ${d.phone}\n` +
        `Delivery address: ${d.address}`;
      const url = `https://wa.me/${OWNER_PHONE_NUMBER}?text=${encodeURIComponent(msg)}`;
      setWaUrl(url);
      setWaMessage(msg);
      setOrderData(d);
      toast.success("Order saved — tap the WhatsApp button to confirm");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create listing");
    } finally {
      setLoading(false);
    }
  }

  if (waUrl && orderData) {
    const d = orderData;
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <MessageCircle className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Order placed!</h1>
        <p className="mt-2 text-muted-foreground">
          Your order is ready. Send it on WhatsApp to {OWNER_PHONE_DISPLAY}.
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card text-left">
          <div className="border-b border-border bg-muted/50 px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Order details
            </p>
          </div>
          <dl className="divide-y divide-border text-sm">
            {[
              { label: "Shoe", value: d.shoe_name },
              { label: "Customer name", value: d.customer_name },
              { label: "Size (US)", value: d.size },
              { label: "Color", value: d.color },
              { label: "School", value: d.school },
              { label: "Phone", value: d.phone },
              { label: "Delivery address", value: d.address },
            ].map((item) => (
              <div key={item.label} className="flex items-start justify-between px-5 py-3">
                <dt className="font-medium text-muted-foreground">{item.label}</dt>
                <dd className="max-w-[60%] text-right font-semibold text-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-6 space-y-3">
          <a
            href={waUrl}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
          >
            Send order on WhatsApp
            <ArrowRight className="h-4 w-4" />
          </a>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(waMessage);
                setCopied(true);
                toast.success("Order details copied");
                setTimeout(() => setCopied(false), 2000);
              } catch {
                toast.error("Couldn't copy — long-press the text to copy");
              }
            }}
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" /> Copied
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" /> Copy order details
              </>
            )}
          </Button>
        </div>

        <div className="mt-6">
          <Button variant="ghost" onClick={() => navigate({ to: "/my-listings" })}>
            View my orders
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl">Place an order</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Fill in your order details below. We'll confirm on WhatsApp.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-8 rounded-2xl border border-border bg-card p-6">
        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            1. Sneaker details
          </h2>

          <div className="space-y-1.5">
            <Label htmlFor="shoe_name">Shoe name</Label>
            <Input id="shoe_name" name="shoe_name" placeholder="Air Jordan 4 Thunder" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="customer_name">Your name</Label>
            <Input id="customer_name" name="customer_name" placeholder="Full name" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="size">Size (US)</Label>
              <Input id="size" name="size" placeholder="10.5" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="color">Color</Label>
              <Input id="color" name="color" placeholder="Black / Volt" required />
            </div>
          </div>

          <div>
            <Label>Reference photo</Label>
            <label className="mt-1.5 flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-background hover:border-primary/60">
              {previewUrl ? (
                <img src={previewUrl} alt="preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-muted-foreground">
                  <Upload className="mb-2 h-6 w-6" />
                  <span className="text-sm">Tap to upload a photo of the shoe</span>
                </div>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={onFileChange} />
            </label>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            2. Delivery information
          </h2>

          <div className="space-y-1.5">
            <Label htmlFor="school">School</Label>
            <Input id="school" name="school" placeholder="Lincoln High" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address">Delivery address</Label>
            <Textarea
              id="address"
              name="address"
              placeholder="Street, suburb, city — plus any landmark"
              rows={3}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              placeholder="+263 71 234 5678"
              autoComplete="tel"
              required
            />
            <p className="text-xs text-muted-foreground">
              We'll reach you on WhatsApp to confirm the order.
            </p>
          </div>
        </section>

        <Button type="submit" disabled={loading} className="btn-neon hover:btn-neon-hover w-full">
          {loading ? "Placing order..." : "Place order"}
        </Button>
      </form>
    </div>
  );
}