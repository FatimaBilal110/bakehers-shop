import { useCart } from "@/store/cart";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

// Mock data or props - ensure your price values in the DB/State are in PKR numbers (e.g., 250 instead of 0.99)
const products = [
  { id: 'd1', name: 'Chocolate Glazed', price: 250, image: '/donuts/chocolate.png', category: 'donut' },
  { id: 'd2', name: 'Strawberry Sprinkle', price: 280, image: '/donuts/strawberry.png', category: 'donut' },
  // ... other items
];

export default function DonutCarousel() {
  const cart = useCart();

  const addToCart = (product: any) => {
    cart.add({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      type: product.category,
      qty: 1
    });
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="w-full py-8 overflow-x-auto no-scrollbar flex gap-6 px-4">
      {products.map((p) => (
        <div key={p.id} className="min-w-[280px] bg-card rounded-[2.5rem] p-6 border border-border/50 shadow-card group">
          <div className="aspect-square rounded-3xl bg-secondary/30 mb-4 overflow-hidden relative">
            <img 
              src={p.image} 
              alt={p.name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          </div>
          
          <div className="space-y-1 mb-4">
            <h3 className="font-display text-xl font-bold">{p.name}</h3>
            {/* Switched to Rs. and toLocaleString */}
            <p className="text-primary font-bold">Rs. {p.price.toLocaleString()}</p>
          </div>

          <Button 
            onClick={() => addToCart(p)} 
            className="w-full rounded-2xl gap-2 hover:shadow-lg transition-all"
            variant="secondary"
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </Button>
        </div>
      ))}
    </div>
  );
}