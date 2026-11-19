import { Head, Link, router } from '@inertiajs/react';
import { Plus, RefreshCcw, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Empty, FlashAlert, formatDate, inputStyle, Layout, Panel, secondaryStyle, State } from './ui';
import type { Flash, Pagination, SmsMessage } from './ui';

const statuses = [
    { value: '', label: 'Todos los estados' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'accepted', label: 'Aceptado' },
    { value: 'processed', label: 'Procesado' },
    { value: 'sent', label: 'Enviado' },
    { value: 'delivered', label: 'Entregado' },
    { value: 'failed', label: 'Fallido' },
    { value: 'error', label: 'Error' },
    { value: 'cancelled', label: 'Cancelado' },
];
export default function History({ rows, filters, flash }: {
    rows: Pagination<SmsMessage>;
    filters: { q: string; status: string };
    flash?: Flash;
}) {
    const [q, setQ] = useState(filters.q);
    const [status, setStatus] = useState(filters.status);
    const [refreshing, setRefreshing] = useState<number | null>(null);
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get('/sms/historial', { q, status }, { preserveState: true, replace: true });
    };
    const update = (id: number) => {
        setRefreshing(id);
        router.post(`/sms/${id}/actualizar`, {}, {
            preserveScroll: true,
            onFinish: () => setRefreshing(null),
        });
    };
    return <><Head title="Historial de SMS — IUVADE" />
        <Layout title="Historial de SMS" subtitle="Consulta el resultado de los envíos." active="/sms/historial" action={<Link href="/sms/nuevo" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white hover:bg-blue-500"><Plus className="h-4 w-4" />Nuevo mensaje</Link>}>
            <FlashAlert flash={flash} />
            <Panel title={`Mensajes registrados (${rows.total})`} description="">
                <form onSubmit={submit} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5"><div className="relative grow"><Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" /><input className={`${inputStyle} pl-10`} type="search" placeholder="Buscar por número" value={q} onChange={e => setQ(e.target.value)} /></div><select className={`${inputStyle} sm:w-44`} value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select><button className={secondaryStyle} type="submit">Filtrar</button></form>
                {rows.data.length === 0 ? <Empty title="No encontramos mensajes" description="Prueba con otro filtro o envía un SMS." /> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-[#1b283c] text-slate-400"><tr><th className="px-5 py-3">#</th><th className="px-4 py-3">Destinatario</th><th className="px-4 py-3">Mensaje</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Acción</th></tr></thead><tbody>{rows.data.map(sms => <tr key={sms.id} className="border-t border-slate-800/80 align-top"><td className="px-5 py-4 text-slate-500">{String(sms.id).padStart(4, '0')}</td><td className="whitespace-nowrap px-4 py-4 font-medium">{sms.recipient}</td><td className="max-w-72 px-4 py-4"><span className="line-clamp-2 text-slate-300" title={sms.body}>{sms.body}</span>{sms.error_message && <p className="mt-1 text-[11px] text-rose-300">{sms.error_message}</p>}</td><td className="whitespace-nowrap px-4 py-4"><State status={sms.status} /></td><td className="whitespace-nowrap px-4 py-4 text-slate-400">{formatDate(sms.created_at)}</td><td className="px-4 py-4">{sms.remote_id ? <button type="button" disabled={refreshing !== null} onClick={() => update(sms.id)} className={`${secondaryStyle} inline-flex items-center gap-2`}><RefreshCcw className={`h-3.5 w-3.5 ${refreshing === sms.id ? 'animate-spin' : ''}`} />Actualizar</button> : <span className="text-[11px] text-slate-500">Sin ID remoto</span>}</td></tr>)}</tbody></table></div>}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-5"><p className="text-xs text-slate-400">Página {rows.current_page} de {rows.last_page} · {rows.total} mensajes</p><div className="flex gap-2">{rows.prev_page_url ? <Link href={rows.prev_page_url} className={secondaryStyle} preserveScroll>Anterior</Link> : <span className={`${secondaryStyle} opacity-40`}>Anterior</span>}{rows.next_page_url ? <Link href={rows.next_page_url} className={secondaryStyle} preserveScroll>Siguiente</Link> : <span className={`${secondaryStyle} opacity-40`}>Siguiente</span>}</div></div>
            </Panel>
        </Layout>
    </>;
}


/* <Link className="px-2 py-3 text-center text-xs text-slate-400 hover:text-white" href="/sms/historial">Limpiar</Link> */
