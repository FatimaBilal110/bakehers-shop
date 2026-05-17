import { create } from "zustand";
import type { CakeConfig } from "./cart";

// We extend the CakeConfig to include the specific state for the builder UI
type BuilderState = CakeConfig & {
  step: number;
  setSponge: (s: CakeConfig["sponge"]) => void;
  setSize: (n: number) => void;
  setFilling: (f: CakeConfig["filling"]) => void;
  setFillingFruit: (f: string) => void;
  setTiers: (n: CakeConfig["tiers"]) => void;
  setOuterBase: (b: CakeConfig["outerBase"]) => void;
  toggleTopping: (t: string) => void;
  setStep: (n: number) => void;
  reset: () => void;
  price: () => number;
};

const initial: CakeConfig & { step: number } = {
  step: 0,
  sponge: "vanilla",
  size: 1, // Default 1 pound
  filling: "white",
  fillingFruit: "pineapple",
  tiers: 1,
  outerBase: "buttercream",
  toppings: [],
};

export const useBuilder = create<BuilderState>((set, get) => ({
  ...initial,
  
  setSponge: (sponge) => set({ sponge }),
  
  setSize: (size) => set({ size }),
  
  setFilling: (filling) => set({ filling }),
  
  setFillingFruit: (fillingFruit) => set({ fillingFruit }),
  
  setTiers: (tiers) => set({ tiers }),
  
  setOuterBase: (outerBase) => set({ outerBase }),
  
  toggleTopping: (t) =>
    set((s) => ({
      toppings: s.toppings.includes(t) 
        ? s.toppings.filter((x) => x !== t) 
        : [...s.toppings, t],
    })),
    
  setStep: (step) => set({ step }),
  
  reset: () => set(initial),
  
  price: () => {
    const s = get();
    
    // Base rate for 1lb of high-quality sponge & cream
    const pricePerLb = 2500; 
    
    // Each extra tier requires more structure and labor
    // Adding Rs. 1,000 per extra tier
    const tierCost = (s.tiers - 1) * 1000; 
    
    // Premium toppings (KitKat, Dairy Milk, Fresh Strawberries)
    // Adding Rs. 200 per topping type selected
    const toppingCost = s.toppings.length * 200; 
    
    // Optional: Add a small surcharge for premium fillings (e.g., Rs. 300)
    const fillingSurcharge = s.filling === "dark" ? 300 : 0;
    
    return (s.size * pricePerLb) + tierCost + toppingCost + fillingSurcharge;
  },
}));