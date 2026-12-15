// «Caja asignada» de un usuario: si tiene una, solo abre turno, vende y mueve dinero en esa caja.
// Vacío = usa la caja del dispositivo. Al administrador no se le asigna (usa cualquiera).
export default function CampoCaja({ cajas, valor, esAdmin, onChange }: {
    cajas: { id: number; nombre: string }[];
    valor: number | null;
    esAdmin: boolean;
    onChange: (cajaId: number | null) => void;
}) {
    if (esAdmin) return null;

    return (
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Caja asignada</label>
            <select
                value={valor ?? ""}
                onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
                className="w-full h-[42px] rounded-lg border border-gray-300 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition"
            >
                <option value="">Sin caja asignada (usa la del dispositivo)</option>
                {cajas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <p className="mt-1 text-xs text-gray-500">
                {valor ? "Solo podrá abrir turno, vender y registrar dinero en esta caja." : "Puede usar la caja del dispositivo donde entre."}
            </p>
        </div>
    );
}
