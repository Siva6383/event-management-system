import { LogOut, Menu, Ticket, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const link = ({ isActive }: { isActive: boolean }) => `text-sm tracking-wide transition hover:text-gold ${isActive ? "text-gold" : "text-paper/75"}`;
  const close = () => setOpen(false);

  const items = (
    <>
      <NavLink to="/events" className={link} onClick={close}>Events</NavLink>
      {user && <NavLink to="/my-bookings" className={link} onClick={close}>My bookings</NavLink>}
      {user?.role === "admin" && <NavLink to="/admin" className={link} onClick={close}>Admin</NavLink>}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-paper/10 bg-ink/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold text-ink"><Ticket size={17} /></span>Curtain Call
        </Link>
        <div className="hidden items-center gap-8 md:flex">{items}</div>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-[10rem] truncate text-sm text-paper/60">{user.name}</span>
              <button className="btn btn-ghost !px-4 !py-2" onClick={() => { logout(); navigate("/"); }}><LogOut size={15} />Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-paper/75 hover:text-gold">Log in</Link>
              <Link to="/register" className="btn btn-gold !px-5 !py-2">Join</Link>
            </>
          )}
        </div>
        <button className="md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="flex flex-col gap-5 border-t border-paper/10 px-4 py-6 md:hidden">
          {items}
          {user ? (
            <button className="btn btn-ghost" onClick={() => { logout(); close(); navigate("/"); }}>Log out</button>
          ) : (
            <div className="flex gap-3"><Link to="/login" onClick={close} className="btn btn-ghost flex-1">Log in</Link><Link to="/register" onClick={close} className="btn btn-gold flex-1">Join</Link></div>
          )}
        </div>
      )}
    </header>
  );
}
