import { Head, Link } from '@inertiajs/react';
import { AlertCircle, Clock3, MessageSquareText, Plus, Send, ShieldCheck } from 'lucide-react';
import { ActionLink, Empty, formatDate, Layout, moneyFormat, Panel, State } from './ui';
import type { SmsMessage } from './ui';

type Stats = { total: number; sent: number; delivered: number; pending: number; failed: number };
export default function SmsPanel({ counts, recent, configured }: { counts: Stats; recent: SmsMessage[]; configured: boolean }) {
    const cards = [
        { name: 'Total de SMS', val: counts.total, icon: MessageSquareText, cls: 'bg-blue-500/10 text-blue-400' },
        { name: 'Entregados', val: counts.delivered, icon: ShieldCheck, cls: 'bg-emerald-500/10 text-emerald-400' },
        { name: 'En proceso', val: counts.pending, icon: Clock3, cls: 'bg-amber-500/10 text-amber-400' },
        { name: 'Con errores', val: counts.failed, icon: AlertCircle, cls: 'bg-rose-500/10 text-rose-400' },
    ];
    return <><Head title="IUVADE SMS — Panel" />
        <Layout title="Panel de control" subtitle="Actividad reciente y estado general de tu mensajería." active="/panel" action={<ActionLink href="/sms/nuevo"><Plus className="h-4 w-4" />Nuevo mensaje</ActionLink>}>
            <div className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-gradient-to-r from-[#244bba] via-[#316de0] to-[#567ff1] p-6 shadow-2xl shadow-blue-950/30 sm:p-8">
                <div className="relative z-10 max-w-xl"><p className="text-[10px] font-bold tracking-widest text-blue-100">TU CENTRO DE MENSAJES</p><h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Todos tus mensajes.<br /><span className="text-blue-100">Un solo lugar.</span></h2><p className="mt-3 max-w-md text-xs leading-6 text-blue-50">Gestiona envíos, contactos y confirmaciones de entrega desde un único panel.</p><Link className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-blue-800" href="/sms/nuevo">Comenzar a enviar<Send className="h-4 w-4" /></Link></div>
                <MessageSquareText className="absolute -bottom-12 right-3 h-56 w-56 rotate-[-15deg] text-white/10 sm:right-12" strokeWidth={1} />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map((item) => <div key={item.name} className="rounded-2xl border border-slate-800 bg-[#141e2e] p-5"><div className="flex items-start justify-between gap-2"><span className="text-xs font-semibold text-slate-400">{item.name}</span><span className={`rounded-xl p-2.5 ${item.cls}`}><item.icon className="h-4 w-4" /></span></div><p className="mt-2 text-3xl font-extrabold tracking-tight">{moneyFormat(item.val)}</p></div>)}</div>
            <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
                <Panel title="Actividad reciente" description="Tus últimos siete mensajes" action={<Link href="/sms/historial" className="text-xs font-semibold text-blue-400">Ver historial</Link>}>
                    {recent.length === 0 ? <Empty title="Todavía no hay SMS" description="Envía un mensaje para comenzar." /> : <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="bg-[#1b283c] text-slate-400"><tr><th className="px-5 py-3">Número</th><th className="px-4 py-3">Mensaje</th><th className="px-4 py-3">Estado</th></tr></thead><tbody>{recent.map((sms) => <tr key={sms.id} className="border-t border-slate-800"><td className="whitespace-nowrap px-5 py-4 font-medium">{sms.recipient}<p className="mt-1 text-[10px] text-slate-500">{formatDate(sms.created_at)}</p></td><td className="max-w-48 truncate px-4 py-4 text-slate-400" title={sms.body}>{sms.body}</td><td className="px-4 py-4"><State status={sms.status} /></td></tr>)}</tbody></table></div>}
                </Panel>
                <Panel title="Tu conexión SMSGate" description="Configuración del servicio de mensajería"><div className="space-y-4 p-6"><div className={`flex items-center gap-3 rounded-xl p-4 text-sm font-bold ${configured ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-200'}`}><span className={`h-2.5 w-2.5 rounded-full ${configured ? 'bg-emerald-400' : 'bg-amber-400'}`} />{configured ? 'Credenciales configuradas' : 'Faltan credenciales'}</div><Link href="/configuracion-sms" className="text-xs font-bold text-blue-400">Ver configuración</Link></div></Panel>
            </div>
        </Layout>
    </>;
}
