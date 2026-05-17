import { useMemo, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/store/cart";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import donutStrawberry from "@/assets/donut-strawberry.jpg";

// This category list matches your database enum
const FILTERS = ["all", "chocolate", "fruity", "classic", "fun"] as const;

export default function Donuts() {
  const cart = useCart();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch real donuts from Supabase
  useEffect(() => {
    const fetchDonuts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", "donut")
        .eq("active", true);

      if (error) {
        toast.error("Could not load donuts");
      } else {
        setDbProducts(data || []);
      }
      setLoading(false);
    };
    fetchDonuts();
  }, []);

  // 2. Filter the real database products instead of the hardcoded list
  const list = useMemo(() => {
    return dbProducts
      .filter((d) => (filter === "all" ? true : d.tag === filter))
      .filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  }, [q, filter, dbProducts]);

  return (
    <div className="container py-12 md:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 animate-fade-in">
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">Donut Bar</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-2">Round, glazed & glorious.</h1>
        <p className="text-muted-foreground mt-3">Pick a flavor, share with friends — or don't. We won't tell.</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="Search donuts..." 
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
        <div className="text-center py-20 text-muted-foreground">Loading treats...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {list.map((d, i) => (
            <div
              key={d.id}
              className="group rounded-3xl bg-card shadow-card overflow-hidden transition-smooth hover:-translate-y-1 hover:shadow-cake animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="aspect-square overflow-hidden bg-secondary">
                <img 
                  src={d.image_url || donutStrawberry} 
                  alt={d.name} 
                  loading="lazy" 
                  className="w-full h-full object-cover transition-smooth group-hover:scale-110" 
                />
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold leading-tight">{d.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{d.description}</p>
                  </div>
                  <div className="font-display text-xl font-bold text-primary">
                    Rs. {Number(d.price).toLocaleString()}
                  </div>
                </div>
                <Button
                  variant="hero"
                  size="sm"
                  className="w-full mt-4"
                  onClick={() => {
                    cart.add({ 
                      id: d.id, 
                      type: "donut", 
                      name: d.name, 
                      price: Number(d.price), 
                      image: d.image_url || donutStrawberry 
                    });
                    toast.success(`${d.name} added!`);
                  }}
                >
                  <Plus className="w-4 h-4" /> Add to cart
                </Button>
              </div>
            </div>
          ))}
          {list.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              No donuts match your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}