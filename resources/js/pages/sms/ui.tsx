import { Link } from '@inertiajs/react';
import { ArrowUpRight, ContactRound, History, LayoutDashboard, Send, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';

export type SmsStatus = 'pending' | 'accepted' | 'processed' | 'sent' | 'delivered' | 'failed' | 'error' | 'cancelled' | 'cancelling';
export type SmsMessage = {
    id: number;
    recipient: string;
    body: string;
    status: SmsStatus;
    remote_id?: string | null;
    error_message?: string | null;
    created_at: string;
};
export type Contact = { id: number; name: string; phone: string; notes: string | null };
export type Pagination<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
export type Flash = { success?: string | null; error?: string | null };

const menu = [
    { href: '/panel', label: 'Panel', icon: LayoutDashboard },
    { href: '/sms/nuevo', label: 'Enviar SMS', icon: Send },
    { href: '/sms/historial', label: 'Historial', icon: History },
    { href: '/contactos', label: 'Contactos', icon: ContactRound },
    { href: '/configuracion-sms', label: 'SMSGate', icon: Settings2 },
];
export const moneyFormat = (value: number) => new Intl.NumberFormat('es-PE').format(value);
export const formatDate = (raw: string) => {
    try { return new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(raw)); }
    catch { return raw; }
};

export function Layout({ title, subtitle, active, action, children }: {
    title: string;
    subtitle: string;
    active: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return <div className="min-h-full w-full rounded-2xl bg-[#0b1120] px-4 py-6 text-slate-100 sm:px-7 sm:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <p className="mb-2 text-[10px] font-bold tracking-[.22em] text-blue-400">IUVADE / MENSAJERÍA</p>
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}<span className="text-blue-400">.</span></h1>
                    <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
                </div>
                {action}
            </div>
            <nav aria-label="Navegación IUVADE SMS" className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#131c2e] p-2">
                {menu.map((item) => {
                    const Icon = item.icon;
                    return <Link key={item.href} href={item.href} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${active === item.href ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />{item.label}
                    </Link>;
                })}
            </nav>
            {children}
        </div>
    </div>;
}

export function Panel({ title, description, children, action }: {
    title?: string; description?: string; children: ReactNode; action?: ReactNode;
}) {
    return <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#141e2e] shadow-xl shadow-black/10">
        {(title || description || action) && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4 sm:px-6">
            <div>{title && <h2 className="text-sm font-bold text-slate-100">{title}</h2>}{description && <p className="mt-1 text-xs text-slate-400">{description}</p>}</div>
            {action}
        </div>}
        {children}
    </section>;
}
export function FlashAlert({ flash }: { flash?: Flash }) {
    if (!flash?.success && !flash?.error) return null;
    return <div role="status" className={`rounded-xl border p-4 text-sm ${flash?.error ? 'border-rose-700/60 bg-rose-900/20 text-rose-200' : 'border-emerald-700/60 bg-emerald-900/20 text-emerald-200'}`}>{flash?.error || flash?.success}</div>;
}
const color: Record<SmsStatus, string> = {
    delivered: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
    sent: 'bg-blue-500/15 text-blue-300 ring-blue-500/30',
    accepted: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    pending: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    processed: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    cancelling: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    failed: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
    error: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
    cancelled: 'bg-slate-500/20 text-slate-300 ring-slate-500/30',
};
const label: Record<SmsStatus, string> = {
    delivered: 'Entregado', sent: 'Enviado', pending: 'Pendiente', accepted: 'Aceptado',
    processed: 'Procesado', failed: 'Fallido', error: 'Error', cancelled: 'Cancelado', cancelling: 'Cancelando',
};
export function State({ status }: { status: SmsStatus }) {
    return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${color[status] ?? color.pending}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" />{label[status] ?? 'Sin verificar'}
    </span>;
}
export function Empty({ title, description }: { title: string; description: string }) {
    return <div className="px-5 py-14 text-center"><p className="text-sm font-semibold text-slate-200">{title}</p><p className="mt-2 text-xs text-slate-400">{description}</p></div>;
}
export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
    return <Link href={href} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-blue-900/30 transition hover:bg-blue-500">{children}<ArrowUpRight className="h-4 w-4" /></Link>;
}
export const inputStyle = 'w-full rounded-xl border border-slate-700 bg-[#0c1525] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20';
export const secondaryStyle = 'rounded-xl border border-slate-700 bg-[#1c2b43] px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-40';
