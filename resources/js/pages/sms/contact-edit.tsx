import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { inputStyle, Layout, Panel } from './ui';
import type { Contact } from './ui';

export default function EditContact({ contact }: { contact: Contact }) {
    const { data, setData, put, processing, errors } = useForm({ name: contact.name, phone: contact.phone, notes: contact.notes ?? '' });
    const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); put(`/contactos/${contact.id}`); };
    return <><Head title="Editar contacto — IUVADE" />
        <Layout title="Editar contacto" subtitle="Actualiza la información de tu destinatario." active="/contactos" action={<Link href="/contactos" className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400"><ArrowLeft className="h-4 w-4" />Volver</Link>}>
            <div className="max-w-2xl"><Panel title={contact.name} description={contact.phone}><form className="space-y-5 p-6" onSubmit={submit}><div><label className="mb-2 block text-xs font-semibold" htmlFor="edit-name">Nombre</label><input id="edit-name" className={inputStyle} value={data.name} onChange={e => setData('name', e.target.value)} required maxLength={100} />{errors.name && <p className="text-xs text-rose-300">{errors.name}</p>}</div><div><label className="mb-2 block text-xs font-semibold" htmlFor="edit-phone">Celular</label><input id="edit-phone" type="tel" className={inputStyle} value={data.phone} onChange={e => setData('phone', e.target.value)} required />{errors.phone && <p className="text-xs text-rose-300">{errors.phone}</p>}</div><div><label className="mb-2 block text-xs font-semibold" htmlFor="edit-note">Nota</label><textarea id="edit-note" className={inputStyle} maxLength={250} value={data.notes} onChange={e => setData('notes', e.target.value)} />{errors.notes && <p className="text-xs text-rose-300">{errors.notes}</p>}</div><button type="submit" disabled={processing} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"><Save className="h-4 w-4" />Guardar cambios</button></form></Panel></div>
        </Layout>
    </>;
}
