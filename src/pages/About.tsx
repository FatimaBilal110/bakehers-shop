import heroCake from "@/assets/hero-cake.jpg";

export default function About() {
  return (
    <div className="container py-16 md:py-24">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="animate-fade-in">
          <p className="text-primary font-semibold text-sm uppercase tracking-widest">Our Story</p>
          <h1 className="font-display text-4xl md:text-6xl font-bold mt-2">Baked with love, since day one.</h1>
          <p className="mt-6 text-muted-foreground text-lg">
            BakeHers started as a tiny kitchen with big dreams. Today we craft cakes that feel as personal as
            they taste — every layer chosen by you, every detail finished by hand.
          </p>
          <p className="mt-4 text-muted-foreground text-lg italic">"Where taste meets your purse."</p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { n: "10k+", l: "Cakes baked" },
              { n: "500+", l: "5★ reviews" },
              { n: "24h", l: "Fresh promise" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-card p-5 shadow-card text-center">
                <div className="font-display text-3xl font-bold text-primary">{s.n}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <img src={heroCake} alt="Strawberry layer cake" loading="lazy" width={1200} height={1200} className="rounded-[2rem] shadow-cake aspect-square object-cover animate-scale-in" />
      </div>
    </div>
  );
}
