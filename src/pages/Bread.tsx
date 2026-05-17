import { useMemo, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/store/cart";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import breadPlaceholder from "@/assets/bread-sourdough.jpg";

// Categories matching your bread tags
const FILTERS = ["all", "rustic", "soft", "sweet"] as const;

export default function Bread() {
  const cart = useCart();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch real bread from Supabase
  useEffect(() => {
    const fetchBread = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", "bread")
        .eq("active", true);

      if (error) {
        toast.error("Could not load bread inventory");
      } else {
        setDbProducts(data || []);
      }
      setLoading(false);
    };
    fetchBread();
  }, []);

  // 2. Filter the real database products
  const list = useMemo(() => {
    return dbProducts
      .filter((b) => (filter === "all" ? true : b.tag === filter))
      .filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  }, [q, filter, dbProducts]);

  return (
    <div className="container py-12 md:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 animate-fade-in">
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">Bread Counter</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-2">Warm. Crusty. Cozy.</h1>
        <p className="text-muted-foreground mt-3">Baked at sunrise, ready by breakfast — old-world recipes, modern care.</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="Search bread..." 
            className="pl-10 rounded-full h-11 bg-card" 
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-semibold capitalize transition-smooth ${
                filter === f ? "bg-primary text-primary-foreground shadow-soft" : "bg-card text-foreground/70 hover:bg-secondary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Warming up the oven...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {list.map((b, i) => (
            <div
              key={b.id}
              className="group rounded-3xl bg-card shadow-card overflow-hidden transition-smooth hover:-translate-y-1 hover:shadow-cake animate-fade-in border border-border/40"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="aspect-square overflow-hidden bg-secondary">
                <img 
                  src={b.image_url || breadPlaceholder} 
                  alt={b.name} 
                  className="w-full h-full object-cover transition-smooth group-hover:scale-110" 
                />
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-bold leading-tight truncate">{b.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{b.description}</p>
                  </div>
                  {/* Changed to Rs. and used toLocaleString */}
                  <div className="font-display text-xl font-bold text-primary whitespace-nowrap">
                    Rs. {Number(b.price).toLocaleString()}
                  </div>
                </div>
                <Button
                  variant="hero"
                  size="sm"
                  className="w-full mt-4 rounded-xl shadow-lg shadow-primary/10"
                  onClick={() => {
                    cart.add({ 
                      id: b.id, 
                      type: "bread", 
                      name: b.name, 
                      price: Number(b.price), 
                      image: b.image_url || breadPlaceholder 
                    });
                    toast.success(`${b.name} added!`);
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Add to cart
                </Button>
              </div>
            </div>
          ))}
          {list.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              No breads match your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}