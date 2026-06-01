import React, { useState, useEffect } from 'react';
import { ShieldCheck, Mail, Calendar, AlertTriangle, Play, Pause, XCircle, Package, Truck, CheckCircle2, User, Phone, MapPin } from 'lucide-react';

export default function SubscriberArea({ prefilledEmail }) {
  const [email, setEmail] = useState(prefilledEmail || '');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(null);

  // Dados do Perfil Assinante
  const [cliente, setCliente] = useState(null);
  const [assinaturas, setAssinaturas] = useState([]);
  const [entregas, setEntregas] = useState([]);

  // Efeito inicial se houver e-mail pré-preenchido vindo do Wizard com sucesso
  useEffect(() => {
    if (prefilledEmail) {
      fetchSubscriberProfile(prefilledEmail);
    }
  }, [prefilledEmail]);

  const fetchSubscriberProfile = async (searchEmail, isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:3003/api/assinaturas/perfil/${encodeURIComponent(searchEmail.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Assinante não encontrado.');
      }

      setCliente(data.cliente);
      setAssinaturas(data.assinaturas);
      setEntregas(data.entregas);
      setSearched(true);
    } catch (err) {
      console.error(err);
      if (!isSilent) setError(err.message);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    fetchSubscriberProfile(email);
  };

  const handlePause = async (id) => {
    if (!confirm('Deseja realmente pausar esta assinatura por 30 dias? O próximo envio será adiado.')) return;
    try {
      const res = await fetch(`http://localhost:3003/api/assinaturas/${id}/pausar`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchSubscriberProfile(email, true); // Atualiza os dados de forma silenciosa
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResume = async (id) => {
    try {
      const res = await fetch(`http://localhost:3003/api/assinaturas/${id}/reativar`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchSubscriberProfile(email, true);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Tem certeza de que deseja cancelar esta assinatura recorrente? Todos os seus 15% de descontos no frete grátis serão desativados.')) return;
    try {
      const res = await fetch(`http://localhost:3003/api/assinaturas/${id}/cancelar`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchSubscriberProfile(email, true);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReschedule = async (id) => {
    const dataAmanha = new Date();
    dataAmanha.setDate(dataAmanha.getDate() + 5); // Adia por 5 dias para simulação
    const novaDataStr = dataAmanha.toISOString().split('T')[0];

    if (!confirm(`Deseja reagendar o próximo envio para ${novaDataStr}?`)) return;

    try {
      const res = await fetch(`http://localhost:3003/api/assinaturas/${id}/reagendar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nova_data: novaDataStr })
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchSubscriberProfile(email, true);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (value) => {
    return parseFloat(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('pt-BR', options);
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'ativo': return 'Assinatura Ativa';
      case 'pausado': return 'Pausado por 1 Mês';
      case 'cancelado': return 'Plano Cancelado';
      default: return status;
    }
  };

  return (
    <main className="section-padding">
      <div className="section-subtitle">Gestão do Clube</div>
      <h1 className="section-title">PAINEL DO <span>ASSINANTE PETCLUB</span></h1>

      <div style={{ maxWidth: '900px', margin: '40px auto 0 auto' }}>
        
        {/* BUSCA DE ASSINANTE POR E-MAIL */}
        <div className="subscriber-dashboard-card" style={{ maxWidth: '500px', margin: '0 auto 40px auto', padding: '20px', borderTop: '4px solid var(--teal)' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="email" 
              placeholder="Digite o e-mail cadastrado (ex: cliente@petlove.com.br)" 
              value={email}
              onChange={handleInputChange}
              style={{ flex: 1, padding: '10px', fontSize: '1rem' }}
              required
            />
            <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }} disabled={loading}>
              Consultar
            </button>
          </form>
          
          {error && (
            <p style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '10px', textAlign: 'center', fontWeight: 'bold' }}>
              ⚠️ {error}
            </p>
          )}
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', margin: '50px 0' }}>
            <div className="spinner" style={{ position: 'relative', right: '0', top: '0' }}></div>
          </div>
        )}

        {/* DETALHES DE ASSINATURAS RETORNADAS */}
        {searched && cliente && (
          <div className="subscriber-grid" style={{ animation: 'fadeInUp 0.5s' }}>
            {/* COLUNA ESQUERDA: ASSINATURAS ATIVAS */}
            <section aria-label="Suas Assinaturas">
              <h3 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px', color: 'var(--text-dark)' }}>
                Seus Planos Recorrentes
              </h3>

              {assinaturas.length === 0 ? (
                <div className="subscriber-dashboard-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p>Você não possui assinaturas de rações ativas neste e-mail.</p>
                </div>
              ) : (
                assinaturas.map((sub) => (
                  <div key={sub.id} className="subscriber-dashboard-card" style={{ borderLeft: '4px solid var(--teal)' }}>
                    <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
                      <span className={`subscriber-status-badge ${sub.status}`}>
                        {getStatusLabel(sub.status)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                      {sub.produto_foto_url && (
                        <img 
                          src={sub.produto_foto_url} 
                          alt={sub.produto_nome} 
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} 
                        />
                      )}
                      <div>
                        <strong style={{ fontSize: '1.1rem' }}>{sub.produto_nome}</strong>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Quantidade: {sub.quantidade} pacote(s) &bull; Marca: {sub.produto_marca}</p>
                        <p style={{ color: 'var(--teal)', fontWeight: 'bold', fontSize: '1.15rem', marginTop: '4px' }}>
                          {formatPrice(sub.valor_recorrente)} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>recorrente</span>
                        </p>
                      </div>
                    </div>

                    <div style={{ marginTop: '20px', padding: '12px', background: 'var(--bg-input)', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--text-dark)' }}>
                      📅 <strong>Frequência:</strong> A cada {sub.frequencia_dias} dias &bull; 
                      <strong> Próximo Envio:</strong> {formatDate(sub.proxima_entrega)}
                    </div>

                    {/* BOTÕES DE GESTÃO DA RECORRÊNCIA */}
                    {sub.status !== 'cancelado' && (
                      <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
                        {sub.status === 'ativo' ? (
                          <button 
                            className="btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--yellow)', color: 'var(--yellow-hover)', display: 'flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => handlePause(sub.id)}
                          >
                            <Pause size={12} />
                            <span>Pausar 1 Mês</span>
                          </button>
                        ) : (
                          <button 
                            className="btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => handleResume(sub.id)}
                          >
                            <Play size={12} />
                            <span>Reativar</span>
                          </button>
                        )}

                        <button 
                          className="btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => handleReschedule(sub.id)}
                        >
                          <Calendar size={12} />
                          <span>Adiar Envio (+5d)</span>
                        </button>

                        <button 
                          className="btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--error)', color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => handleCancel(sub.id)}
                        >
                          <XCircle size={12} />
                          <span>Cancelar</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </section>

            {/* COLUNA DIREITA: RASTREIO E HISTÓRICO DE ENTREGAS */}
            <section aria-label="Histórico de Entregas">
              <h3 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px', color: 'var(--text-dark)' }}>
                🚚 Rastreamento de Encomendas
              </h3>

              {entregas.length === 0 ? (
                <div className="subscriber-dashboard-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p>Nenhuma entrega registrada para a assinatura.</p>
                </div>
              ) : (
                <div className="freight-timeline">
                  {entregas.map((ent) => (
                    <div key={ent.id} className="freight-timeline-item">
                      <div className={`freight-timeline-dot ${ent.status_entrega === 'entregue' ? 'completed' : ''}`}></div>
                      
                      <div className="subscriber-dashboard-card" style={{ padding: '20px', marginBottom: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.95rem' }}>{ent.produto_nome}</strong>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 'bold', 
                            padding: '3px 8px', 
                            borderRadius: '10px',
                            backgroundColor: ent.status_entrega === 'entregue' ? 'rgba(76, 175, 80, 0.15)' : 'rgba(46, 196, 182, 0.15)',
                            color: ent.status_entrega === 'entregue' ? 'var(--success)' : 'var(--teal)' 
                          }}>
                            {ent.status_entrega.toUpperCase()}
                          </span>
                        </div>
                        
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                          Processamento de envio: {formatDate(ent.data_envio)}
                        </p>
                        {ent.codigo_rastreio && (
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-dark)', marginTop: '4px', fontFamily: 'monospace' }}>
                            Código Rastreio: {ent.codigo_rastreio}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ESTADO VAZIO INICIAL */}
        {!searched && !loading && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)', background: 'var(--bg-card)', border: '1px dashed var(--border-color)', borderRadius: '16px' }}>
            <Mail size={48} style={{ margin: '0 auto 20px auto', opacity: 0.4, color: 'var(--teal)' }} />
            <h3>Digite seu e-mail para carregar seu Clube</h3>
            <p style={{ marginTop: '10px', fontSize: '0.95rem', maxWidth: '600px', margin: '10px auto 0 auto', lineHeight: '1.5' }}>
              Nosso sistema buscará todas as suas recorrências de rações ativas registradas via Mercado Pago e listará o rastreamento das suas próximas sacas de ração!
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--yellow-hover)', fontWeight: 'bold', marginTop: '10px' }}>
              💡 Para testar agora sem criar um novo plano, consulte o e-mail: `cliente@petlove.com.br`
            </p>
          </div>
        )}

      </div>
    </main>
  );
}
