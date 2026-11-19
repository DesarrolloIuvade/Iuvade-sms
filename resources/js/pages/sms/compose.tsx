import { Head, Link, useForm } from '@inertiajs/react';
import { Send, Smartphone, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { inputStyle, Layout, Panel } from './ui';
import type { Contact } from './ui';

export default function Compose({ contacts, defaultPhone }: { contacts: Contact[]; defaultPhone: string }) {
    const { data, setData, post, errors, processing } = useForm({ phone: defaultPhone || '', text: '' });
    const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!processing) post('/sms'); };
    const gatewayError = (errors as Record<string, string | undefined>)['smsgate'];
    return <><Head title="Enviar SMS — IUVADE" />
        <Layout title="Nuevo mensaje" subtitle="Escribe un SMS." active="/sms/nuevo" action={<Link className="text-xs font-semibold text-blue-400 hover:text-blue-300" href="/sms/historial">Ver historial</Link>}>
            <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_.8fr]">
                <Panel title="Redactar SMS" description="Número internacional y texto del mensaje"><form className="space-y-6 p-5 sm:p-6" onSubmit={submit}>
                    <div><label className="mb-2 block text-xs font-bold" htmlFor="phone">Número de destino</label><input className={inputStyle} id="phone" type="tel" name="phone" autoComplete="tel" list="saved-numbers" placeholder="+51987654321" value={data.phone} onChange={e => setData('phone', e.target.value)} required maxLength={35} /><datalist id="saved-numbers">{contacts.map(c => <option key={c.id} value={c.phone}>{c.name}</option>)}</datalist></div>
                    <div><div className="mb-2 flex justify-between gap-3"><label className="text-xs font-bold" htmlFor="sms-text">Contenido del mensaje</label><span className="text-xs text-slate-500">{[...data.text].length}/1000</span></div><textarea className={`${inputStyle} min-h-48 resize-y`} id="sms-text" name="text" value={data.text} onChange={e => setData('text', e.target.value)} maxLength={1000} required placeholder="Escribe un mensaje..." />{errors.text && <p className="mt-1 text-xs text-rose-300">{errors.text}</p>}</div>
                    {gatewayError && <p role="alert" className="rounded-lg border border-rose-700/50 bg-rose-900/30 p-3 text-xs text-rose-200">{gatewayError}</p>}
                    <button type="submit" disabled={processing || !data.text.trim() || !data.phone.trim()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"><Send className="h-4 w-4" />{processing ? 'Procesando solicitud...' : 'Enviar mensaje'}</button>
                </form></Panel>
                <Panel title="Vista previa" description="Representación aproximada del SMS"><div className="grid min-h-96 place-items-center bg-gradient-to-br from-[#1a2840] to-[#101827] px-5 py-7"><div className="flex h-88 w-56 flex-col rounded-[30px] border-[7px] border-[#080c14] bg-[#f1f5fb] p-3 shadow-2xl shadow-black/50"><div className="text-center text-[9px] font-bold text-slate-800">9:41</div><div className="mt-4 flex items-center gap-2 border-b border-slate-200 pb-3 text-slate-800"><span className="rounded-full bg-blue-100 p-2 text-blue-600"><Smartphone className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-[10px] font-bold">{data.phone.trim() || 'Destinatario'}</p><p className="text-[8px] text-slate-400">Mensaje de texto</p></div></div><div className="flex-1 overflow-y-auto py-5"><div className="ml-auto w-fit max-w-42 whitespace-pre-wrap break-words rounded-xl rounded-br-sm bg-blue-200 p-3 text-[10px] leading-relaxed text-slate-800">{data.text || 'Tu mensaje aparecerá aquí...'}</div></div><div className="mb-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-[9px] text-slate-400">Mensaje de texto</div></div></div></Panel>
            </div>
        </Layout>
    </>;
}
