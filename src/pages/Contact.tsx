import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useState } from "react";

const schema = z.object({
  name: z.string().trim().min(1, "Name required").max(80),
  email: z.string().trim().email("Invalid email").max(160),
  message: z.string().trim().min(1, "Message required").max(800),
});

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = schema.safeParse(form);
    if (!res.success) {
      toast.error(res.error.issues[0].message);
      return;
    }
    toast.success("Message sent! We'll bake back soon. 💌");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="container py-16 md:py-24">
      <div className="text-center max-w-xl mx-auto mb-12 animate-fade-in">
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">Get in touch</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold mt-2">Say hello.</h1>
        <p className="text-muted-foreground mt-3">Custom orders, weddings, or just to share a sweet thought.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <form onSubmit={submit} className="bg-card rounded-3xl shadow-card p-6 md:p-8 space-y-4">
          <Input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-12 rounded-2xl bg-background" />
          <Input placeholder="Your email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-12 rounded-2xl bg-background" />
          <Textarea placeholder="Your message..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="min-h-32 rounded-2xl bg-background" />
          <Button type="submit" variant="hero" size="lg" className="w-full">Send message</Button>
        </form>
        <div className="space-y-4">
          {[
            { icon: Mail, label: "Email", value: "hello@bakehers.com" },
            { icon: Phone, label: "Phone", value: "+1 (555) 010-2025" },
            { icon: MapPin, label: "Bakery", value: "12 Sweet Lane, Sugar City" },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-4 bg-card rounded-2xl p-5 shadow-card">
              <span className="w-12 h-12 rounded-full gradient-pink grid place-items-center text-primary-foreground">
                <c.icon className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{c.label}</div>
                <div className="font-semibold">{c.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
