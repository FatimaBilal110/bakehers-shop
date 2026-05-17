import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import donutPink from "@/assets/donut-strawberry.jpg";
import breadSour from "@/assets/bread-sourdough.jpg";
import heroCakeImg from "@/assets/hero-cake.png"; // Make sure to save the image with this name in assets
import { ArrowRight, Sparkles, Heart, Truck, Wheat } from "lucide-react";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .limit(3);
      if (data) setFeaturedProducts(data);
    };
    fetchProducts();
  }, []);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative gradient-hero overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-primary/30 blur-3xl animate-float" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-accent/20 blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        </div>
        <div className="container relative grid md:grid-cols-2 gap-10 items-center py-16 md:py-28">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-background/70 backdrop-blur text-xs font-semibold text-foreground/80 shadow-soft border border-border/40">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Freshly baked, daily in Sahiwal
            </span>
            <h1 className="mt-5 font-display font-bold text-5xl md:text-7xl leading-[1.05] text-balance">
              Sweetness <em className="text-primary not-italic">designed</em> just for you.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-md italic">
              Where taste meets your budget — design your dream cake layer by layer, or grab a glazed delight to-go.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="xl" className="rounded-2xl shadow-lg shadow-primary/20">
                <Link to="/builder">Build your cake <ArrowRight className="w-4 h-4 ml-1" /></Link>
              </Button>
              <Button asChild variant="outline" size="xl" className="rounded-2xl border-2">
                <Link to="/donuts">Shop donuts</Link>
              </Button>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Heart className="w-4 h-4 text-primary" /> 10k+ happy bites</div>
              <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-primary" /> Same-day delivery</div>
            </div>
          </div>
          
          {/* IMAGE REPLACEMENT */}
          <div className="relative animate-scale-in flex items-center justify-center">
            <img 
              src={heroCakeImg} 
              alt="Beautiful custom 3-tier celebration cake" 
              className="rounded-[2.5rem] shadow-2xl shadow-primary/20 object-cover w-full max-w-[500px] aspect-[4/5]" 
            />
          </div>
        </div>
      </section>

      {/* FEATURED SECTION */}
      <section className="container py-20">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-primary font-semibold text-sm uppercase tracking-widest">Sweet picks</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold mt-2 text-primary">Featured today</h2>
          </div>
          <Link to="/donuts" className="text-sm font-semibold text-foreground/80 hover:text-primary transition-smooth border-b border-primary/20">
            See all products →
          </Link>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.length > 0 ? (
            featuredProducts.map((c, i) => (
              <div
                key={c.id}
                className="group rounded-3xl bg-card shadow-card overflow-hidden transition-smooth hover:-translate-y-1 hover:shadow-cake animate-fade-in border border-border/40"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="overflow-hidden aspect-square">
                  <img 
                    src={c.image_url || donutPink} 
                    alt={c.name} 
                    className="w-full h-full object-cover transition-smooth group-hover:scale-105" 
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl font-bold leading-tight">{c.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{c.description}</p>
                  <p className="text-primary font-display text-xl font-bold mt-4">Rs. {Number(c.price).toLocaleString()}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground py-20">No products featured today.</p>
          )}
        </div>
      </section>

      {/* BREAD SECTION */}
      <section className="container pb-20">
        <div className="rounded-[2.5rem] bg-card shadow-card overflow-hidden grid md:grid-cols-2 items-center border border-border/50">
          <div className="relative aspect-square md:aspect-auto md:h-full overflow-hidden">
            <img src={breadSour} alt="Artisan sourdough" loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="p-10 md:p-16">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-bold uppercase tracking-tighter text-accent">
              <Wheat className="w-3.5 h-3.5" /> New: Bread Counter
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold mt-4 text-primary leading-tight">Fresh from the hearth.</h2>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed">
              Sourdough, brioche, cinnamon swirls — slow-fermented, hand-shaped, baked to a golden crackle.
            </p>
            <Button asChild variant="hero" size="xl" className="mt-8 rounded-2xl">
              <Link to="/bread">Shop bread <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="container pb-24">
        <div className="rounded-[2.5rem] gradient-cocoa p-10 md:p-20 text-chocolate-foreground relative overflow-hidden shadow-2xl">
          <div className="absolute -right-20 -bottom-20 w-72 h-72 rounded-full bg-primary/40 blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight">Your cake. Your rules.</h2>
            <p className="mt-4 text-chocolate-foreground/80 text-lg leading-relaxed">
              Pick the sponge, stack the layers, drown it in toppings — watch it come to life in 3D right on your screen.
            </p>
            <Button asChild variant="hero" size="xl" className="mt-8 rounded-2xl px-10">
              <Link to="/builder">Start building <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}