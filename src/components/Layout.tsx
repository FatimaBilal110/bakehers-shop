import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCartSync } from "@/hooks/useCartSync";

export default function Layout() {
  const [cartOpen, setCartOpen] = useState(false);
  useCartSync();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <main className="flex-1">
        <Outlet context={{ openCart: () => setCartOpen(true) }} />
      </main>
      <footer className="border-t border-border/60 bg-secondary/40">
        <div className="container py-10 grid gap-6 md:grid-cols-3">
          <div>
            <div className="font-display text-2xl font-bold">BakeHers</div>
            <p className="text-sm text-muted-foreground italic mt-1">Where taste meets your purse.</p>
          </div>
          <div className="text-sm text-muted-foreground">
            Handcrafted cakes, donuts & breads, baked fresh daily with love and the finest ingredients.
          </div>
          <div className="text-sm text-muted-foreground md:text-right">
            © {new Date().getFullYear()} BakeHers. All rights reserved.
          </div>
        </div>
      </footer>
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
