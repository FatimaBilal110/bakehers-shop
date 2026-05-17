import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, Cake, LogOut, User, Shield } from "lucide-react";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

const links = [
  { to: "/", label: "Home" },
  { to: "/builder", label: "Build a Cake" },
  { to: "/donuts", label: "Donuts" },
  { to: "/bread", label: "Bread" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar({ onCartOpen }: { onCartOpen: () => void }) {
  const count = useCart((s) => s.count());
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const { user, role, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-smooth ${
        scrolled ? "glass shadow-soft" : "bg-transparent"
      }`}
    >
      <nav className="container flex items-center justify-between h-16 md:h-20 gap-3">
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <span className="grid place-items-center w-10 h-10 rounded-full gradient-pink shadow-soft transition-smooth group-hover:scale-110">
            <Cake className="w-5 h-5 text-primary-foreground" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-xl md:text-2xl font-bold">BakeHers</div>
            <div className="text-[10px] md:text-xs text-muted-foreground -mt-1 italic">Where taste meets your purse</div>
          </div>
        </Link>

        <ul className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-full text-sm font-medium transition-smooth ${
                    isActive ? "bg-primary/15 text-foreground" : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                  }`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="rounded-full h-11 w-11 p-0 hover:bg-secondary" aria-label="Account">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role === "admin" && (
                  <DropdownMenuItem onClick={() => nav("/admin")}>
                    <Shield className="w-4 h-4 mr-2" /> Admin dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => signOut()}>
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              onClick={() => nav("/auth")}
              className="rounded-full h-11 px-4 hover:bg-secondary text-sm font-semibold"
            >
              Sign in
            </Button>
          )}

          <Button
            variant="ghost"
            onClick={onCartOpen}
            className="relative rounded-full h-11 w-11 p-0 hover:bg-secondary"
            aria-label="Open cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 grid place-items-center rounded-full bg-primary text-primary-foreground text-[11px] font-bold shadow-soft animate-scale-in">
                {count}
              </span>
            )}
          </Button>
        </div>
      </nav>

      {/* Mobile/tablet nav strip */}
      <div className="lg:hidden border-t border-border/50 bg-background/60">
        <ul className="container flex items-center gap-1 overflow-x-auto py-2">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-smooth ${
                    isActive ? "bg-primary/15 text-foreground" : "text-foreground/70"
                  }`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="sr-only">{loc.pathname}</div>
    </header>
  );
}
