-- Script de Criação do Banco de Dados e Tabelas - Casa de Ração B2C

-- Caso ainda não possua o banco de dados criado, execute primeiro:
-- CREATE DATABASE petshop_db;

-- Conecte-se ao banco de dados petshop_db e execute o script abaixo:

-- 1. TABELA DE PRODUTOS (RAÇÕES E PET FOOD)
CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    preco_unitario DECIMAL(10, 2) NOT NULL, -- Preço cheio (compra única)
    categoria VARCHAR(50) NOT NULL,         -- racao_seca, racao_umida, petisco
    especie VARCHAR(30) NOT NULL,           -- cao, gato
    porte VARCHAR(30) NOT NULL,             -- pequeno, medio, grande, todos
    idade VARCHAR(30) NOT NULL,             -- filhote, adulto, senior
    foto_url TEXT,
    marca VARCHAR(100) NOT NULL,
    is_assinatura_elegivel BOOLEAN DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABELA DE CLIENTES
CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    cep VARCHAR(10) NOT NULL,
    logradouro VARCHAR(255) NOT NULL,
    numero VARCHAR(20) NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    estado VARCHAR(2) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABELA DE ASSINATURAS (INTEGRAÇÃO MERCADO PAGO RECORRÊNCIA)
CREATE TABLE IF NOT EXISTS assinaturas (
    id SERIAL PRIMARY KEY,
    mp_preapproval_id VARCHAR(100) UNIQUE NOT NULL, -- Token pre_mp_... simulado
    cliente_id INT REFERENCES clientes(id),
    produto_id INT REFERENCES produtos(id),
    quantidade INT DEFAULT 1,
    frequencia_dias INT NOT NULL,                  -- 15, 30 ou 60 dias
    valor_recorrente DECIMAL(10, 2) NOT NULL,       -- Preço com 15% de desconto
    status VARCHAR(50) DEFAULT 'ativo',             -- ativo, pausado, cancelado
    proxima_entrega DATE NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABELA DE HISTÓRICO DE ENTREGAS
CREATE TABLE IF NOT EXISTS entregas_historico (
    id SERIAL PRIMARY KEY,
    assinatura_id INT REFERENCES assinaturas(id) ON DELETE CASCADE,
    data_envio DATE NOT NULL,
    status_entrega VARCHAR(50) DEFAULT 'preparando', -- preparando, enviado, entregue
    codigo_rastreio VARCHAR(50) DEFAULT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- SEMENTES (SEED DATA) - PRODUTOS E AMOSRAS
-- ==========================================

-- Inserindo Produtos (Rações Premium)
INSERT INTO produtos (nome, descricao, preco_unitario, categoria, especie, porte, idade, foto_url, marca) VALUES
('Ração Premier Cães Adultos Raças Pequenas', 'Alimento completo super premium indicado para cães adultos de porte pequeno. Proporciona pelagem bonita e fezes firmes.', 159.90, 'racao_seca', 'cao', 'pequeno', 'adulto', 'https://images.unsplash.com/photo-1589924691126-3684616555c6?auto=format&fit=crop&w=500&q=80', 'Premier'),
('Ração Royal Canin Golden Retriever Adulto', 'Alimento super premium completo formulado sob medida para cães da raça Golden Retriever a partir dos 15 meses de idade.', 299.90, 'racao_seca', 'cao', 'grande', 'adulto', 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?auto=format&fit=crop&w=500&q=80', 'Royal Canin'),
('Ração Golden Fórmula Cães Filhotes Frango', 'Alimento premium especial formulado para cães filhotes de raças médias e grandes. Crescimento forte e saudável.', 139.90, 'racao_seca', 'cao', 'medio', 'filhote', 'https://images.unsplash.com/photo-1544568100-847a948585b9?auto=format&fit=crop&w=500&q=80', 'Golden'),
('Ração Royal Canin Gatos Filhotes Kitten', 'Ração super premium indicada para gatos filhotes de 1 a 4 meses de idade. Auxilia na saúde digestiva e no sistema imunológico.', 119.90, 'racao_seca', 'gato', 'todos', 'filhote', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=500&q=80', 'Royal Canin'),
('Ração Premier Gatos Adultos Castrados', 'Ração super premium indicada para gatos adultos castrados. Ajuda no controle do peso e na saúde do trato urinário.', 149.90, 'racao_seca', 'gato', 'todos', 'adulto', 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=500&q=80', 'Premier'),
('Patê Royal Canin Gatos Sterilised Molho', 'Alimento úmido super premium indicado para gatos adultos castrados. Altamente palatável e auxilia na hidratação.', 12.90, 'racao_umida', 'gato', 'todos', 'adulto', 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=500&q=80', 'Royal Canin'),
('Patê GranPlus Cães Adultos Carne 150g', 'Alimento úmido completo premium especial indicado para cães adultos de raças pequenas.', 9.50, 'racao_umida', 'cao', 'pequeno', 'adulto', 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=500&q=80', 'GranPlus');

-- Inserindo Cliente de Testes
INSERT INTO clientes (id, nome, email, telefone, cep, logradouro, numero, bairro, cidade, estado) VALUES
(1, 'Xavier Assinante Exemplo', 'cliente@petlove.com.br', '(11) 98888-7777', '04538-132', 'Avenida Brigadeiro Faria Lima', '3064', 'Itaim Bibi', 'São Paulo', 'SP');

-- Inserindo Assinatura Recorrente Simulando Transação Mercado Pago
-- Valor recorrente recalculado com 15% de desconto da ração Premier Cães (R$ 159.90 * 0.85 = R$ 135.91)
INSERT INTO assinaturas (id, mp_preapproval_id, cliente_id, produto_id, quantidade, frequencia_dias, valor_recorrente, status, proxima_entrega) VALUES
(1, 'pre_mp_sub_984571025', 1, 1, 1, 30, 135.91, 'ativo', '2026-06-25');

-- Inserindo Histórico de Entregas Anteriores
INSERT INTO entregas_historico (assinatura_id, data_envio, status_entrega, codigo_rastreio) VALUES
(1, '2026-04-25', 'entregue', 'PET-10928374-BR'),
(1, '2026-05-25', 'enviado', 'PET-29384710-BR');
