CREATE DATABASE IF NOT EXISTS controle_financeiro


USE controle_financeiro;

CREATE TABLE IF NOT EXISTS usuarios (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  nome_completo VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  telefone      VARCHAR(11)  NOT NULL,
  cpf           CHAR(11)     NOT NULL UNIQUE,
  senha_hash    VARCHAR(200) NOT NULL,
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS despesas (
  id         CHAR(36)      NOT NULL PRIMARY KEY,
  usuario_id CHAR(36)      NOT NULL,
  titulo     VARCHAR(150)  NOT NULL,
  valor      DECIMAL(10,2) NOT NULL CHECK (valor > 0),
  categoria  ENUM('Alimentos','Transporte','Lazer','Saude','Cartao','Outros') NOT NULL,
  data       DATE          NOT NULL,
  criada_em  DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_despesas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_despesas_usuario_data (usuario_id, data)
);
