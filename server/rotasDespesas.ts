import { Router } from "express";
import type { Request, Response } from "express";
import type { Categoria, DadosDespesa, Despesa, RespostaErro } from "../src/types.ts";
import { validarDadosDespesa } from "../src/validacoes.ts";
import { inserirDespesa, listarDespesasDoUsuario, removerDespesa } from "./banco.ts";
import { exigirAutenticacao } from "./autenticacao.ts";

export const rotasDespesas: Router = Router();

rotasDespesas.use(exigirAutenticacao);

function lerDadosDespesa(corpoRequisicao: unknown): DadosDespesa {
    const corpo = (corpoRequisicao ?? {}) as Record<string, unknown>;

    return {
        titulo: typeof corpo.titulo === "string" ? corpo.titulo : "",
        valor: typeof corpo.valor === "number" ? corpo.valor : Number.NaN,
        categoria: (typeof corpo.categoria === "string" ? corpo.categoria : "") as Categoria,
    };
}

rotasDespesas.get("/", async (_requisicao: Request, resposta: Response<Despesa[]>) => {
    resposta.json(await listarDespesasDoUsuario(resposta.locals.usuarioId));
});

rotasDespesas.post("/", async (requisicao: Request, resposta: Response<Despesa | RespostaErro>) => {
    const dadosDespesa: DadosDespesa = lerDadosDespesa(requisicao.body);
    const mensagemErro: string | null = validarDadosDespesa(dadosDespesa);

    if (mensagemErro !== null) {
        resposta.status(400).json({ mensagem: mensagemErro });
        return;
    }

    resposta.status(201).json(await inserirDespesa(resposta.locals.usuarioId, dadosDespesa));
});

rotasDespesas.delete("/:id", async (requisicao: Request<{ id: string }>, resposta: Response<RespostaErro>) => {
    const foiRemovida: boolean = await removerDespesa(resposta.locals.usuarioId, requisicao.params.id);

    if (!foiRemovida) {
        resposta.status(404).json({ mensagem: "Despesa não encontrada." });
        return;
    }

    resposta.status(204).end();
});
