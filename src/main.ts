import './style.css';
import type { Categoria, Despesa } from "./types";
import { CATEGORIAS, NOMES_CATEGORIAS, ehCategoriaValida } from "./categorias.ts";
import {
    CAMINHO_LOGIN,
    ErroApi,
    buscarUsuarioLogado,
    criarDespesa,
    excluirDespesa,
    listarDespesas,
    removerToken,
} from "./api.ts";

let despesas: Despesa[] = [];


function obterElemento<T extends HTMLElement>(seletor: string): T {
    const elemento = document.querySelector<T>(seletor);

    if (elemento === null) {
        throw new Error(`Elemento não encontrado: ${seletor}`);
    }

    return elemento;
}

const formularioNovaDespesa = obterElemento<HTMLFormElement>("#formNovaDespesa");
const campoTituloDespesa = obterElemento<HTMLInputElement>("#tituloDespesa");
const campoValorDespesa = obterElemento<HTMLInputElement>("#valorDespesa");
const campoCategoriaDespesa = obterElemento<HTMLSelectElement>("#categoriaDespesa");
const mensagemErroValidacao = obterElemento<HTMLParagraphElement>("#mensagemErroValidacao");
const listaDespesas = obterElemento<HTMLUListElement>("#listaDespesas");
const mensagemListaVazia = obterElemento<HTMLParagraphElement>("#mensagemListaVazia");
const elementoSomaTotal = obterElemento<HTMLElement>("#somaTotalDespesas");
const listaTotaisCategoria = obterElemento<HTMLUListElement>("#totaisPorCategoria");
const elementoNomeUsuario = obterElemento<HTMLElement>("#nomeUsuario");
const botaoSair = obterElemento<HTMLButtonElement>("#botaoSair");


function formatarValorMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

function somarValoresDaLista(lista: Despesa[]): number {
    return lista.reduce((soma, despesa) => soma + despesa.valor, 0);
}

function calcularTotaisPorCategoria(
    lista: Despesa[]
): Record<Categoria, number> {
    const totais: Record<Categoria, number> = {
        Alimentos: 0,
        Transporte: 0,
        Lazer: 0,
        Saude: 0,
        Cartao: 0,
        Outros: 0,
    };

    for (const despesa of lista) {
        totais[despesa.categoria] = totais[despesa.categoria] + despesa.valor;
    }

    return totais;
}

function validarFormulario(
    titulo: string,
    valor: string,
    categoria: string
): string | null {
    if (titulo.trim().length === 0) {
        return "Informe um título para a despesa.";
    }

    const valorNumerico: number = Number(valor);

    if (
        valor.trim().length === 0 ||
        Number.isNaN(valorNumerico) ||
        valorNumerico <= 0
    ) {
        return "Informe um valor válido para a despesa.";
    }

    if (!ehCategoriaValida(categoria)) {
        return "Selecione uma categoria.";
    }

    return null;
}

function exibirMensagemErro(mensagem: string | null): void {
    if (mensagem === null) {
        mensagemErroValidacao.hidden = true;
        return;
    }

    mensagemErroValidacao.textContent = mensagem;
    mensagemErroValidacao.hidden = false;
}

function limparFormulario(): void {
    campoTituloDespesa.value = "";
    campoValorDespesa.value = "";
    campoCategoriaDespesa.value = "";
}

function criarItemDespesa(despesa: Despesa): HTMLLIElement {
    const item: HTMLLIElement = document.createElement("li");
    item.className = "despesa";
    item.dataset.idDespesa = despesa.id;

    const info = document.createElement("div");
    info.className = "despesa__info";

    const titulo = document.createElement("p");
    titulo.className = "despesa__titulo";
    titulo.textContent = despesa.titulo;

    const categoria = document.createElement("span");
    categoria.className = "despesa__categoria";
    categoria.textContent = NOMES_CATEGORIAS[despesa.categoria];

    info.append(titulo, categoria);

    const acoes = document.createElement("div");
    acoes.className = "despesa__acoes";

    const valor = document.createElement("p");
    valor.className = "despesa__valor";
    valor.textContent = formatarValorMoeda(despesa.valor);

    const botaoExcluir = document.createElement("button");
    botaoExcluir.type = "button";
    botaoExcluir.className = "despesa__botao-excluir";
    botaoExcluir.textContent = "Excluir";
    botaoExcluir.setAttribute(
        "aria-label",
        `Excluir despesa: ${despesa.titulo}`
    );

    acoes.append(valor, botaoExcluir);
    item.append(info, acoes);

    return item;
}

function atualizarListaDespesas(): void {
    listaDespesas.textContent = "";

    if (despesas.length === 0) {
        mensagemListaVazia.hidden = false;
        return;
    }

    mensagemListaVazia.hidden = true;

    for (const despesa of despesas) {
        listaDespesas.append(criarItemDespesa(despesa));
    }
}

function atualizarResumo(): void {
    const somaTotal = somarValoresDaLista(despesas);
    elementoSomaTotal.textContent = formatarValorMoeda(somaTotal);

    const totais = calcularTotaisPorCategoria(despesas);

    listaTotaisCategoria.textContent = "";

    for (const categoria of CATEGORIAS) {
        const itemCategoria = document.createElement("li");
        itemCategoria.className = "resumo__item";

        const nomeCategoria = document.createElement("span");
        nomeCategoria.className = "resumo__categoria";
        nomeCategoria.textContent = NOMES_CATEGORIAS[categoria];

        const valorCategoria = document.createElement("strong");
        valorCategoria.className = "resumo__valor";
        valorCategoria.textContent = formatarValorMoeda(totais[categoria]);

        itemCategoria.append(nomeCategoria, valorCategoria);
        listaTotaisCategoria.append(itemCategoria);
    }
}

function irParaLogin(): void {
    removerToken();
    window.location.replace(CAMINHO_LOGIN);
}

function tratarErroApi(erro: unknown): void {
    if (erro instanceof ErroApi && erro.status === 401) {
        irParaLogin();
        return;
    }

    exibirMensagemErro(erro instanceof ErroApi ? erro.message : "Ocorreu um erro inesperado. Tente novamente.");
}

async function aoEnviarFormulario(evento: Event): Promise<void> {
    evento.preventDefault();

    const tituloInformado = campoTituloDespesa.value;
    const valorInformado = campoValorDespesa.value;
    const categoriaInformada = campoCategoriaDespesa.value;

    const mensagemErro = validarFormulario(
        tituloInformado,
        valorInformado,
        categoriaInformada
    );

    if (mensagemErro !== null) {
        exibirMensagemErro(mensagemErro);
        return;
    }

    exibirMensagemErro(null);

    try {
        const novaDespesa = await criarDespesa({
            titulo: tituloInformado.trim(),
            valor: Number(valorInformado),
            categoria: categoriaInformada as Categoria,
        });

        despesas = [...despesas, novaDespesa];
        limparFormulario();
        atualizarListaDespesas();
        atualizarResumo();
    } catch (erro) {
        tratarErroApi(erro);
    }
}

async function aoClicarExcluirDespesa(evento: Event): Promise<void> {
    const botaoExcluir = (evento.target as HTMLElement).closest<HTMLButtonElement>(
        ".despesa__botao-excluir"
    );

    if (botaoExcluir === null) {
        return;
    }

    const itemDespesa = botaoExcluir.closest<HTMLLIElement>(".despesa");
    const idDespesa = itemDespesa?.dataset.idDespesa;

    if (idDespesa === undefined) {
        return;
    }

    try {
        await excluirDespesa(idDespesa);
        despesas = despesas.filter((despesa) => despesa.id !== idDespesa);
        atualizarListaDespesas();
        atualizarResumo();
    } catch (erro) {
        tratarErroApi(erro);
    }
}

async function carregarDados(): Promise<void> {
    try {
        const usuario = await buscarUsuarioLogado();
        elementoNomeUsuario.textContent = usuario.nomeCompleto;

        despesas = await listarDespesas();
        atualizarListaDespesas();
        atualizarResumo();
    } catch (erro) {
        if (erro instanceof ErroApi && erro.status === 0) {
            exibirMensagemErro(erro.message);
            return;
        }

        irParaLogin();
    }
}

function iniciarPainel(): void {
    formularioNovaDespesa.addEventListener("submit", aoEnviarFormulario);
    listaDespesas.addEventListener("click", aoClicarExcluirDespesa);
    botaoSair.addEventListener("click", irParaLogin);

    atualizarResumo();
    atualizarListaDespesas();

    void carregarDados();
}

iniciarPainel();
