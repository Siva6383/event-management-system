const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (n: number) => (n === 0 ? "Free" : inr.format(n));
export const formatMoney = (n: number) => inr.format(n);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
export const formatDay = (iso: string) => new Date(iso).getDate().toString().padStart(2, "0");
export const formatMonth = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { month: "short" });
/** value for <input type="datetime-local"> in local time */
export const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
export const isPast = (iso: string) => new Date(iso).getTime() <= Date.now();
export const soldPercent = (total: number, available: number) => (total ? Math.round(((total - available) / total) * 100) : 0);
