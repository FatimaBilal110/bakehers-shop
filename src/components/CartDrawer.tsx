import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

export default function CartDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { items, setQty, remove, total } = useCart();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md flex flex-col bg-background">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Your Cart</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto -mx-6 px-6 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-50" />
              Your cart is empty.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3 p-3 rounded-2xl bg-card shadow-card animate-fade-in border border-border/50">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-primary/10 grid place-items-center text-primary text-xs font-bold uppercase tracking-tighter">
                    Cake
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{item.name}</div>
                  {item.config && (
                    <div className="text-[10px] text-muted-foreground line-clamp-2 uppercase font-medium">
                      {item.config.tiers} Tier · {item.config.sponge} · {item.config.filling} filling
                      {item.config.toppings.length > 0 && ` · ${item.config.toppings.length} toppings`}
                    </div>
                  )}
                  <div className="mt-1 flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-secondary rounded-full p-0.5">
                      <button onClick={() => setQty(item.id, item.qty - 1)} className="w-7 h-7 rounded-full hover:bg-background grid place-items-center"><Minus className="w-3 h-3" /></button>
                      <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                      <button onClick={() => setQty(item.id, item.qty + 1)} className="w-7 h-7 rounded-full hover:bg-background grid place-items-center"><Plus className="w-3 h-3" /></button>
                    </div>
                    {/* Changed $ to Rs. and used toLocaleString for proper formatting */}
                    <div className="font-semibold text-primary">Rs. {(item.price * item.qty).toLocaleString()}</div>
                  </div>
                </div>
                <button onClick={() => remove(item.id)} className="text-muted-foreground hover:text-destructive self-start" aria-label="Remove">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <SheetFooter className="border-t pt-4 flex-col sm:flex-col gap-3">
          <div className="flex items-center justify-between w-full">
            <span className="text-muted-foreground font-medium uppercase text-xs tracking-widest">Total</span>
            {/* Changed $ to Rs. and used toLocaleString */}
            <span className="text-2xl font-display font-bold text-primary">Rs. {total().toLocaleString()}</span>
          </div>
          <Button asChild variant="hero" size="lg" className="w-full h-14 rounded-2xl text-lg shadow-lg shadow-primary/20" disabled={items.length === 0}>
            <Link to="/checkout" onClick={() => onOpenChange(false)}>Proceed to Checkout</Link>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}