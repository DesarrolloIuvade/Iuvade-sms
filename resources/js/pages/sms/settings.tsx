import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, ExternalLink, LockKeyhole, RadioTower, Save, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FlashAlert, inputStyle, Layout, Panel } from './ui';
import type { Flash } from './ui';

type Props = {
    configured: boolean;
    hasPassword: boolean;
    username: string;
    deviceId: string;
    server: string;
    flash?: Flash;
};

export default function SmsSettings({ configured, hasPassword, username, deviceId, server, flash }: Props) {
    const [showGatewayPassword, setShowGatewayPassword] = useState(false);
    const [showAccountPassword, setShowAccountPassword] = useState(false);

    const { data, setData, put, processing, errors, reset, recentlySuccessful } = useForm({
        username: username ?? '',
        password: '',
        device_id: deviceId ?? '',
        current_password: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (processing) return;

        put('/configuracion-sms', {
            preserveScroll: true,
            onSuccess: () => {
                reset('password', 'current_password');
                setShowGatewayPassword(false);
                setShowAccountPassword(false);
            },
        });
    };

    return (
        <>
            <Head title="Configuración SMSGate — IUVADE SMS" />
            <Layout title="Configuración SMSGate" subtitle="" active="/configuracion-sms">
                <FlashAlert flash={flash} />
                <div className="grid items-start gap-5 lg:grid-cols-2">
                    <Panel title="Credenciales SMSGate" description="">
                        <form onSubmit={submit} className="space-y-5 p-6">
                            <div className={`flex items-center gap-3 rounded-xl p-4 text-sm font-semibold ${configured ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-200'}`}>
                                <RadioTower className="h-5 w-5" aria-hidden="true" />
                                {configured ? 'Credenciales configuradas' : 'Faltan credenciales'}
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-slate-200" htmlFor="gateway-user">Usuario SMSGate</label>
                                <input
                                    id="gateway-user"
                                    type="text"
                                    autoComplete="off"
                                    spellCheck={false}
                                    className={inputStyle}
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    maxLength={150}
                                    required
                                />
                                {errors.username && <p role="alert" className="mt-1 text-xs text-rose-300">{errors.username}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-slate-200" htmlFor="gateway-pass">Contraseña SMSGate</label>
                                <div className="relative">
                                    <input
                                        id="gateway-pass"
                                        type={showGatewayPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        spellCheck={false}
                                        className={`${inputStyle} pr-12`}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Escriba una contraseña"
                                        maxLength={300}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowGatewayPassword((value) => !value)}
                                        aria-label={showGatewayPassword ? 'Ocultar contraseña SMSGate' : 'Mostrar contraseña SMSGate'}
                                        aria-pressed={showGatewayPassword}
                                        className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white"
                                    >
                                        {showGatewayPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs leading-5 text-slate-400">
                                    {hasPassword ? 'Ya existe una contraseña. Escribe una nueva solo si quieres reemplazarla.' : 'Todavía no existe una contraseña guardada.'}
                                </p>
                                {errors.password && <p role="alert" className="mt-1 text-xs text-rose-300">{errors.password}</p>}
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-slate-200" htmlFor="gateway-device">ID de dispositivo (opcional)</label>
                                <input
                                    id="gateway-device"
                                    type="text"
                                    spellCheck={false}
                                    className={inputStyle}
                                    value={data.device_id}
                                    onChange={(e) => setData('device_id', e.target.value)}
                                    placeholder="Escribe el ID de un dispositivo"
                                    maxLength={150}
                                />
                                {errors.device_id && <p role="alert" className="mt-1 text-xs text-rose-300">{errors.device_id}</p>}
                            </div>

                            <div className="rounded-xl border border-slate-700 bg-[#0c1525] p-4">
                                <label className="mb-2 block text-xs font-bold text-slate-200" htmlFor="account-password">Confirma tu contraseña de IUVADE SMS</label>
                                <div className="relative">
                                    <input
                                        id="account-password"
                                        type={showAccountPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        className={`${inputStyle} pr-12`}
                                        value={data.current_password}
                                        onChange={(e) => setData('current_password', e.target.value)}
                                        placeholder="Escribe tu contraseña"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowAccountPassword((value) => !value)}
                                        aria-label={showAccountPassword ? 'Ocultar contraseña de la cuenta' : 'Mostrar contraseña de la cuenta'}
                                        aria-pressed={showAccountPassword}
                                        className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white"
                                    >
                                        {showAccountPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                </div>
                                {errors.current_password && <p role="alert" className="mt-1 text-xs text-rose-300">{errors.current_password}</p>}
                            </div>

                            <button type="submit" disabled={processing || !data.username.trim() || !data.current_password} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-50">
                                <Save className="h-4 w-4" aria-hidden="true" />
                                {processing ? 'Guardando...' : 'Guardar credenciales'}
                            </button>
                            {recentlySuccessful && <p role="status" className="text-xs font-semibold text-emerald-300">Configuración guardada.</p>}
                        </form>
                    </Panel>

                    <Panel title="Conexión y seguridad" description="">
                        <div className="space-y-5 p-6">
                            <div className="flex gap-3 rounded-xl border border-blue-800/30 bg-blue-500/10 p-4">
                                <ShieldCheck className="h-5 w-5 shrink-0 text-blue-300" aria-hidden="true" />
                                <p className="text-xs leading-6 text-slate-300">Credenciales Configuradas</p>
                            </div>
                            <dl className="space-y-4">
                                <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-3">
                                    <dt className="text-xs text-slate-400">Servidor API</dt>
                                    <dd className="max-w-full break-all text-xs font-bold text-slate-100">{server}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-3">
                                    <dt className="text-xs text-slate-400">Contraseña guardada</dt>
                                    <dd className="text-xs font-bold text-slate-100">{hasPassword ? '••••••••' : 'No configurada'}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-3">
                                    <dt className="text-xs text-slate-400">Dispositivo</dt>
                                    <dd className="text-xs font-bold text-slate-100">{deviceId || 'Selección automática'}</dd>
                                </div>
                            </dl>
                            <p className="text-xs leading-6 text-slate-400"></p>
                            <a href="https://docs.sms-gate.app/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300">Documentación SMSGate <ExternalLink className="h-4 w-4" /></a>
                            <div>
                                <Link href="/settings/profile" className="inline-flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300"><LockKeyhole className="h-4 w-4" />Configuración de mi cuenta</Link>
                            </div>
                        </div>
                    </Panel>
                </div>
            </Layout>
        </>
    );
}
