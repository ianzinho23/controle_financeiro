import type { DadosCadastro, DadosDespesa } from "./types.ts";
import { ehCategoriaValida } from "./categorias.ts";

export function somenteDigitos(texto: string): string {
    return texto.replace(/\D/g, "");
}

export function formatarTelefone(texto: string): string {
    const digitos = somenteDigitos(texto).slice(0, 11);

    if (digitos.length <= 2) {
        return digitos;
    }

    if (digitos.length <= 6) {
        return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    }

    if (digitos.length <= 10) {
        return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    }

    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

export function formatarCpf(texto: string): string {
    const digitos = somenteDigitos(texto).slice(0, 11);

    if (digitos.length <= 3) {
        return digitos;
    }

    if (digitos.length <= 6) {
        return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    }

    if (digitos.length <= 9) {
        return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    }

    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

export function senhaTemTamanhoMinimo(senha: string): boolean {
    return senha.length >= 6;
}

export function senhaTemCaractereEspecial(senha: string): boolean {
    return /[^A-Za-z0-9\s]/.test(senha);
}

export function validarEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function calcularDigitoCpf(base: string): number {
    let soma = 0;

    for (let i = 0; i < base.length; i++) {
        soma += Number(base[i]) * (base.length + 1 - i);
    }

    const resto = (soma * 10) % 11;

    return resto === 10 ? 0 : resto;
}

function cpfEhValido(cpf: string): boolean {
    const digitos = somenteDigitos(cpf);

    if (digitos.length !== 11) {
        return false;
    }

    if (/^(\d)\1{10}$/.test(digitos)) {
        return false;
    }

    const primeiro = calcularDigitoCpf(digitos.slice(0, 9));
    const segundo = calcularDigitoCpf(digitos.slice(0, 10));

    return primeiro === Number(digitos[9]) && segundo === Number(digitos[10]);
}

export function validarCadastro(dados: DadosCadastro): string | null {
    if (dados.nomeCompleto.split(" ").filter((parte) => parte.length > 0).length < 2) {
        return "Informe nome e sobrenome.";
    }

    if (!validarEmail(dados.email)) {
        return "Informe um e-mail válido.";
    }

    const digitosTelefone = somenteDigitos(dados.telefone);

    if (digitosTelefone.length < 10 || digitosTelefone.length > 11) {
        return "Informe um telefone válido com DDD.";
    }

    if (!cpfEhValido(dados.cpf)) {
        return "Informe um CPF válido.";
    }

    if (!senhaTemTamanhoMinimo(dados.senha)) {
        return "A senha precisa ter no mínimo 6 caracteres.";
    }

    if (!senhaTemCaractereEspecial(dados.senha)) {
        return "A senha precisa ter pelo menos 1 caractere especial.";
    }

    return null;
}

export function validarDadosDespesa(dados: DadosDespesa): string | null {
    if (typeof dados.titulo !== "string" || dados.titulo.trim().length === 0) {
        return "Informe um título para a despesa.";
    }

    if (typeof dados.valor !== "number" || Number.isNaN(dados.valor) || dados.valor <= 0) {
        return "Informe um valor válido para a despesa.";
    }

    if (typeof dados.categoria !== "string" || !ehCategoriaValida(dados.categoria)) {
        return "Selecione uma categoria.";
    }

    return null;
}
