// Servicios nuevos: el token lo agrega el interceptor de api.ts

import { api } from "./api";
import { ConfiguracionNegocioInterface } from "../types/interfaces";

// ************************  SECCION - CONFIGURACIÓN DEL NEGOCIO  ******************

export const getConfiguracionNegocio = async (): Promise<ConfiguracionNegocioInterface> => {
    const { data } = await api.get("/configuracion/negocio");
    return data.data;
};

export const actualizarConfiguracionNegocio = async (formData: FormData) => {
    const { data } = await api.post("/configuracion/negocio", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return data as { success: number; message: string; data: ConfiguracionNegocioInterface };
};

// ************************  SECCION - TICKET DE CIERRE (solo admin)  ******************

/** clave de sección → si se imprime */
export type SeccionesCierre = Record<string, boolean>;

export const getTicketCierre = async () => {
    const { data } = await api.get("/configuracion/ticket-cierre");
    return data as { data: SeccionesCierre; secciones: Record<string, string> };
};

export const actualizarTicketCierre = async (payload: SeccionesCierre) => {
    const { data } = await api.put("/configuracion/ticket-cierre", payload);
    return data as { success: number; message: string; data: SeccionesCierre };
};

// ************************  SECCION - CIERRE POR CORREO (admin y mesero)  ******************

export interface CorreoCierre {
    activo: boolean;
    correos: string[];
    data: SeccionesCierre;
    secciones?: Record<string, string>;
}

export const getCorreoCierre = async () => {
    const { data } = await api.get("/configuracion/correo-cierre");
    return data as CorreoCierre & { secciones: Record<string, string> };
};

export const actualizarCorreoCierre = async (payload: { activo?: boolean; correos?: string[]; secciones?: SeccionesCierre }) => {
    const { data } = await api.put("/configuracion/correo-cierre", payload);
    return data as CorreoCierre & { message: string };
};

// Interruptor de Caja y turno: imprimir o no el ticket al cerrar el turno (permiso caja.cerrar)
export const actualizarImprimirCierre = async (activo: boolean) => {
    const { data } = await api.put("/configuracion/imprimir-cierre", { activo });
    return data as { success: number; message: string; activo: boolean };
};

export const probarCorreoCierre = async () => {
    const { data } = await api.post("/configuracion/correo-cierre/prueba");
    return data as { success: number; message: string };
};

// Opciones de la tablet que el administrador no quiere ver (grupo → clave → nombre)
export const getOcultarAdmin = async () => {
    const { data } = await api.get("/configuracion/ocultar-admin");
    return data as { data: string[]; opciones: Record<string, Record<string, string>> };
};

export const actualizarOcultarAdmin = async (ocultar: string[]) => {
    const { data } = await api.put("/configuracion/ocultar-admin", { ocultar });
    return data as { success: number; message: string; data: string[] };
};
