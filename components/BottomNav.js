"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChart, IconHome, IconList, IconPin, IconPlus } from "./icons";

const BOTTOM_NAV = [
  { href: "/", label: "Home", Icon: IconHome, exact: true },
  { href: "/report", label: "Report", Icon: IconPlus },
  { href: "/map", label: "Map", Icon: IconPin },
  { href: "/reports", label: "Reports", Icon: IconList },
  { href: "/dashboard", label: "Dashboard", Icon: IconChart },
];

// Mobile app-style bottom navigation (visible on small screens only).
export default function BottomNav() {
  const pathname = usePathname();
  const isActive = (n) => (n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(`${n.href}/`));
  return (
    <nav className="bottomNav" aria-label="Mobile">
      {BOTTOM_NAV.map((n) => (
        <Link key={n.href} href={n.href} className={`bottomNavItem${isActive(n) ? " active" : ""}`}
          aria-current={isActive(n) ? "page" : undefined}>
          <n.Icon size={22} />
          <span>{n.label}</span>
        </Link>
      ))}
    </nav>
  );
}
