import React, { useEffect, useState } from "react";
import {
  Bell, Boxes, BriefcaseMedical, ChartNoAxesCombined,
  ClipboardList, CreditCard, LayoutDashboard, LogOut, Menu, ShoppingCart
} from "lucide-react";
import bloomLifeLogo from "../assets/bloomlife-logo.png";
import { useRouter } from "../router";

export const NAV_ITEMS = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Medicine Inventory", "/medicine-inventory", BriefcaseMedical],
  ["Prescriptions", "/prescriptions", ClipboardList],
  ["Sales & Billing", "/sales-billing", CreditCard],
  ["Purchases", "/purchases", ShoppingCart],
  ["Stock Management", "/stock-management", Boxes],
  ["Reports", "/reports", ChartNoAxesCombined]
];

export function BloomLogo() {
  return (
    <div className="brand-stack">
      <img src={bloomLifeLogo} alt="BloomLife Hospital" className="brand-logo-img" />
      <span className="brand-subtext">Pharmacy Dashboard</span>
    </div>
  );
}

export default function HeaderNav({ lowStockCount, onNotify, onOpenSettings }) {
  const { pathname, navigate } = useRouter();
  const [mobileNav, setMobileNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (route) =>
    pathname === route || pathname.startsWith(`${route}/`);

  const handleGo = (route) => {
    setMobileNav(false);
    navigate(route);
  };

  return (
    <>
      <header className={`topbar ${scrolled ? "topbar-hidden" : ""}`}>
        <button
          className="mobile-menu icon-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileNav((v) => !v)}
        >
          <Menu size={19} />
        </button>

        <div
          className="brand"
          title="BloomLife Hospital — Pharmacy Dashboard"
          onClick={() => handleGo("/dashboard")}
          role="button"
          tabIndex={0}
        >
          <BloomLogo />
        </div>

        <nav className={`topnav ${mobileNav ? "open" : ""}`} aria-label="Primary navigation">
          {NAV_ITEMS.map(([name, route, Icon]) => (
            <button
              key={route}
              type="button"
              className={isActive(route) ? "active" : ""}
              onClick={() => handleGo(route)}
            >
              <Icon size={15} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <button
            type="button"
            className="user-avatar-btn"
            title="Dr. Smith · Pharmacy Admin"
            onClick={onOpenSettings}
          >
            DS
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Notifications"
            onClick={() => onNotify(`${lowStockCount} low-stock medicines need attention`)}
          >
            <Bell size={18} />
            {lowStockCount > 0 && <i />}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Session / Settings"
            onClick={onOpenSettings}
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <nav
        className={`floating-nav ${scrolled ? "visible" : "hidden"}`}
        aria-label="Floating bottom navigation"
      >
        {NAV_ITEMS.map(([name, route, Icon]) => (
          <button
            key={route}
            type="button"
            className={isActive(route) ? "active" : ""}
            onClick={() => handleGo(route)}
          >
            <Icon size={15} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
