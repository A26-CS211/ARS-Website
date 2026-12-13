import { Link } from "react-router-dom";

export function PageHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="mb-8 border-b border-slate-200 pb-6">
      <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
        {Icon && <Icon size={14} className="text-blue-600" />}
        {eyebrow}
      </div>
      <h1 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight text-slate-950 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-prose text-sm leading-7 text-slate-600">{description}</p>
    </div>
  );
}

export function Pill({ children, color = "blue" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
  };  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-medium ring-1 ring-inset ${colors[color]}`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, link }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div>
        <span className="font-mono text-xs text-slate-500">{eyebrow}</span>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950">
          {title}
        </h2>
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
        {unit && <span className="ml-0.5 text-xs text-slate-400">{unit}</span>}
      </p>
      <p className="mt-1 text-[10px] text-slate-400">{label}</p>
    </div>
  );
}

export function ServiceCard({ icon: Icon, title, description, specs, to, linkLabel }) {
  return (
    <Link
      to={to}
      className="group grid gap-4 border-t border-slate-200 px-4 py-6 transition-all duration-200 hover:bg-white hover:shadow-card sm:grid-cols-[14rem_1fr_auto] sm:items-baseline sm:gap-8 sm:px-6"
    >
      <h3 className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-950">
        <Icon size={17} className="shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
        {title}
      </h3>
      <p className="max-w-prose text-sm leading-6 text-slate-600">{description}</p>
      <div className="flex flex-col gap-1.5 sm:items-end">
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          {specs.map((spec) => (
            <Pill key={spec} color="slate">
              {spec}
            </Pill>
          ))}
        </div>
        <span className="mt-1 text-sm font-semibold text-blue-600 group-hover:underline">
          {linkLabel}
        </span>
      </div>
    </Link>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-slate-400">{label}</span>
      {/* value inherits its parent colour: --text on light surfaces, white inside ink panels */}
      <span className="text-right font-mono font-medium text-current">{value}</span>
    </div>
  );
}

export function StatCard({ label, value, detail }) {
  return (
    <div className="panel-depth rounded-[2px] border border-slate-200 bg-white p-4 shadow-card">
      <p className="font-mono text-[10px] text-slate-500">{label}</p>
      <p className="mt-2 font-display text-xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

export function Info({ label, value }) {
  return (
    <div className="rounded-[2px] border border-slate-100 bg-slate-50 p-3">
      <p className="font-mono text-[10px] text-slate-500">{label}</p>
      <p className="mt-1 text-xs font-semibold text-slate-800">{value}</p>
    </div>
  );
}
