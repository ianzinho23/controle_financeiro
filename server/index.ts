import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import type { RespostaErro } from "../src/types.ts";
import { avisarSeSegredoPadrao } from "./autenticacao.ts";
import { verificarConexao } from "./banco.ts";
import { rotasAutenticacao } from "./rotasAutenticacao.ts";
import { rotasDespesas } from "./rotasDespesas.ts";

const PORTA_API: number = Number(process.env.PORTA_API ?? 3333);

const aplicacao = express();

aplicacao.use(express.json());

aplicacao.use("/api/auth", rotasAutenticacao);
aplicacao.use("/api/despesas", rotasDespesas);

aplicacao.use("/api", (_requisicao: Request, resposta: Response<RespostaErro>) => {
    resposta.status(404).json({ mensagem: "Rota não encontrada." });
});

aplicacao.use((erro: Error, _requisicao: Request, resposta: Response<RespostaErro>, _proximo: NextFunction) => {
    if (erro instanceof SyntaxError) {
        resposta.status(400).json({ mensagem: "Corpo da requisição inválido." });
        return;
    }

    console.error(erro);
    resposta.status(500).json({ mensagem: "Erro interno no servidor." });
});

aplicacao.listen(PORTA_API, () => {
    avisarSeSegredoPadrao();
    void verificarConexao();
    console.log(`API rodando em http://localhost:${PORTA_API}`);
});
