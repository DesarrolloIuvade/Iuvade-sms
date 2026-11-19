import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Search, Send, Trash2, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Empty, FlashAlert, inputStyle, Layout, Panel, secondaryStyle } from './ui';
import type { Contact, Flash, Pagination } from './ui';

export default function Contacts({ contacts, search, flash }: {
    contacts: Pagination<Contact>; search: string; flash?: Flash;
}) {
    const [q, setQ] = useState(search);
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', phone: '', notes: '' });
    const submitSearch = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); router.get('/contactos', { q }, { preserveState: true, replace: true }); };
    const store = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); post('/contactos', { onSuccess: () => reset() }); };
    const remove = (id: number, name: string) => {
        if (window.confirm(`¿Eliminar el contacto ${name}?`)) {
            router.delete(`/contactos/${id}`, { preserveScroll: true });
        }
    };
    return <><Head title="Contactos — IUVADE SMS" />
        <Layout title="Mis contactos" subtitle="Administra los destinatarios habituales de tus mensajes." active="/contactos">
            <FlashAlert flash={flash} />
            <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
                <Panel title={`Directorio (${contacts.total})`} description="Cada usuario ve únicamente sus propios contactos.">
                    <form className="flex gap-2 p-5" onSubmit={submitSearch}><div className="relative grow"><Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar contacto" className={`${inputStyle} pl-10`} /></div><button type="submit" className={secondaryStyle}>Buscar</button></form>
                    {contacts.data.length === 0 ? <Empty title="No hay contactos" description="Registra tu primer contacto." /> : <div>{contacts.data.map(contact => <div key={contact.id} className="flex items-center gap-3 border-t border-slate-800 px-5 py-4"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500/15 font-bold text-blue-300">{contact.name[0]?.toUpperCase()}</div><div className="min-w-0 grow"><p className="truncate text-sm font-semibold text-white">{contact.name}</p><p className="text-xs text-slate-400">{contact.phone}</p>{contact.notes && <p className="truncate text-[11px] text-slate-500">{contact.notes}</p>}</div><div className="flex shrink-0 gap-1"><Link href={`/sms/nuevo?phone=${encodeURIComponent(contact.phone)}`} className="rounded-lg p-2 text-blue-400 hover:bg-slate-800" aria-label={`Enviar a ${contact.name}`} title="Enviar SMS"><Send className="h-4 w-4" /></Link><Link href={`/contactos/${contact.id}/editar`} className="rounded-lg p-2 text-slate-300 hover:bg-slate-800" aria-label={`Editar ${contact.name}`}><Pencil className="h-4 w-4" /></Link><button type="button" onClick={() => remove(contact.id, contact.name)} className="rounded-lg p-2 text-rose-400 hover:bg-rose-950" aria-label={`Eliminar ${contact.name}`}><Trash2 className="h-4 w-4" /></button></div></div>)}</div>}
                    <div className="flex justify-between gap-3 border-t border-slate-800 p-5"><p className="text-xs text-slate-400">Página {contacts.current_page} de {contacts.last_page}</p><div className="flex gap-2">{contacts.prev_page_url && <Link className={secondaryStyle} href={contacts.prev_page_url} preserveScroll>Anterior</Link>}{contacts.next_page_url && <Link className={secondaryStyle} href={contacts.next_page_url} preserveScroll>Siguiente</Link>}</div></div>
                </Panel>
                <Panel title="Nuevo contacto" description="Agrega un destinatario a tu agenda"><form onSubmit={store} className="space-y-5 p-5"><div><label className="mb-2 block text-xs font-semibold" htmlFor="contact-name">Nombre</label><input id="contact-name" className={inputStyle} value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Nombre del contacto" maxLength={100} required />{errors.name && <p className="mt-1 text-xs text-rose-300">{errors.name}</p>}</div><div><label className="mb-2 block text-xs font-semibold" htmlFor="contact-phone">Celular</label><input id="contact-phone" className={inputStyle} type="tel" value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="+51987654321" required />{errors.phone && <p className="mt-1 text-xs text-rose-300">{errors.phone}</p>}</div><div><label className="mb-2 block text-xs font-semibold" htmlFor="contact-note">Nota (opcional)</label><textarea id="contact-note" className={`${inputStyle} min-h-24`} value={data.notes} onChange={e => setData('notes', e.target.value)} maxLength={250}/>{errors.notes && <p className="mt-1 text-xs text-rose-300">{errors.notes}</p>}</div><button disabled={processing} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50" type="submit"><UserPlus className="h-4 w-4" />{processing ? 'Guardando...' : 'Guardar contacto'}</button></form></Panel>
            </div>
        </Layout>
    </>;
}
