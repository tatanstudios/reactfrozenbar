import { useState } from "react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { actualizarImprimirCierre } from "../../services/configuracion";
import { mensajeError } from "../../utils/formato";

// Interruptor de Caja y turno: si al cerrar el turno se imprime el ticket de cierre (permiso caja.cerrar).
// El botón «Imprimir cierre» sigue disponible aunque esté apagado.
export default function ImprimirCierreToggle({ activo, onCambio }: { activo: boolean; onCambio: () => void }) {
    const { hasPermission } = useAuth();
    const [guardando, setGuardando] = useState(false);

    if (!hasPermission("caja.cerrar")) return null;

    const cambiar = async () => {
        setGuardando(true);
        try {
            const r = await actualizarImprimirCierre(!activo);
            toast.success(r.message);
            onCambio();
        } catch (e) {
            toast.error(mensajeError(e, "No se pudo cambiar"));
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="mb-3 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
            <div>
                <p className="font-medium text-gray-800">Imprimir el cierre</p>
                <p className="text-sm text-gray-500">
                    {activo ? "Al cerrar el turno se imprime el ticket de cierre." : "Al cerrar el turno no se imprime el ticket (queda el botón «Imprimir cierre»)."}
                </p>
            </div>
            <button type="button" role="switch" aria-checked={activo} aria-label="Imprimir el cierre" disabled={guardando} onClick={cambiar}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition disabled:opacity-60 ${activo ? "bg-green-600" : "bg-gray-300"}`}>
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${activo ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
        </div>
    );
}
