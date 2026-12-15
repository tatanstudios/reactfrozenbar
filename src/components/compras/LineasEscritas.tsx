import MoneyInput from "../form/MoneyInput";
import { dinero } from "../../utils/formato";
import { nuevoUuid } from "../../utils/cajaDispositivo";

// Compra escrita a mano: qué se compró, cuánto y a qué precio. No mueve inventario.
export interface LineaEscrita {
    clave: string;
    descripcion: string;
    cantidad: string;
    precio: string; // lo que se pagó por la línea (no se multiplica por la cantidad)
}

export const nuevaLineaEscrita = (): LineaEscrita => ({ clave: nuevoUuid(), descripcion: "", cantidad: "1", precio: "" });

export const subtotalEscrita = (l: LineaEscrita) => Math.round((Number(l.precio) || 0) * 100) / 100;

export default function LineasEscritas({ lineas, onChange }: { lineas: LineaEscrita[]; onChange: (l: LineaEscrita[]) => void }) {
    const cambiar = (clave: string, cambios: Partial<LineaEscrita>) =>
        onChange(lineas.map(l => (l.clave === clave ? { ...l, ...cambios } : l)));

    return (
        <div className="space-y-3">
            {lineas.length > 0 && (
                <div className="hidden grid-cols-[1fr_110px_140px_100px_32px] gap-2 px-1 text-xs font-medium text-gray-500 sm:grid">
                    <span>Producto</span><span>Cantidad</span><span>Precio</span><span className="text-right">Subtotal</span><span />
                </div>
            )}
            {lineas.map(l => (
                <div key={l.clave} className="grid grid-cols-2 items-center gap-2 rounded-lg border border-gray-200 p-2 sm:grid-cols-[1fr_110px_140px_100px_32px] sm:border-0 sm:p-0">
                    <input value={l.descripcion} onChange={e => cambiar(l.clave, { descripcion: e.target.value })} maxLength={150}
                        placeholder="Ej. Leche, hielo, vasos..." autoFocus={!l.descripcion}
                        className={`col-span-2 h-11 rounded-lg border px-3 text-sm focus:border-blue-400 focus:outline-none sm:col-span-1 ${l.descripcion.trim() ? "border-gray-300" : "border-red-300"}`} />
                    <MoneyInput value={l.cantidad} onChange={v => cambiar(l.clave, { cantidad: v })} decimals={3} minDecimals={0} placeholder="1"
                        className={Number(l.cantidad) > 0 ? "" : "border-red-300"} />
                    <MoneyInput prefix="$" value={l.precio} onChange={v => cambiar(l.clave, { precio: v })} />
                    <span className="text-right text-sm font-semibold text-gray-800">{dinero(subtotalEscrita(l))}</span>
                    <button type="button" onClick={() => onChange(lineas.filter(x => x.clave !== l.clave))} title="Quitar"
                        className="h-8 w-8 rounded-lg text-red-600 hover:bg-red-50">✕</button>
                </div>
            ))}
            <button type="button" onClick={() => onChange([...lineas, nuevaLineaEscrita()])}
                className="rounded-lg border border-dashed border-gray-300 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50">
                + Agregar producto
            </button>
        </div>
    );
}
