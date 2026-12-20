import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingModal from "../../../components/Loading/LoadingModal";
import PageHeader from "../../../components/common/PageHeader";
import { inputClass } from "../../../components/form/FormField";
import { actualizarCorreoCierre, getCorreoCierre, probarCorreoCierre, type SeccionesCierre } from "../../../services/configuracion";
import { mensajeError } from "../../../utils/formato";

// Mismo orden y grupos que el ticket impreso
const GRUPOS: { titulo: string; claves: string[] }[] = [
    { titulo: "Cuánto se vendió", claves: ["total_vendido", "movimientos", "por_metodo", "ventas_por_usuario"] },
    { titulo: "Detalle del turno", claves: ["gastos", "entradas", "productos"] },
    { titulo: "Cuadre de la caja", claves: ["efectivo", "conteo", "observaciones"] },
    { titulo: "Final del ticket", claves: ["por_comprar", "firmas"] },
];

const esCorreo = (c: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);

function Interruptor({ activo, onClick, disabled, etiqueta }: { activo: boolean; onClick: () => void; disabled?: boolean; etiqueta: string }) {
    return (
        <button type="button" role="switch" aria-checked={activo} aria-label={etiqueta} disabled={disabled} onClick={onClick}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-60 ${activo ? "bg-blue-600" : "bg-gray-300"}`}>
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${activo ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
    );
}

// Cierre por correo: a quién se manda el ticket de cierre al cerrar el turno y qué lleva.
// Lo ven el administrador y el mesero (permiso caja.correo_cierre)
export default function CorreoCierreConfig() {
    const [activo, setActivo] = useState(false);
    const [correos, setCorreos] = useState<string[]>([]);
    const [nuevo, setNuevo] = useState("");
    const [secciones, setSecciones] = useState<SeccionesCierre>({});
    const [nombres, setNombres] = useState<Record<string, string>>({});
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [probando, setProbando] = useState(false);

    useEffect(() => {
        getCorreoCierre()
            .then((r) => { setActivo(r.activo); setCorreos(r.correos); setSecciones(r.data); setNombres(r.secciones); })
            .catch((e) => toast.error(mensajeError(e, "No se pudo cargar la configuración")))
            .finally(() => setCargando(false));
    }, []);

    const guardar = async (payload: Parameters<typeof actualizarCorreoCierre>[0], aviso?: string) => {
        setGuardando(true);
        try {
            const r = await actualizarCorreoCierre(payload);
            setActivo(r.activo);
            setCorreos(r.correos);
            setSecciones(r.data);
            toast.success(aviso ?? r.message);
            return true;
        } catch (e) {
            toast.error(mensajeError(e, "No se pudo guardar"));
            return false;
        } finally {
            setGuardando(false);
        }
    };

    const agregar = async () => {
        const c = nuevo.trim().toLowerCase();
        if (!esCorreo(c)) return toast.error("Escribe un correo válido");
        if (correos.includes(c)) return toast.error("Ese correo ya está en la lista");
        if (await guardar({ correos: [...correos, c] }, "Correo agregado")) setNuevo("");
    };

    const quitar = (c: string) => guardar({ correos: correos.filter((x) => x !== c) }, "Correo quitado");

    const probar = async () => {
        setProbando(true);
        try {
            const r = await probarCorreoCierre();
            toast.success(r.message);
        } catch (e) {
            toast.error(mensajeError(e, "No se pudo enviar la prueba"));
        } finally {
            setProbando(false);
        }
    };

    return (
        <>
            <LoadingModal isOpen={cargando} text="Cargando..." />
            <div className="p-6">
                <PageHeader title="Cierre por correo" subtitle="Al cerrar cada turno se envía el ticket de cierre a estos correos." />

                <div className={`mb-6 flex items-center justify-between gap-4 rounded-xl border p-4 ${activo ? "border-green-200 bg-green-50" : "border-gray-200 bg-white"}`}>
                    <div>
                        <p className="font-semibold text-gray-800">{activo ? "Envío encendido" : "Envío apagado"}</p>
                        <p className="text-sm text-gray-600">También se enciende o apaga desde Caja y turno.</p>
                    </div>
                    <Interruptor activo={activo} disabled={guardando || cargando} etiqueta="Enviar el cierre por correo"
                        onClick={() => guardar({ activo: !activo })} />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-800">Correos</h2>
                        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); agregar(); }}>
                            <input type="email" value={nuevo} onChange={(e) => setNuevo(e.target.value)} placeholder="correo@ejemplo.com" className={inputClass} />
                            <button type="submit" disabled={guardando || !nuevo.trim()}
                                className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">Agregar</button>
                        </form>
                        {correos.length === 0 && <p className="text-sm text-gray-500">Todavía no hay correos.</p>}
                        <ul className="divide-y divide-gray-100">
                            {correos.map((c) => (
                                <li key={c} className="flex items-center justify-between gap-2 py-2 text-sm">
                                    <span className="break-all text-gray-800">{c}</span>
                                    <button type="button" onClick={() => quitar(c)} disabled={guardando}
                                        className="shrink-0 text-red-600 hover:underline disabled:opacity-50">Quitar</button>
                                </li>
                            ))}
                        </ul>
                        <button type="button" onClick={probar} disabled={probando || correos.length === 0}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                            {probando ? "Enviando..." : "Enviar prueba (último cierre)"}
                        </button>
                    </div>

                    <div className="space-y-4 lg:col-span-2">
                        <p className="text-sm text-gray-600">Qué lleva el correo. Es independiente del ticket impreso: puedes mandar más o menos que lo que sale en papel.</p>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {GRUPOS.map((g) => (
                                <div key={g.titulo} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                                    <h3 className="mb-3 font-semibold text-gray-800">{g.titulo}</h3>
                                    <div className="space-y-2">
                                        {g.claves.filter((c) => c in secciones).map((c) => (
                                            <div key={c} className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2.5">
                                                <span className="text-sm text-gray-800">{nombres[c] ?? c}</span>
                                                <Interruptor activo={!!secciones[c]} disabled={guardando} etiqueta={nombres[c] ?? c}
                                                    onClick={() => guardar({ secciones: { [c]: !secciones[c] } }, !secciones[c] ? "Irá en el correo" : "Ya no irá en el correo")} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
