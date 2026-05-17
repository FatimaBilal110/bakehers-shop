import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ShoppingBag, Users, DollarSign, Package, PlusCircle, Trash2, CakeSlice } from "lucide-react";

type Order = {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  status: "pending" | "preparing" | "delivered" | "cancelled";
  total_price: number;
  items: any[];
  notes: string | null;
  created_at: string;
  user_id: string | null;
};

const STATUS_OPTS: Order["status"][] = ["pending", "preparing", "delivered", "cancelled"];

export default function Admin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  
  const [newProduct, setNewProduct] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    category: 'cake' as const 
  });

  const loadData = async () => {
    setLoading(true);
    const { data: oData } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders((oData as Order[]) ?? []);
    const { data: uData } = await supabase.from('profiles').select('*');
    if (uData) setUsers(uData);
    const { data: pData } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (pData) setDbProducts(pData);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const updateStatus = async (id: string, status: Order["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Status updated");
    setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)));
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return toast.error(error.message);
    toast.success("Product removed");
    loadData();
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let finalImageUrl = '';
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
        finalImageUrl = publicUrl;
      }
      const { error: dbError } = await supabase.from('products').insert([{ ...newProduct, price: Math.round(parseFloat(newProduct.price)), image_url: finalImageUrl, active: true }]);
      if (dbError) throw dbError;
      toast.success("Product added!");
      setNewProduct({ name: '', description: '', price: '', category: 'cake' });
      setFile(null);
      loadData();
    } catch (error: any) { toast.error(error.message); } finally { setUploading(false); }
  };

  const totalRev = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="container py-12 md:py-16">
      <div className="mb-8">
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">Bakery Control</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold mt-2">Admin Dashboard</h1>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <Stat icon={<ShoppingBag />} label="Total orders" value={orders.length.toString()} />
        <Stat icon={<Package />} label="Pending" value={pendingCount.toString()} />
        <Stat icon={<DollarSign />} label="Revenue" value={`Rs. ${totalRev.toLocaleString()}`} />
        <Stat icon={<Users />} label="Customers" value={users.length.toString()} />
      </div>

      {/* Orders Table */}
      <div className="bg-card rounded-3xl shadow-card overflow-hidden mb-12 border border-border/50">
        <div className="p-6 border-b border-border flex items-center justify-between bg-secondary/10">
          <h2 className="font-display text-2xl font-bold">Recent Orders</h2>
          <Button variant="outline" size="sm" onClick={loadData}>Refresh</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-left">
              <tr>
                <th className="p-4">Order Details</th>
                <th className="p-4">Items & Customization</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-border/60 hover:bg-secondary/5 vertical-top">
                  <td className="p-4 align-top">
                    <div className="font-mono text-[10px] text-muted-foreground mb-1">#{o.id.slice(0, 8)}</div>
                    <div className="font-bold">{o.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{o.phone}</div>
                    <div className="text-[10px] bg-secondary w-fit px-2 py-0.5 rounded mt-2 uppercase font-bold tracking-tighter">
                      {new Date(o.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="space-y-4">
                      {o.items.map((item: any, idx: number) => (
                        <div key={idx} className="border-l-2 border-primary/20 pl-3 py-1">
                          <div className="flex items-center gap-2 font-semibold text-sm">
                            <span className="text-primary">{item.qty || item.quantity || 1}x</span> {item.name}
                          </div>
                          
                          {/* CUSTOM CAKE DETAILS */}
                          {item.config && (
                            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] bg-primary/5 p-2 rounded-xl border border-primary/10">
                              <div className="flex items-center gap-1"><CakeSlice className="w-3 h-3 text-primary"/> <strong>Sponge:</strong> {item.config.sponge}</div>
                              <div><strong>Tiers:</strong> {item.config.tiers} Layer(s)</div>
                              <div><strong>Filling:</strong> {item.config.filling}</div>
                              <div><strong>Fruit:</strong> {item.config.fillingFruit}</div>
                              <div className="col-span-2 mt-1 border-t border-primary/10 pt-1">
                                <strong>Toppings:</strong> <span className="text-primary">{item.config.toppings?.join(", ") || "No toppings"}</span>
                              </div>
                              <div className="col-span-2 capitalize"><strong>Finish:</strong> {item.config.outerBase?.replace('-', ' ')}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 align-top font-display text-lg font-bold">${Number(o.total_price).toLocaleString()}</td>
                  <td className="p-4 align-top">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value as Order["status"])}
                      className="rounded-full px-3 py-1.5 text-xs font-bold bg-secondary border-0 outline-none cursor-pointer hover:ring-2 ring-primary/20 transition-all uppercase"
                    >
                      {STATUS_OPTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form */}
      <div className="bg-card rounded-3xl shadow-card p-8 mb-12 border border-border/50">
        <div className="flex items-center gap-3 mb-6">
          <PlusCircle className="text-primary w-6 h-6" />
          <h2 className="font-display text-2xl font-bold">Add New Product</h2>
        </div>
        <form onSubmit={addProduct} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Name</label>
            <input className="p-3 rounded-xl bg-secondary border-0 outline-none" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Price (Rs.)</label>
            <input type="number" step="0.01" className="p-3 rounded-xl bg-secondary border-0 outline-none" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Category</label>
            <select className="p-3 rounded-xl bg-secondary border-0 outline-none" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value as any})}>
              <option value="cake">Cake</option>
              <option value="donut">Donut</option>
              <option value="bread">Bread</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold">Photo</label>
            <input type="file" accept="image/*" className="text-xs p-2 bg-secondary rounded-xl cursor-pointer" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="md:col-span-3 flex flex-col gap-1">
            <textarea placeholder="Description..." className="p-3 rounded-xl bg-secondary border-0 outline-none min-h-[50px]" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
          </div>
          <Button type="submit" disabled={uploading} className="rounded-xl h-[50px]">{uploading ? "Saving..." : "Save Product"}</Button>
        </form>
      </div>

      {/* Inventory Management */}
      <div className="bg-card rounded-3xl shadow-card overflow-hidden mb-12 border border-border/50">
        <div className="p-6 border-b border-border flex items-center gap-3 bg-secondary/10">
          <Package className="text-primary w-6 h-6" />
          <h2 className="font-display text-2xl font-bold">Manage Inventory</h2>
        </div>
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {dbProducts.map((p) => (
            <div key={p.id} className="group relative aspect-square rounded-2xl bg-secondary/30 overflow-hidden border border-border/50">
              <img src={p.image_url || "/placeholder.svg"} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                <p className="text-[10px] text-white font-bold mb-1 uppercase">{p.category}</p>
                <p className="text-xs text-white font-bold leading-tight mb-2">{p.name}</p>
                <button onClick={() => deleteProduct(p.id)} className="bg-destructive text-white p-2 rounded-full hover:scale-110 transition-transform"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Registered Customers */}
      <div className="bg-card rounded-3xl shadow-card overflow-hidden border border-border/50">
        <div className="p-6 border-b border-border flex items-center gap-3 bg-secondary/10">
          <Users className="text-primary w-6 h-6" />
          <h2 className="font-display text-2xl font-bold">Registered Customers</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {users.map((u) => (
            <div key={u.id} className="p-4 rounded-2xl bg-secondary/30 border border-border/50">
              <div className="font-bold text-sm">{u.name || 'Anonymous'}</div>
              <div className="text-xs text-muted-foreground">{u.email}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-card rounded-3xl shadow-card p-5 flex items-center gap-4 border border-border/50">
      <div className="w-12 h-12 rounded-2xl bg-primary/10 grid place-items-center text-primary">{icon}</div>
      <div>
        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{label}</div>
        <div className="font-display text-xl font-bold text-primary">{value}</div>
      </div>
    </div>
  );
}