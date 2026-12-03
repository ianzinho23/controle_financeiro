import mysql from "mysql2/promise";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { randomUUID } from "node:crypto";
import type { Categoria, DadosDespesa, Despesa, Usuario } from "../src/types.ts";

interface LinhaUsuario extends RowDataPacket {
    id: string;
    nome_completo: string;
    email: string;
    telefone: string;
    cpf: string;
    senha_hash: string;
    criado_em: string;
}

interface LinhaDespesa extends RowDataPacket {
    id: string;
    usuario_id: string;
    titulo: string;
    valor: string;
    categoria: Categoria;
    data: string;
}

const conexoes = mysql.createPool({
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORTA ?? 3306),
    user: process.env.DB_USUARIO ?? "root",
    password: process.env.DB_SENHA ?? "",
    database: process.env.DB_NOME ?? "controle_financeiro",
    dateStrings: true,
    connectionLimit: 10,
});

function converterUsuario(linha: LinhaUsuario): Usuario {
    return {
        id: linha.id,
        nomeCompleto: linha.nome_completo,
        email: linha.email,
        telefone: linha.telefone,
        cpf: linha.cpf,
        senhaHash: linha.senha_hash,
        criadoEm: linha.criado_em,
    };
}

function converterDespesa(linha: LinhaDespesa): Despesa {
    return {
        id: linha.id,
        usuarioId: linha.usuario_id,
        titulo: linha.titulo,
        valor: Number(linha.valor),
        categoria: linha.categoria,
        data: linha.data,
    };
}

export async function verificarConexao(): Promise<void> {
    try {
        await conexoes.query("SELECT 1 FROM usuarios LIMIT 1");
        console.log("Conectado ao MySQL.");
    } catch (erro) {
        console.error("Não foi possível usar o MySQL. Confira o .env e rode server/schema.sql.");
        console.error((erro as Error).message);
    }
}

async function buscarUsuario(coluna: "id" | "email" | "cpf", valor: string): Promise<Usuario | undefined> {
    const [linhas] = await conexoes.query<LinhaUsuario[]>(`SELECT * FROM usuarios WHERE ${coluna} = ? LIMIT 1`, [valor]);
    return linhas[0] ? converterUsuario(linhas[0]) : undefined;
}

export function buscarUsuarioPorEmail(email: string): Promise<Usuario | undefined> {
    return buscarUsuario("email", email.trim().toLowerCase());
}

export function buscarUsuarioPorCpf(cpf: string): Promise<Usuario | undefined> {
    return buscarUsuario("cpf", cpf);
}

export function buscarUsuarioPorId(idUsuario: string): Promise<Usuario | undefined> {
    return buscarUsuario("id", idUsuario);
}

export async function inserirUsuario(dadosUsuario: Omit<Usuario, "id" | "criadoEm">): Promise<Usuario> {
    const id: string = randomUUID();

    await conexoes.query(
        "INSERT INTO usuarios (id, nome_completo, email, telefone, cpf, senha_hash) VALUES (?, ?, ?, ?, ?, ?)",
        [id, dadosUsuario.nomeCompleto, dadosUsuario.email, dadosUsuario.telefone, dadosUsuario.cpf, dadosUsuario.senhaHash],
    );

    const usuarioCriado = await buscarUsuarioPorId(id);

    if (usuarioCriado === undefined) {
        throw new Error("Usuário não encontrado após o cadastro.");
    }

    return usuarioCriado;
}

export async function listarDespesasDoUsuario(idUsuario: string): Promise<Despesa[]> {
    const [linhas] = await conexoes.query<LinhaDespesa[]>(
        "SELECT * FROM despesas WHERE usuario_id = ? ORDER BY criada_em ASC",
        [idUsuario],
    );

    return linhas.map(converterDespesa);
}

export async function inserirDespesa(idUsuario: string, dadosDespesa: DadosDespesa): Promise<Despesa> {
    const id: string = randomUUID();

    await conexoes.query(
        "INSERT INTO despesas (id, usuario_id, titulo, valor, categoria, data) VALUES (?, ?, ?, ?, ?, CURDATE())",
        [id, idUsuario, dadosDespesa.titulo.trim(), dadosDespesa.valor, dadosDespesa.categoria],
    );

    const [linhas] = await conexoes.query<LinhaDespesa[]>("SELECT * FROM despesas WHERE id = ?", [id]);

    return converterDespesa(linhas[0]!);
}

export async function removerDespesa(idUsuario: string, idDespesa: string): Promise<boolean> {
    const [resultado] = await conexoes.query<ResultSetHeader>(
        "DELETE FROM despesas WHERE id = ? AND usuario_id = ?",
        [idDespesa, idUsuario],
    );

    return resultado.affectedRows > 0;
}
