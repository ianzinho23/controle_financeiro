export type Categoria =
  | "Alimentos"
  | "Transporte"
  | "Lazer"
  | "Saude"
  | "Cartao"
  | "Outros";

export interface Despesa {
  id: string;
  usuarioId: string;
  titulo: string;
  valor: number;
  categoria: Categoria;
  data: string;
}

export interface DadosDespesa {
  titulo: string;
  valor: number;
  categoria: Categoria;
}

export interface Usuario {
  id: string;
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  senhaHash: string;
  criadoEm: string;
}

export type UsuarioPublico = Omit<Usuario, "senhaHash">;

export interface DadosCadastro {
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  senha: string;
}

export interface DadosLogin {
  email: string;
  senha: string;
}

export interface RespostaLogin {
  token: string;
  usuario: UsuarioPublico;
}

export interface ConteudoToken {
  usuarioId: string;
  email: string;
}

export interface RespostaErro {
  mensagem: string;
}
