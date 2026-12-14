import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingModal from "../../../components/Loading/LoadingModal";
import PageHeader from "../../../components/common/PageHeader";
import { actualizarOcultarAdmin, getOcultarAdmin } from "../../../services/configuracion";
import { mensajeError } from "../../../utils/formato";

// Lo que el administrador no quiere ver en la tablet: botones del menú de inicio y secciones de Ajustes.
// A los demás roles no les cambia nada: ven lo que sus permisos les dan
export default function OcultarTablet() {
    const [ocultas, setOcultas] = useState<string[]>([]);
    const [opciones, setOpciones] = useState<Record<string, Record<string, string>>>({});
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState<string | null>(null);

    useEffect(() => {
        getOcultarAdmin()
            .then((r) => { setOcultas(r.data); setOpciones(r.opciones); })
            .catch((e) => toast.error(mensajeError(e, "No se pudo cargar la configuración")))
            .finally(() => setCargando(false));
    }, []);

    // Cada interruptor se guarda al tocarlo. Encendido = se ve en la tablet
    const cambiar = async (clave: string, ver: boolean) => {
        const antes = ocultas;
        const nuevas = ver ? ocultas.filter((c) => c !== clave) : [...ocultas, clave];
        setOcultas(nuevas);
        setGuardando(clave);
        try {
            const r = await actualizarOcultarAdmin(nuevas);
            setOcultas(r.data);
            toast.success(ver ? "Se volverá a ver en la tablet" : "Ya no se verá en la tablet");
        } catch (e) {
            setOcultas(antes);
            toast.error(mensajeError(e, "No se pudo guardar"));
        } finally {
            setGuardando(null);
        }
    };

    return (
        <>
            <LoadingModal isOpen={cargando} text="Cargando..." />
            <div className="p-6">
                <PageHeader
                    title="Ocultar en la tablet"
                    subtitle="Elige qué opciones no quieres ver como administrador en la tablet."
                />

                <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    Solo le aplica al <b>administrador</b> y en todas las tablets: los meseros y demás roles siguen viendo lo que sus permisos les dan.
                    Lo apagado no se borra ni deja de funcionar: sigue en esta web y se vuelve a ver al encenderlo. El cambio se nota al volver al menú o entrar a Ajustes.
                    {!cargando && ocultas.length > 0 && <b> Ocultas: {ocultas.length}.</b>}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {Object.entries(opciones).map(([grupo, claves]) => (
                        <div key={grupo} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-gray-800">{grupo}</h2>
                            <div className="space-y-3">
                                {Object.entries(claves).map(([clave, nombre]) => {
                                    const ver = !ocultas.includes(clave);
                                    return (
                                        <label key={clave} className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-gray-200 p-4 transition hover:bg-gray-50">
                                            <span>
                                                <span className="block text-sm font-medium text-gray-800">{nombre}</span>
                                                <span className={`block text-xs ${ver ? "text-gray-500" : "text-amber-700"}`}>{ver ? "Se ve en la tablet" : "Oculto para el administrador"}</span>
                                            </span>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={ver}
                                                aria-label={nombre}
                                                disabled={guardando !== null}
                                                onClick={() => cambiar(clave, !ver)}
                                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-60 ${ver ? "bg-blue-600" : "bg-gray-300"}`}
                                            >
                                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${ver ? "translate-x-5" : "translate-x-0.5"}`} />
                                            </button>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
