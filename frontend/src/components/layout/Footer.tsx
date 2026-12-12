import { Link } from "react-router-dom";
import { CATEGORIES } from "../../types";

export default function Footer() {
  return (
    <footer className="mt-32 border-t border-paper/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl">Curtain Call</p>
          <p className="mt-3 max-w-xs text-sm text-paper/55">Tickets for the nights worth leaving the house for. The price you see is the price you pay.</p>
        </div>
        <div>
          <p className="label">Browse</p>
          <ul className="grid grid-cols-2 gap-2 text-sm text-paper/70">
            {CATEGORIES.map((c) => <li key={c}><Link className="hover:text-gold" to={`/events?category=${c}`}>{c}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="label">Good to know</p>
          <ul className="space-y-2 text-sm text-paper/70">
            <li>No booking fees or add-ons</li>
            <li>Cancel any time before the event starts</li>
            <li>Seats are released instantly on cancellation</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-paper/10 py-6 text-center text-xs text-paper/40">© {new Date().getFullYear()} Curtain Call. Built as a TDD assessment project.</p>
    </footer>
  );
}
