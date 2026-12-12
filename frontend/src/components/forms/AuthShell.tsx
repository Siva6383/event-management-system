import { ReactNode } from "react";

/** Split layout for login/register: editorial ticket on the left, form on the right. */
export default function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid items-center gap-12 py-12 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <div className="stub w-[22rem] rotate-[-5deg] p-8 shadow-2xl" style={{ ["--cut" as string]: "62%" }}>
          <p className="text-xs uppercase tracking-[0.25em] text-ink/50">Admit one</p>
          <p className="mt-4 font-display text-5xl leading-[1.05]">Your seat is waiting.</p>
          <div className="perforation mt-24 pt-4"><div className="barcode" aria-hidden /><p className="mt-2 text-[10px] tracking-[0.3em] text-ink/50">CC-0001 · GENERAL ADMISSION</p></div>
        </div>
      </div>
      <div className="panel mx-auto w-full max-w-md !p-8">
        <h1 className="font-display text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-paper/60">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-6 text-center text-sm text-paper/60">{footer}</p>
      </div>
    </div>
  );
}
