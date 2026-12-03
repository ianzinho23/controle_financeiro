import type { Categoria } from "./types.ts";

export const CATEGORIAS: Categoria[] = [
    "Alimentos",
    "Transporte",
    "Lazer",
    "Saude",
    "Cartao",
    "Outros",
];

export const NOMES_CATEGORIAS: Record<Categoria, string> = {
    Alimentos: "Alimentos",
    Transporte: "Transporte",
    Lazer: "Lazer",
    Saude: "Saúde",
    Cartao: "Cartão de Crédito",
    Outros: "Outros",
};

export function ehCategoriaValida(valor: string): valor is Categoria {
    return (CATEGORIAS as string[]).includes(valor);
}
