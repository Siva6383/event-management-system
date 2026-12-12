import { Drama, Frame, Laugh, LucideIcon, Mic2, PartyPopper, Presentation, Trophy } from "lucide-react";
import { Category } from "../types";

/** Each category gets its own poster colourway — no stock photos needed. */
export const categoryTheme: Record<Category, { icon: LucideIcon; gradient: string }> = {
  Concert: { icon: Mic2, gradient: "linear-gradient(145deg,#2a1156 0%,#7a2a8f 55%,#e2476c 100%)" },
  Theatre: { icon: Drama, gradient: "linear-gradient(145deg,#2b0a14 0%,#7c1d3a 60%,#c2455f 100%)" },
  Festival: { icon: PartyPopper, gradient: "linear-gradient(145deg,#3a1204 0%,#b8431b 55%,#f0a04b 100%)" },
  Conference: { icon: Presentation, gradient: "linear-gradient(145deg,#06202b 0%,#16566b 60%,#6fb7b0 100%)" },
  Sports: { icon: Trophy, gradient: "linear-gradient(145deg,#06240f 0%,#1f6b3a 60%,#9ccc65 100%)" },
  Comedy: { icon: Laugh, gradient: "linear-gradient(145deg,#3b2a05 0%,#a67c1c 55%,#f1d27a 100%)" },
  Exhibition: { icon: Frame, gradient: "linear-gradient(145deg,#1b1a1f 0%,#4a4650 55%,#bdb5a6 100%)" },
};
