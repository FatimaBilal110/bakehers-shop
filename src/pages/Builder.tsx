import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBuilder } from "@/store/builder";
import { useCart } from "@/store/cart";
import { Check, ChevronLeft, ChevronRight, ShoppingBag, Weight, Layers, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useOutletContext, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Option = { value: string; label: string; swatch?: string };

const STEPS = [
  { title: "Sponge Flavor", key: "sponge" },
  { title: "Weight (lbs)", key: "size" },
  { title: "Inner Filling", key: "filling" },
  { title: "Cake Tiers", key: "tiers" },
  { title: "Outer Finish", key: "outerBase" },
  { title: "Final Toppings", key: "toppings" },
];

const SPONGES: Option[] = [
  { value: "vanilla", label: "Vanilla", swatch: "#f5e6c8" },
  { value: "chocolate", label: "Chocolate", swatch: "#5a3825" },
];

const FILLINGS: Option[] = [
  { value: "white", label: "White Cream", swatch: "#fff5ec" },
  { value: "dark", label: "Dark Cream", swatch: "#3a2418" },
];

const FRUITS: Option[] = [
  { value: "pineapple", label: "Pineapple", swatch: "#f6d365" },
  { value: "strawberry", label: "Strawberry", swatch: "#ff5d8f" },
  { value: "mixed", label: "Mixed Fruit", swatch: "#e08bb8" },
];

const OUTER_BASES: Option[] = [
  { value: "buttercream", label: "Buttercream", swatch: "#fff5ec" },
  { value: "white-ganache", label: "White Ganache", swatch: "#f8f1e4" },
  { value: "dark-ganache", label: "Dark Ganache", swatch: "#2d1b14" },
];

const TOPPINGS = [
  { group: "Chocolates", items: [{ value: "kitkat", label: "KitKat" }, { value: "dairy-milk", label: "Dairy Milk" }] },
  { group: "Fruits", items: [{ value: "strawberry", label: "Strawberry" }, { value: "pineapple", label: "Pineapple" }, { value: "mixed", label: "Mixed" }] },
  { group: "Sauces", items: [{ value: "strawberry-jam", label: "Strawberry Jam" }, { value: "butterscotch", label: "Butterscotch" }] },
  { group: "Extras", items: [{ value: "sprinkles", label: "Sprinkles" }, { value: "basic", label: "Basic" }] },
];

function OptionPill({ active, onClick, children, swatch }: { active: boolean; onClick: () => void; children: React.ReactNode; swatch?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-smooth text-left w-full ${
        active ? "border-primary bg-primary/10 shadow-soft" : "border-border bg-card hover:border-primary/50"
      }`}
    >
      {swatch && <span className="w-6 h-6 rounded-full shadow-inner ring-2 ring-background" style={{ background: swatch }} />}
      <span className="font-medium flex-1 text-sm">{children}</span>
      {active && <Check className="w-4 h-4 text-primary" />}
    </button>
  );
}

export default function Builder() {
  const b = useBuilder();
  const cart = useCart();
  const ctx = useOutletContext<{ openCart: () => void }>();
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  const handleAddToCart = async () => {
    // 1. Check if user is logged in before allowing them to add to cart
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast.error("You need an account to save your design!", {
        description: "Please sign in or sign up to proceed with your order.",
        action: {
          label: "Sign In",
          onClick: () => navigate("/auth"),
        },
      });
      return;
    }

    // 2. If logged in, proceed to add to cart
    cart.add({
      id: `custom-${Date.now()}`,
      type: "cake",
      name: `${b.size}lb ${b.tiers}-Tier Custom Cake`,
      price: b.price(),
      config: {
        sponge: b.sponge,
        size: b.size,
        filling: b.filling,
        fillingFruit: b.fillingFruit,
        tiers: b.tiers,
        outerBase: b.outerBase,
        toppings: b.toppings,
      }
    });
    toast.success("Design added to cart!");
    ctx?.openCart();
  };

  return (
    <div className="container py-10 md:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">The Cake Studio</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-2">Design Your Masterpiece</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* PREVIEW STAGE */}
        <div className="lg:sticky lg:top-28">
          <div className="relative aspect-square w-full rounded-[3rem] bg-secondary/30 shadow-inner overflow-hidden flex flex-col items-center justify-center p-12 border border-white/20">
            
            {(step === 0 || step === 2) ? (
              <div className="animate-fade-in flex flex-col items-center text-center">
                <img 
                  src={`/cake-layers/inside-${b.sponge}-${b.filling}.png`} 
                  className="w-3/4 drop-shadow-2xl" 
                  alt="Internal View" 
                />
                <div className="mt-6 bg-white/80 backdrop-blur px-4 py-2 rounded-2xl shadow-soft">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <Sparkles className="w-3 h-3" /> Inside Look: {b.sponge} & {b.filling}
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full flex flex-col items-center justify-end pb-32">
                 {b.tiers >= 3 && (
                   <img src={`/cake-layers/base-${b.outerBase}.png`} className="w-[35%] z-30 -mb-[12%] animate-bounce-in drop-shadow-lg" alt="Tier 3" />
                 )}
                 {b.tiers >= 2 && (
                   <img src={`/cake-layers/base-${b.outerBase}.png`} className="w-[55%] z-20 -mb-[18%] animate-bounce-in drop-shadow-xl" alt="Tier 2" />
                 )}
                 <img src={`/cake-layers/base-${b.outerBase}.png`} className="w-[75%] z-10 animate-fade-in drop-shadow-2xl" alt="Tier 1" />
                 
                 <div className="absolute inset-0 z-40 pointer-events-none">
                    {b.toppings.map((t, idx) => {
                      const positions = [
                        { top: '10%', left: '17%', scale: '1' },
                        { top: '10%', right: '4%', scale: '1' },
                        { top: '35%', left: '-2%', scale: '1' },
                        { top: '35%', right: '-2%', scale: '1' },
                        { bottom: '30%', left: '-6%', scale: '1' },
                        { bottom: '30%', right: '-6%', scale: '1' },
                        { bottom: '3%', left: '10%', scale: '1' },
                        { bottom: '3%', right: '10%', scale: '1' },
                        { bottom: '8%', left: '48%', scale: '1' },
                      ];
                      
                      const pos = positions[idx % positions.length];

                      return (
                        <img 
                          key={t} 
                          src={`/cake-layers/topping-${t}.png`} 
                          className="absolute object-contain animate-fade-in drop-shadow-xl" 
                          style={{ 
                            width: '24%',
                            top: pos.top,
                            bottom: pos.bottom,
                            left: pos.left,
                            right: pos.right,
                            transform: `scale(${pos.scale})`,
                            animationDelay: `${idx * 150}ms`,
                          }} 
                          alt={t} 
                        />
                      );
                    })}
                 </div>
              </div>
            )}

            <div className="absolute top-8 right-8 text-right">
              <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">Estimated Total</p>
              <p className="font-display text-4xl font-bold text-primary">Rs. {b.price().toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="bg-card rounded-[2.5rem] shadow-card p-6 md:p-10 border border-border/50">
          <div className="flex items-center gap-2 mb-8 overflow-x-auto no-scrollbar pb-2">
            {STEPS.map((s, i) => (
              <div key={s.key} className={`w-3 h-3 rounded-full transition-all duration-500 ${i === step ? "bg-primary w-8" : i < step ? "bg-primary/40" : "bg-secondary"}`} />
            ))}
          </div>

          <div key={step} className="animate-fade-in min-h-[450px]">
            <h2 className="font-display text-3xl font-bold mb-1">{STEPS[step].title}</h2>
            <p className="text-muted-foreground text-sm mb-8">Customize your cake's {STEPS[step].key}.</p>

            {step === 0 && (
              <div className="grid grid-cols-2 gap-4">
                {SPONGES.map(o => (
                  <OptionPill key={o.value} active={b.sponge === o.value} onClick={() => b.setSponge(o.value as any)} swatch={o.swatch}>{o.label}</OptionPill>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-8">
                <div className="flex items-center justify-between p-8 bg-secondary/20 rounded-[2rem] border border-border/50">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary"><Weight className="w-7 h-7" /></div>
                    <div>
                      <p className="font-black text-2xl">{b.size} LBS</p>
                      <p className="text-xs text-muted-foreground">Approx. {b.size * 6} servings</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="icon" onClick={() => b.setSize(Math.max(1, b.size - 1))}>-</Button>
                    <Button variant="outline" size="icon" onClick={() => b.setSize(Math.min(10, b.size + 1))}>+</Button>
                  </div>
                </div>
                <input type="range" min="1" max="10" value={b.size} onChange={(e) => b.setSize(parseInt(e.target.value))} className="w-full accent-primary" />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4">
                  {FILLINGS.map(o => (
                    <OptionPill key={o.value} active={b.filling === o.value} onClick={() => b.setFilling(o.value as any)} swatch={o.swatch}>{o.label}</OptionPill>
                  ))}
                </div>
                <div className="pt-8 border-t border-dashed">
                  <p className="text-xs uppercase tracking-widest font-black text-muted-foreground mb-4">Fruit Filling</p>
                  <div className="grid grid-cols-3 gap-3">
                    {FRUITS.map(o => (
                      <OptionPill key={o.value} active={b.fillingFruit === o.value} onClick={() => b.setFillingFruit(o.value)} swatch={o.swatch}>{o.label}</OptionPill>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map(n => (
                  <button key={n} onClick={() => b.setTiers(n as any)} className={`p-8 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-4 ${b.tiers === n ? 'border-primary bg-primary/5 shadow-soft scale-105' : 'border-border bg-card'}`}>
                    <Layers className={`w-8 h-8 ${b.tiers === n ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className="font-black text-lg">{n} Tier{n > 1 ? 's' : ''}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="grid grid-cols-1 gap-4">
                {OUTER_BASES.map(o => (
                  <OptionPill key={o.value} active={b.outerBase === o.value} onClick={() => b.setOuterBase(o.value as any)} swatch={o.swatch}>{o.label}</OptionPill>
                ))}
              </div>
            )}

            {step === 5 && (
              <div className="space-y-8 h-[400px] overflow-y-auto pr-4 no-scrollbar">
                {TOPPINGS.map(g => (
                  <div key={g.group}>
                    <p className="text-[10px] uppercase tracking-widest font-black text-muted-foreground mb-4">{g.group}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {g.items.map(o => (
                        <OptionPill key={o.value} active={b.toppings.includes(o.value)} onClick={() => b.toggleTopping(o.value)}>{o.label}</OptionPill>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-10 pt-8 border-t border-border flex items-center justify-between">
            <Button variant="ghost" size="lg" onClick={prev} disabled={step === 0}><ChevronLeft className="mr-2 h-5 w-5" /> Back</Button>
            {step < STEPS.length - 1 ? (
              <Button variant="hero" size="xl" onClick={next}>Next Step <ChevronRight className="ml-2 h-5 w-5" /></Button>
            ) : (
              <Button variant="hero" size="xl" onClick={handleAddToCart}><ShoppingBag className="mr-2 h-5 w-5" /> Add to Cart</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}