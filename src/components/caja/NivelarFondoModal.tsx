import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { NivelacionInterface, nivelarFondo, verNivelacion } from "../../services/caja";
import { nuevoUuid } from "../../utils/cajaDispositivo";
import { dinero, mensajeError } from "../../utils/formato";

interface Props {
    turnoId: number | null; // null = cerrada
    onClose: () => void;
    onNivelado: () => void; // recargar la caja: el movimiento ya cambió el efectivo
}

// Nivelar el fondo: deja la caja con el fondo de Datos del negocio ($90 por defecto).
// Si sobra, dice cuánto sacar (egreso); si falta, cuánto meter (ingreso). Solo se cierra con la X o Cancelar.
export default function NivelarFondoModal({ turnoId, onClose, onNivelado }: Props) {
    const [datos, setDatos] = useState<NivelacionInterface | null>(null);
    const [hecho, setHecho] = useState<{ sacar: number; meter: number } | null>(null); // lo que se movió
    const [cargando, setCargando] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const uuid = useRef(nuevoUuid());

    useEffect(() => {
        if (!turnoId) return;
        setDatos(null);
        setHecho(null);
        uuid.current = nuevoUuid();
        setCargando(true);
        verNivelacion(turnoId)
            .then(setDatos)
            .catch((e) => toast.error(mensajeError(e, "No se pudo calcular la nivelación")))
            .finally(() => setCargando(false));
    }, [turnoId]);

    if (!turnoId) return null;

    const nivelar = async () => {
        setGuardando(true);
        try {
            const r = await nivelarFondo(turnoId, uuid.current);
            setHecho({ sacar: r.sacar, meter: r.meter ?? 0 });
            onNivelado();
        } catch (e) {
            toast.error(mensajeError(e, "No se pudo nivelar el fondo"));
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
            <div className="relative w-full max-w-sm space-y-4 rounded-xl bg-white p-6 text-center shadow-xl">
                <button type="button" onClick={onClose} aria-label="Cerrar"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-xl text-gray-500 hover:bg-gray-100">×</button>
                <h2 className="text-lg font-semibold">Nivelar fondo</h2>

                {cargando || !datos ? (
                    <div className="flex justify-center py-6"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" /></div>
                ) : hecho !== null ? (
                    <>
                        {hecho.sacar > 0 ? (
                            <>
                                <p className="text-sm text-gray-600">Saca de la caja</p>
                                <p className="text-4xl font-bold text-red-600">{dinero(hecho.sacar)}</p>
                                <p className="text-sm text-gray-600">La caja queda con {dinero(datos.fondo)} de fondo. Quedó registrado como egreso.</p>
                            </>
                        ) : hecho.meter > 0 ? (
                            <>
                                <p className="text-sm text-gray-600">Mete a la caja</p>
                                <p className="text-4xl font-bold text-green-600">{dinero(hecho.meter)}</p>
                                <p className="text-sm text-gray-600">La caja queda con {dinero(datos.fondo)} de fondo. Quedó registrado como ingreso.</p>
                            </>
                        ) : (
                            <p className="text-sm text-gray-600">La caja ya tenía el fondo exacto.</p>
                        )}
                    </>
                ) : (
                    <>
                        <p className="text-sm text-gray-600">Se nivelará el fondo de la caja a <strong>{dinero(datos.fondo)}</strong>.</p>
                        <div className="rounded-lg bg-gray-50 p-3 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Efectivo en caja</span><span>{dinero(datos.efectivo)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Fondo</span><span>{dinero(datos.fondo)}</span></div>
                        </div>
                        {datos.sacar > 0 ? (
                            <>
                                <p className="text-sm text-gray-600">Sacarás de la caja</p>
                                <p className="text-4xl font-bold text-red-600">{dinero(datos.sacar)}</p>
                            </>
                        ) : datos.meter > 0 ? (
                            <>
                                <p className="text-sm text-gray-600">Faltan para el fondo. Meterás a la caja</p>
                                <p className="text-4xl font-bold text-green-600">{dinero(datos.meter)}</p>
                            </>
                        ) : (
                            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">La caja ya tiene el fondo exacto: no hay nada que mover.</p>
                        )}
                        <div className="flex gap-2">
                            <button type="button" onClick={onClose} disabled={guardando}
                                className="flex-1 rounded-lg bg-gray-100 py-3 text-sm hover:bg-gray-200 disabled:opacity-50">Cancelar</button>
                            {(datos.sacar > 0 || datos.meter > 0) && (
                                <button type="button" onClick={nivelar} disabled={guardando}
                                    className="flex-1 rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
                                    {guardando ? "Nivelando..." : "Nivelar"}
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
