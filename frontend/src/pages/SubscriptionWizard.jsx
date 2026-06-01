import React, { useState } from 'react';
import { Package, Calendar, CreditCard, ArrowLeft, ArrowRight, Check, MapPin, Loader2 } from 'lucide-react';

export default function SubscriptionWizard({ product, onSubscriptionSuccess, onClose }) {
  const [step, setStep] = useState(1);
  const [quantidade, setQuantidade] = useState(1);
  const [frequencia, setFrequencia] = useState(30); // Padrão: 30 dias (Mensal)

  // Dados do Cliente
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [cepLoading, setCepLoading] = useState(false);

  // Cartão Fictício Mercado Pago
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const precoOriginal = parseFloat(product.preco_unitario);
  const precoComDesconto = precoOriginal * 0.85; // 15% de desconto
  const totalRecorrente = precoComDesconto * quantidade;

  const formatPrice = (value) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Consulta ViaCEP integrada automaticamente ao digitar CEP completo
  const handleCepChange = async (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    
    // Máscara
    if (value.length > 5) {
      value = `${value.slice(0, 5)}-${value.slice(5)}`;
    }
    setCep(value);

    const clean = value.replace(/\D/g, '');
    if (clean.length === 8) {
      setCepLoading(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setLogradouro(data.logradouro || '');
          setBairro(data.bairro || '');
          setCidade(data.localidade || '');
          setEstado(data.uf || '');
        } else {
          alert('CEP não localizado.');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCepLoading(false);
      }
    }
  };

  const handlePhoneMask = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length > 2) value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    if (value.length > 9) value = `${value.slice(0, 9)}-${value.slice(9)}`;
    setTelefone(value);
  };

  const handleCardMask = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    // Agrupa de 4 em 4
    const matches = value.match(/\d{1,4}/g);
    setCardNumber(matches ? matches.join(' ') : value);
  };

  const handleExpiryMask = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) value = `${value.slice(0, 2)}/${value.slice(2)}`;
    setCardExpiry(value);
  };

  const handleSubscribeSubmit = async (e) => {
    e.preventDefault();

    if (!nome || !email || !cep || !logradouro || !numero || !cardNumber || !cardExpiry || !cardCvv) {
      alert('Por favor, preencha todos os campos cadastrais e financeiros.');
      return;
    }

    setSubmitting(true);

    const payload = {
      cliente_nome: nome,
      cliente_email: email,
      cliente_telefone: telefone,
      cep: cep.replace(/\D/g, ''),
      logradouro,
      numero,
      bairro,
      cidade,
      estado,
      produto_id: product.id,
      quantidade,
      frequencia_dias: frequencia,
      valor_recorrente: totalRecorrente
    };

    try {
      const response = await fetch('http://localhost:3003/api/assinaturas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao processar assinatura.');
      }

      alert('Clube de Benefícios Ativado! Seu Mercado Pago pre_mp_sub token foi autorizado na rede de testes.');
      onSubscriptionSuccess(email); // Passa o e-mail do assinante criado para a Área de Gestão!

    } catch (err) {
      console.error(err);
      alert(`Falha no processamento: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="section-padding">
      <div className="wizard-container">
        {/* BARRA DE PROGRESSO DO WIZARD */}
        <div className="wizard-steps-header" aria-label="Progresso da Assinatura">
          <div className={`wizard-header-step ${step >= 1 ? (step > 1 ? 'completed' : 'active') : ''}`}>
            <div className="wizard-step-circle">
              {step > 1 ? <Check size={16} /> : '1'}
            </div>
            <span className="wizard-step-label">Quantidade</span>
          </div>

          <div className={`wizard-header-step ${step >= 2 ? (step > 2 ? 'completed' : 'active') : ''}`}>
            <div className="wizard-step-circle">
              {step > 2 ? <Check size={16} /> : '2'}
            </div>
            <span className="wizard-step-label">Frequência</span>
          </div>

          <div className={`wizard-header-step ${step >= 3 ? (step > 3 ? 'completed' : 'active') : ''}`}>
            <div className="wizard-step-circle">
              {step > 3 ? <Check size={16} /> : '3'}
            </div>
            <span className="wizard-step-label">Pagamento</span>
          </div>
        </div>

        {/* CARTÃO CENTRAL DO WIZARD */}
        <div className="wizard-card">
          <button className="btn-secondary" onClick={onClose} style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 16px', fontSize: '0.85rem' }}>
            <ArrowLeft size={14} />
            <span>Desistir da Assinatura</span>
          </button>

          {/* PASSO 1: PRODUTO E QUANTIDADE */}
          {step === 1 && (
            <div>
              <h2 style={{ color: 'var(--teal)', fontSize: '1.6rem', marginBottom: '25px' }}>PASSO 1: CONFIRME A QUANTIDADE</h2>
              
              <div style={{ display: 'flex', gap: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '25px', marginBottom: '25px' }}>
                {product.foto_url && (
                  <img 
                    src={product.foto_url} 
                    alt={product.nome} 
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} 
                  />
                )}
                <div>
                  <h4 style={{ fontSize: '1.2rem' }}>{product.nome}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2px' }}>Marca: {product.marca}</p>
                  <p style={{ fontWeight: 'bold', color: 'var(--teal)', marginTop: '6px' }}>
                    {formatPrice(precoComDesconto)} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>cada (15% Off de assinatura)</span>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
                <span style={{ fontWeight: 'bold' }}>Quantidade de Pacotes:</span>
                <div style={{ display: 'flex', alignItems: 'center', border: '2px solid var(--border-color)', borderRadius: '30px', overflow: 'hidden', background: 'var(--bg-input)' }}>
                  <button type="button" onClick={() => setQuantidade(Math.max(1, quantidade - 1))} style={{ background: 'none', border: 'none', width: '35px', height: '35px', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
                  <span style={{ width: '30px', textAlign: 'center', fontWeight: 'bold' }}>{quantidade}</span>
                  <button type="button" onClick={() => setQuantidade(quantidade + 1)} style={{ background: 'none', border: 'none', width: '35px', height: '35px', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '25px' }}>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Custo Recorrente Estimado:</span>
                  <p style={{ fontSize: '1.6rem', fontWeight: 'bold', color: 'var(--teal)' }}>{formatPrice(totalRecorrente)}</p>
                </div>
                <button type="button" className="btn-primary" onClick={() => setStep(2)}>
                  <span>Frequência</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* PASSO 2: FREQUÊNCIA DE ENTREGA */}
          {step === 2 && (
            <div>
              <h2 style={{ color: 'var(--teal)', fontSize: '1.6rem', marginBottom: '10px' }}>PASSO 2: FREQUÊNCIA DE ENTREGA</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '30px' }}>Com que frequência você deseja receber a ração em sua casa automaticamente?</p>

              <div className="frequency-choices-row">
                <div className={`frequency-choice-card ${frequencia === 15 ? 'active' : ''}`} onClick={() => setFrequencia(15)}>
                  <span className="days-label">15 dias</span>
                  <span style={{ fontSize: '0.8rem' }}>Ideal para potes menores</span>
                </div>
                <div className={`frequency-choice-card ${frequencia === 30 ? 'active' : ''}`} onClick={() => setFrequencia(30)}>
                  <span className="days-label">30 dias</span>
                  <span style={{ fontSize: '0.8rem' }}>Recomendado (Mensal)</span>
                </div>
                <div className={`frequency-choice-card ${frequencia === 60 ? 'active' : ''}`} onClick={() => setFrequencia(60)}>
                  <span className="days-label">60 dias</span>
                  <span style={{ fontSize: '0.8rem' }}>Para cães de porte micro</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '45px', borderTop: '1px solid var(--border-color)', paddingTop: '25px' }}>
                <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                  Voltar
                </button>
                <button type="button" className="btn-primary" onClick={() => setStep(3)}>
                  <span>Dados e Pagamento</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* PASSO 3: ENDEREÇO VIA VIACEP E PAGAMENTO VIA MERCADO PAGO */}
          {step === 3 && (
            <form onSubmit={handleSubscribeSubmit}>
              <h2 style={{ color: 'var(--teal)', fontSize: '1.6rem', marginBottom: '25px' }}>PASSO 3: ENDEREÇO & PAGAMENTO</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px', textAlign: 'left' }}>
                {/* DADOS CADASTRAIS */}
                <div style={{ gridColumn: 'span 2' }}>
                  <h4 style={{ color: 'var(--teal)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '15px' }}>Dados Pessoais</h4>
                </div>
                
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Nome Completo *</label>
                  <input type="text" placeholder="Nome do proprietário" required value={nome} onChange={(e) => setNome(e.target.value)} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>
                
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>E-mail *</label>
                  <input type="email" placeholder="nome@provedor.com" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>WhatsApp *</label>
                  <input type="text" placeholder="(11) 99999-9999" required value={telefone} onChange={handlePhoneMask} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    CEP * {cepLoading && <Loader2 size={12} className="spinner" style={{ border: 'none' }} />}
                  </label>
                  <input type="text" placeholder="00000-000" required value={cep} onChange={handleCepChange} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                {/* DADOS DE FRETE PREENCHIDOS VIA VIACEP */}
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Rua/Avenida *</label>
                  <input type="text" placeholder="Preenchimento automático por CEP" required value={logradouro} onChange={(e) => setLogradouro(e.target.value)} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Número da Residência *</label>
                  <input type="text" placeholder="Ex: 104" required value={numero} onChange={(e) => setNumero(e.target.value)} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Bairro *</label>
                  <input type="text" required value={bairro} onChange={(e) => setBairro(e.target.value)} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                {/* DADOS DE PAGAMENTO MERCADO PAGO RECORRENTE */}
                <div style={{ gridColumn: 'span 2', marginTop: '20px' }}>
                  <h4 style={{ color: 'var(--teal)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '15px' }}>Dados do Cartão (Mercado Pago Subscriptions API)</h4>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Número do Cartão de Crédito *</label>
                  <input type="text" placeholder="0000 0000 0000 0000 (Use cartão de testes MP)" required value={cardNumber} onChange={handleCardMask} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Vencimento (MM/AA) *</label>
                  <input type="text" placeholder="12/28" required value={cardExpiry} onChange={handleExpiryMask} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Cód. Segurança (CVV) *</label>
                  <input type="password" placeholder="123" required value={cardCvv} onChange={(e) => setCardCvv(e.target.value.slice(0, 3))} style={{ width: '100%', padding: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                </div>
              </div>

              <div style={{ padding: '15px', backgroundColor: 'rgba(76, 175, 80, 0.1)', border: '1px solid var(--success)', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '25px', textAlign: 'left' }}>
                💚 <strong>Selo de Economia:</strong> Você está prestes a assinar um pacote de entrega a cada <strong>{frequencia} dias</strong>. O valor de <strong>{formatPrice(totalRecorrente)}</strong> será cobrado recorrentemente pelo Mercado Pago apenas na data do envio.
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '25px' }}>
                <button type="button" className="btn-secondary" onClick={() => setStep(2)} disabled={submitting}>
                  Voltar
                </button>
                <button type="submit" className="btn-primary" disabled={submitting} style={{ background: 'var(--yellow-gradient)', color: '#5d4037' }}>
                  <CreditCard size={18} />
                  <span>{submitting ? 'Autorizando...' : 'Confirmar e Assinar'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
