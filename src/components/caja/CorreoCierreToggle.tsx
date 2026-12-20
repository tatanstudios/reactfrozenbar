import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { actualizarCorreoCierre, getCorreoCierre } from "../../services/configuracion";
import { mensajeError } from "../../utils/formato";

// Interruptor de Caja y turno: enciende o apaga el envío del cierre por correo (permiso caja.correo_cierre)
export default function CorreoCierreToggle() {
    const { hasPermission } = useAuth();
    const permitido = hasPermission("caja.correo_cierre");
    const [activo, setActivo] = useState<boolean | null>(null);
    const [correos, setCorreos] = useState(0);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        if (!permitido) return;
        getCorreoCierre().then((r) => { setActivo(r.activo); setCorreos(r.correos.length); }).catch(() => setActivo(null));
    }, [permitido]);

    if (!permitido || activo === null) return null;

    const cambiar = async () => {
        setGuardando(true);
        try {
            const r = await actualizarCorreoCierre({ activo: !activo });
            setActivo(r.activo);
            setCorreos(r.correos.length);
            toast.success(r.message);
        } catch (e) {
            toast.error(mensajeError(e, "No se pudo cambiar"));
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
            <div>
                <p className="font-medium text-gray-800">Enviar el cierre por correo</p>
                <p className="text-sm text-gray-500">
                    {correos ? `Al cerrar el turno se envía a ${correos} correo${correos === 1 ? "" : "s"}. ` : "No hay correos configurados. "}
                    <Link to="/admin/configuracion/correo-cierre" className="text-blue-600 hover:underline">Configurar</Link>
                </p>
            </div>
            <button type="button" role="switch" aria-checked={activo} aria-label="Enviar el cierre por correo" disabled={guardando} onClick={cambiar}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition disabled:opacity-60 ${activo ? "bg-green-600" : "bg-gray-300"}`}>
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${activo ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
        </div>
    );
}
