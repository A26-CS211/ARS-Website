import { useState } from "react";
import { ArrowRight, ClipboardCheck, ShieldCheck } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Info } from "../components/ui/index.jsx";
import { WHATSAPP_URL } from "../app/constants.js";

export default function Ticket() {
  const items = [
    "Pemasangan rackmount 4U & rel server",
    "Manajemen kabel dan optimasi airflow",
    "Instalasi Debian 12 headless",
    "Konfigurasi RAID-1 software via mdadm",
    "Uji bonding dual-gigabit (LACP)",
    "Thermal benchmark & dokumentasi",
  ];
  const [checked, setChecked] = useState([true, true, false, false, false, false]);
  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ONSITE DISPATCH · SCOPE OF WORK"
          title="Detail tiket teknisi"
          description="Jadwal kunjungan dan checklist ruang lingkup kerja onsite."
          icon={ClipboardCheck}
        />
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <p className="font-mono text-[10px] text-slate-400">TICKET ID</p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">TASK-IT-402</h2>
              </div>
              <Pill color="amber">MENUNGGU KUNJUNGAN</Pill>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Info label="Jadwal" value="28 Nov 2025 · 10:00 WIB" />
              <Info label="Lokasi" value="Gedung Cyber · Jakarta Selatan" />
              <Info label="Teknisi" value="Tim Onsite ARS" />
              <Info label="Durasi estimasi" value="3 jam" />
            </div>
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-slate-900">Scope of Work</h3>
                <span className="font-mono text-[10px] text-slate-400">
                  {checked.filter(Boolean).length}/{items.length} SELESAI
                </span>
              </div>
              <div className="mt-3 divide-y divide-slate-100">
                {items.map((item, i) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-3 py-3 text-xs text-slate-700"
                  >
                    <input
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      type="checkbox"
                      checked={checked[i]}
                      onChange={() =>
                        setChecked((curr) => curr.map((v, idx) => (idx === i ? !v : v)))
                      }
                    />
                    <span className={checked[i] ? "text-slate-400 line-through" : ""}>{item}</span>
                  </label>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-slate-400">
                Checklist ini adalah preview lokal. Status tidak tersimpan ke sistem dispatch.
              </p>
            </div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-slate-950 p-5 text-white">
              <p className="font-mono text-[10px] font-bold tracking-widest text-blue-300">
                KONFIRMASI JADWAL
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Hubungi dispatch ARS untuk konfirmasi jadwal teknisi dan akses lokasi.
              </p>
              <a
                href={`${WHATSAPP_URL}?text=Halo%20Tim%20ARS%2C%20mohon%20konfirmasi%20jadwal%20tiket%20TASK-IT-402`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
              >
                Chat Dispatch <ArrowRight size={14} />
              </a>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <ShieldCheck size={18} className="text-amber-700" />
              <p className="mt-3 text-xs font-bold text-amber-900">Perangkat milik klien</p>
              <p className="mt-1 text-[11px] leading-5 text-amber-800">
                Pastikan server, komponen, dan kredensial akses siap sebelum teknisi tiba. Jangan
                kirim kata sandi melalui chat.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
