import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(30),
  address: z.string().trim().min(5).max(300),
});

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = schema.safeParse(form);
    if (!res.success) {
      toast.error("Please fill all delivery details.");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .insert({
          user_id: user?.id ?? null,
          customer_name: res.data.name,
          phone: res.data.phone,
          address: res.data.address,
          notes: form.notes || null,
          items: items as any,
          total_price: total(),
          cake_config: items.find((i) => i.config)?.config ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;
      clear();
      setDone(`BH-${data.id.slice(0, 8).toUpperCase()}`);
    } catch (err: any) {
      toast.error(err.message ?? "Could not place order.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="container py-24 text-center max-w-lg animate-scale-in">
        <CheckCircle2 className="w-20 h-20 mx-auto text-primary" />
        <h1 className="font-display text-4xl font-bold mt-4">Order placed!</h1>
        <p className="text-muted-foreground mt-2">Your order <strong>{done}</strong> is in the oven. We'll be in touch soon.</p>
        <Button asChild variant="hero" size="lg" className="mt-8"><Link to="/">Back to home</Link></Button>
      </div>
    );
  }

  return (
    <div className="container py-12 md:py-16">
      <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 text-primary">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        <form onSubmit={submit} className="bg-card rounded-3xl shadow-card p-6 md:p-8 space-y-4 border border-border/50">
          <h2 className="font-display text-2xl font-bold">Delivery details</h2>
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-12 rounded-2xl bg-background" />
          <Input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-12 rounded-2xl bg-background" />
          <Textarea placeholder="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="min-h-24 rounded-2xl bg-background" />
          <Textarea placeholder="Notes (optional) — allergies, delivery time..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="min-h-20 rounded-2xl bg-background" />
          <Button type="submit" variant="hero" size="lg" className="w-full h-14 rounded-2xl shadow-lg shadow-primary/20" disabled={busy}>
            {/* Updated to Rs. and used toLocaleString */}
            {busy ? "Placing order..." : `Place order · Rs. ${total().toLocaleString()}`}
          </Button>
          {!user && (
            <p className="text-xs text-muted-foreground text-center">
              <Link to="/auth" className="text-primary font-semibold">Sign in</Link> to track your orders.
            </p>
          )}
        </form>

        <aside className="bg-card rounded-3xl shadow-card p-6 h-fit lg:sticky lg:top-28 border border-border/50">
          <h2 className="font-display text-2xl font-bold mb-4">Order summary</h2>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">Your cart is empty. <Link to="/donuts" className="text-primary font-semibold">Shop now →</Link></p>
          ) : (
            <>
              <ul className="space-y-3 mb-4">
                {items.map((i) => (
                  <li key={i.id} className="flex justify-between text-sm">
                    <span className="truncate pr-2 font-medium">{i.name} × {i.qty}</span>
                    {/* Updated to Rs. and used toLocaleString */}
                    <span className="font-bold text-primary">Rs. {(i.price * i.qty).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-dashed pt-4 flex justify-between items-center">
                <span className="text-muted-foreground font-medium uppercase text-xs tracking-widest">Total Amount</span>
                {/* Updated to Rs. and used toLocaleString */}
                <span className="font-display text-2xl font-bold text-primary">Rs. {total().toLocaleString()}</span>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}