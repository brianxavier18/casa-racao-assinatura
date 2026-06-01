const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// ROTA 1: LISTAR PRODUTOS (COM FILTROS DETALHADOS)
// ==========================================
app.get('/api/produtos', async (req, res) => {
  const { especie, categoria, porte, idade } = req.query;

  let query = 'SELECT * FROM produtos WHERE 1=1';
  const values = [];
  let paramCount = 1;

  if (especie) {
    query += ` AND especie = $${paramCount}`;
    values.push(especie);
    paramCount++;
  }

  if (categoria) {
    query += ` AND categoria = $${paramCount}`;
    values.push(categoria);
    paramCount++;
  }

  if (porte && porte !== 'todos') {
    query += ` AND (porte = $${paramCount} OR porte = 'todos')`;
    values.push(porte);
    paramCount++;
  }

  if (idade) {
    query += ` AND idade = $${paramCount}`;
    values.push(idade);
    paramCount++;
  }

  query += ' ORDER BY id';

  try {
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao carregar catálogo pet:', err);
    res.status(500).json({ error: 'Erro ao carregar o catálogo de rações.' });
  }
});

// ==========================================
// ROTA 2: CRIAR ASSINATURA (MERCADO PAGO SIMULADO)
// ==========================================
app.post('/api/assinaturas', async (req, res) => {
  const {
    // Dados Pessoais
    cliente_nome,
    cliente_email,
    cliente_telefone,
    cep,
    logradouro,
    numero,
    bairro,
    cidade,
    estado,
    // Dados da Assinatura
    produto_id,
    quantidade,
    frequencia_dias, // 15, 30 ou 60
    valor_recorrente
  } = req.body;

  if (!cliente_nome || !cliente_email || !cep || !logradouro || !numero || !produto_id || !frequencia_dias) {
    return res.status(400).json({ error: 'Campos cadastrais obrigatórios ausentes.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Verifica se o cliente já existe pelo e-mail ou insere um novo
    let clienteId = null;
    const clienteExistenteRes = await client.query('SELECT id FROM clientes WHERE email = $1', [cliente_email.toLowerCase()]);

    if (clienteExistenteRes.rows.length > 0) {
      clienteId = clienteExistenteRes.rows[0].id;
      // Atualiza os dados de contato e endereço caso tenham mudado
      await client.query(
        'UPDATE clientes SET nome = $1, telefone = $2, cep = $3, logradouro = $4, numero = $5, bairro = $6, cidade = $7, estado = $8 WHERE id = $9',
        [cliente_nome, cliente_telefone, cep, logradouro, numero, bairro, cidade, estado, clienteId]
      );
    } else {
      const insertClienteQuery = `
        INSERT INTO clientes (nome, email, telefone, cep, logradouro, numero, bairro, cidade, estado) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
        RETURNING id`;
      
      const newClienteRes = await client.query(insertClienteQuery, [
        cliente_nome,
        cliente_email.toLowerCase(),
        cliente_telefone,
        cep,
        logradouro,
        numero,
        bairro,
        cidade,
        estado
      ]);
      clienteId = newClienteRes.rows[0].id;
    }

    // 2. Simula criação do Plano e Autorização no Mercado Pago Subscriptions API
    // Em produção, isso chamaria: fetch('https://api.mercadopago.com/preapproval', { headers: { Authorization: 'Bearer ...' } })
    const preapprovalIdSimulado = `pre_mp_sub_${Math.floor(100000000 + Math.random() * 900000000)}`;

    // Calcula a data da primeira entrega (hoje + frequencia_dias)
    const dataEntrega = new Date();
    dataEntrega.setDate(dataEntrega.getDate() + parseInt(frequencia_dias, 10));
    const proximaEntregaStr = dataEntrega.toISOString().split('T')[0];

    // 3. Salva a nova Assinatura no banco de dados local
    const insertAssinaturaQuery = `
      INSERT INTO assinaturas (mp_preapproval_id, cliente_id, produto_id, quantidade, frequencia_dias, valor_recorrente, status, proxima_entrega) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
      RETURNING *`;
    
    const assinaturaRes = await client.query(insertAssinaturaQuery, [
      preapprovalIdSimulado,
      clienteId,
      produto_id,
      quantidade || 1,
      parseInt(frequencia_dias, 10),
      valor_recorrente,
      'ativo',
      proximaEntregaStr
    ]);

    const novaAssinatura = assinaturaRes.rows[0];

    // 4. Cria a primeira entrega no histórico com status "preparando"
    const insertEntregaQuery = `
      INSERT INTO entregas_historico (assinatura_id, data_envio, status_entrega, codigo_rastreio) 
      VALUES ($1, $2, $3, $4)`;

    // Código de rastreio fictício dos Correios/Loggi para feedback de e-commerce real
    const trackCode = `PET-${Math.floor(10000000 + Math.random() * 90000000)}-BR`;
    const dataPreparacaoStr = new Date().toISOString().split('T')[0];

    await client.query(insertEntregaQuery, [
      novaAssinatura.id,
      dataPreparacaoStr,
      'preparando',
      trackCode
    ]);

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Assinatura criada com sucesso via Mercado Pago!',
      mp_preapproval_id: preapprovalIdSimulado,
      assinatura_id: novaAssinatura.id,
      proxima_entrega: proximaEntregaStr
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao processar assinatura:', err);
    res.status(500).json({ error: 'Erro no servidor ao criar o plano recorrente.' });
  } finally {
    client.release();
  }
});

// ==========================================
// ROTA 3: CONSULTAR ASSINANTE POR E-MAIL
// ==========================================
app.get('/api/assinaturas/perfil/:email', async (req, res) => {
  const { email } = req.params;

  if (!email) {
    return res.status(400).json({ error: 'E-mail é obrigatório para busca.' });
  }

  try {
    // 1. Localiza o cliente
    const clienteRes = await pool.query('SELECT * FROM clientes WHERE email = $1', [email.toLowerCase().trim()]);
    if (clienteRes.rows.length === 0) {
      return res.status(404).json({ error: 'Nenhum assinante cadastrado com este e-mail.' });
    }

    const cliente = clienteRes.rows[0];

    // 2. Busca todas as assinaturas do cliente com detalhes do produto
    const assinaturasRes = await pool.query(`
      SELECT a.*, p.nome as produto_nome, p.marca as produto_marca, p.foto_url as produto_foto_url, p.preco_unitario as produto_preco_cheio
      FROM assinaturas a
      JOIN produtos p ON a.produto_id = p.id
      WHERE a.cliente_id = $1
      ORDER BY a.criado_em DESC
    `, [cliente.id]);

    // 3. Busca todo o histórico de entregas das assinaturas dele
    const entregasRes = await pool.query(`
      SELECT eh.*, a.mp_preapproval_id, p.nome as produto_nome
      FROM entregas_historico eh
      JOIN assinaturas a ON eh.assinatura_id = a.id
      JOIN produtos p ON a.produto_id = p.id
      WHERE a.cliente_id = $1
      ORDER BY eh.data_envio DESC
    `, [cliente.id]);

    res.json({
      cliente,
      assinaturas: assinaturasRes.rows,
      entregas: entregasRes.rows
    });

  } catch (err) {
    console.error('Erro ao consultar perfil de assinante:', err);
    res.status(500).json({ error: 'Erro interno do servidor ao carregar painel.' });
  }
});

// ==========================================
// ROTA 4: PAUSAR ASSINATURA POR 30 DIAS
// ==========================================
app.post('/api/assinaturas/:id/pausar', async (req, res) => {
  const { id } = req.params;

  try {
    const assinaturaRes = await pool.query('SELECT status, proxima_entrega FROM assinaturas WHERE id = $1', [id]);
    
    if (assinaturaRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assinatura não localizada.' });
    }

    const { status, proxima_entrega } = assinaturaRes.rows[0];

    if (status !== 'ativo') {
      return res.status(400).json({ error: 'Apenas assinaturas ativas podem ser pausadas.' });
    }

    // Calcula a nova data adiando em 30 dias
    const novaData = new Date(proxima_entrega);
    novaData.setDate(novaData.getDate() + 30);
    const novaDataStr = novaData.toISOString().split('T')[0];

    await pool.query(
      "UPDATE assinaturas SET status = 'pausado', proxima_entrega = $1 WHERE id = $2",
      [novaDataStr, id]
    );

    res.json({
      message: 'Plano pausado com sucesso por 30 dias. Próxima cobrança reprogramada.',
      proxima_entrega: novaDataStr,
      status: 'pausado'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao pausar a assinatura.' });
  }
});

// ==========================================
// ROTA 5: REATIVAR ASSINATURA
// ==========================================
app.post('/api/assinaturas/:id/reativar', async (req, res) => {
  const { id } = req.params;

  try {
    const assinaturaRes = await pool.query('SELECT status FROM assinaturas WHERE id = $1', [id]);
    if (assinaturaRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assinatura não localizada.' });
    }

    if (assinaturaRes.rows[0].status !== 'pausado') {
      return res.status(400).json({ error: 'Apenas planos pausados podem ser reativados.' });
    }

    // Define a próxima data de entrega como amanhã
    const dataAmanha = new Date();
    dataAmanha.setDate(dataAmanha.getDate() + 1);
    const amanhaStr = dataAmanha.toISOString().split('T')[0];

    await pool.query(
      "UPDATE assinaturas SET status = 'ativo', proxima_entrega = $1 WHERE id = $2",
      [amanhaStr, id]
    );

    res.json({
      message: 'Plano reativado com sucesso! Próxima entrega agendada para amanhã.',
      proxima_entrega: amanhaStr,
      status: 'ativo'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao reativar a assinatura.' });
  }
});

// ==========================================
// ROTA 6: CANCELAR PLANO RECORRENTE
// ==========================================
app.post('/api/assinaturas/:id/cancelar', async (req, res) => {
  const { id } = req.params;

  try {
    const checkRes = await pool.query('SELECT id FROM assinaturas WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({ error: 'Plano não localizado.' });
    }

    await pool.query("UPDATE assinaturas SET status = 'cancelado' WHERE id = $1", [id]);

    res.json({
      message: 'Plano recorrente cancelado com sucesso. Nenhuma nova cobrança ocorrerá no Mercado Pago.',
      status: 'cancelado'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao processar o cancelamento.' });
  }
});

// ==========================================
// ROTA 7: REAGENDAR A DATA DA PRÓXIMA ENTREGA
// ==========================================
app.post('/api/assinaturas/:id/reagendar', async (req, res) => {
  const { id } = req.params;
  const { nova_data } = req.body;

  if (!nova_data) {
    return res.status(400).json({ error: 'Nova data é obrigatória.' });
  }

  try {
    const checkRes = await pool.query('SELECT status FROM assinaturas WHERE id = $1', [id]);
    if (checkRes.rows.length === 0) {
      return res.status(404).json({ error: 'Assinatura não localizada.' });
    }

    if (checkRes.rows[0].status === 'cancelado') {
      return res.status(400).json({ error: 'Não é possível reagendar planos cancelados.' });
    }

    await pool.query('UPDATE assinaturas SET proxima_entrega = $1 WHERE id = $2', [nova_data, id]);

    res.json({
      message: 'Próxima entrega e cobrança reagendadas com sucesso!',
      proxima_entrega: nova_data
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao reagendar a data do plano.' });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Servidor de Assinatura Pet rodando na porta ${PORT}`);
});
