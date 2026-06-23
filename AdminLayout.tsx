import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Boxes,
  ShoppingCart,
  Users,
  Tags,
  BarChart3,
  Settings,
  Search,
  Upload,
  Image,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useCommerce } from "@/lib/commerce-state";
import { toast } from "sonner";

const nav = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/products", icon: Package, label: "Products" },
  { to: "/admin/categories", icon: FolderTree, label: "Categories" },
  { to: "/admin/inventory", icon: Boxes, label: "Inventory" },
  { to: "/admin/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/admin/customers", icon: Users, label: "Customers" },
  { to: "/admin/coupons", icon: Tags, label: "Coupons" },
  { to: "/admin/reports", icon: BarChart3, label: "Reports" },
  { to: "/admin/banners", icon: Image, label: "Banners" },
  { to: "/admin/bulk-upload", icon: Upload, label: "Bulk Upload" },
  { to: "/admin/settings", icon: Settings, label: "Settings" },
] as const;

type AdminPath = (typeof nav)[number]["to"];
type AdminSuggestion = {
  label: string;
  detail: string;
  to: AdminPath;
};

export function AdminLayout({ children }: { children?: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { activeProducts, orders, lowStockProducts, profile } = useCommerce();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const pendingOrders = orders.filter((order) => ["Pending", "Processing"].includes(order.status));
  const suggestions = useMemo(() => {
    const term = adminSearch.trim().toLowerCase();
    if (term.length < 2) return [];
    const navMatches = nav
      .filter((item) => item.label.toLowerCase().includes(term))
      .slice(0, 2)
      .map((item) => ({ label: item.label, detail: "Admin section", to: item.to }));
    const productMatches = activeProducts
      .filter((product) =>
        [product.name, product.sku, product.barcode, product.vendor]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 3)
      .map((product) => ({
        label: product.name,
        detail: `Product - ${product.sku}`,
        to: "/admin/products" as const,
      }));
    const orderMatches = orders
      .filter((order) =>
        [order.id, order.customer.email, order.customer.phone, order.trackingNumber]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 3)
      .map((order) => ({
        label: `#${order.id}`,
        detail: `Order - ${order.customer.firstName} ${order.customer.lastName}`,
        to: "/admin/orders" as const,
      }));
    const customerMatches = [
      ...orders.map((order) => ({
        label: `${order.customer.firstName} ${order.customer.lastName}`,
        detail: `Customer - ${order.customer.email}`,
        to: "/admin/customers" as const,
      })),
      {
        label: `${profile.firstName} ${profile.lastName}`,
        detail: `Customer - ${profile.email}`,
        to: "/admin/customers" as const,
      },
    ]
      .filter(
        (customer, index, list) =>
          list.findIndex((item) => item.detail === customer.detail) === index,
      )
      .filter((customer) => `${customer.label} ${customer.detail}`.toLowerCase().includes(term))
      .slice(0, 2);
    return [...navMatches, ...productMatches, ...orderMatches, ...customerMatches].slice(0, 8);
  }, [activeProducts, adminSearch, orders, profile]);

  function openSuggestion(suggestion: AdminSuggestion) {
    setAdminSearch("");
    navigate({ to: suggestion.to });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (suggestions[0]) {
      openSuggestion(suggestions[0]);
      return;
    }
    toast.info("No matching admin record found");
  }

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 bg-sidebar text-sidebar-foreground hidden lg:flex flex-col">
        <Link to="/admin" className="px-6 py-6 border-b border-sidebar-border">
          <p className="font-display text-xl font-bold text-white">AARTI</p>
          <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-gold">
            Admin Console
          </p>
        </Link>
        <nav className="flex-1 p-3 space-y-1 overflow-auto">
          {nav.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}
              >
                <n.icon className="size-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" /> Back to store
          </Link>
        </div>
      </aside>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <button
            type="button"
            aria-label="Close admin menu"
            className="absolute inset-0 bg-primary/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar text-sidebar-foreground shadow-xl">
            <div className="flex items-center justify-between border-b border-sidebar-border px-6 py-5">
              <Link to="/admin" onClick={() => setMobileOpen(false)}>
                <p className="font-display text-xl font-bold text-white">AARTI</p>
                <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-gold">
                  Admin Console
                </p>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-2 hover:bg-sidebar-accent"
                aria-label="Close admin menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-auto p-3">
              {nav.map((n) => {
                const active = pathname === n.to;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}
                  >
                    <n.icon className="size-4" /> {n.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card px-6 flex items-center gap-4 sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-full p-2 hover:bg-secondary lg:hidden"
            aria-label="Open admin menu"
          >
            <Menu className="size-5" />
          </button>
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={adminSearch}
              onChange={(event) => setAdminSearch(event.target.value)}
              placeholder="Search products, orders, customers..."
              className="w-full bg-secondary rounded-full pl-10 pr-4 py-2 text-sm outline-none"
            />
            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-xl border border-border bg-card shadow-elegant">
                {suggestions.map((suggestion) => (
                  <button
                    key={`${suggestion.to}-${suggestion.label}-${suggestion.detail}`}
                    type="button"
                    onClick={() => openSuggestion(suggestion)}
                    className="block w-full px-4 py-3 text-left text-sm hover:bg-secondary"
                  >
                    <span className="block font-semibold">{suggestion.label}</span>
                    <span className="text-xs text-muted-foreground">{suggestion.detail}</span>
                  </button>
                ))}
              </div>
            )}
          </form>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              aria-controls="admin-notifications"
              onClick={() => setNotificationsOpen((open) => !open)}
              className="relative p-2 hover:bg-secondary rounded-full"
            >
              <Bell className="size-5" />
              <span className="absolute top-1 right-1 size-2 rounded-full bg-gold" />
            </button>
            {notificationsOpen && (
              <div
                id="admin-notifications"
                className="absolute right-4 top-14 z-40 w-72 rounded-xl border border-border bg-card p-4 shadow-elegant"
              >
                <p className="font-display text-sm font-bold">Notifications</p>
                <div className="mt-3 space-y-3 text-sm">
                  <p className="rounded-lg bg-gold/10 p-3 text-gold">
                    {lowStockProducts.length} low stock alerts below threshold.
                  </p>
                  <p className="rounded-lg bg-secondary p-3 text-muted-foreground">
                    {pendingOrders.length
                      ? `${pendingOrders.length} orders need processing.`
                      : "No urgent order issues right now."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="mt-3 text-xs font-semibold text-gold hover:underline"
                >
                  Close
                </button>
              </div>
            )}
            <div className="flex items-center gap-3 pl-3 border-l border-border">
              <div className="size-9 rounded-full bg-primary text-primary-foreground grid place-items-center font-bold text-sm">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Aarti P.</p>
                <p className="text-xs text-muted-foreground">Administrator</p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}
