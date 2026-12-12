import { NavLink, Outlet } from "react-router-dom";

const tabs = [["/admin", "Overview", true], ["/admin/events", "Events", false], ["/admin/bookings", "Bookings", false]] as const;

export default function AdminLayout() {
  return (
    <div className="py-12">
      <p className="label !text-gold">Admin</p>
      <h1 className="font-display text-5xl">Box office</h1>
      <nav className="mt-8 flex gap-2 overflow-x-auto border-b border-paper/10 pb-4" aria-label="Admin sections">
        {tabs.map(([to, label, end]) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `chip whitespace-nowrap ${isActive ? "!border-gold !bg-gold !text-ink" : ""}`}>{label}</NavLink>
        ))}
      </nav>
      <div className="mt-10"><Outlet /></div>
    </div>
  );
}
