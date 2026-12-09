import { Link } from "react-router-dom";

export function PageHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">
          {Icon && <Icon size={14} />}
          {eyebrow}
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export function Pill({ children, color = "blue" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ring-1 ring-inset ${colors[color]}`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, link }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-blue-600">
          {eyebrow}
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-950">{title}</h2>
      </div>
      {link}
    </div>
  );
}

export function Metric({ value, unit, label }) {
  return (
    <div>
      <p className="font-mono text-xl font-bold">
        {value}
        <span className="text-xs text-blue-300">{unit}</span>
      </p>
      <p className="mt-1 text-[9px] tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

export function ServiceCard({ icon: Icon, number, title, description, tags, to }) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white">
          <Icon size={20} />
        </span>
        <span className="font-mono text-[10px] text-slate-400">{number}</span>
      </div>
      <h3 className="mt-5 font-display text-lg font-bold text-slate-950">{title}</h3>
      <p className="mt-2 min-h-12 text-xs leading-5 text-slate-500">{description}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <Pill key={tag} color="slate">
            {tag}
          </Pill>
        ))}
      </div>
    </Link>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-slate-400">{label}</span>
      {/* value inherits its parent colour: --text on light surfaces, white inside ink panels */}
      <span className="text-right font-medium text-current">{value}</span>
    </div>
  );
}

export function StatCard({ label, value, detail }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-mono text-[9px] font-bold tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 font-display text-xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
    </div>
  );
}

export function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-xs font-semibold text-slate-800">{value}</p>
    </div>
  );
}
