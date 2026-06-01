import React from 'react';
import { ShieldCheck, Heart, Sparkles, Check, ArrowRight, Award, Gift, Calendar } from 'lucide-react';

export default function Home({ setActivePage }) {
  return (
    <main>
      {/* 1. SEÇÃO HERO PIRE - PROPÓSITO PET */}
      <section className="hero">
        <div className="hero-content">
          <h1>RAÇÃO FRESQUINHA E <span>PREÇO BAIXO</span> SEMPRE</h1>
          <p>Assine a pet food favorita do seu melhor amigo com 15% de desconto fixo, entrega grátis e programada direto na sua despensa.</p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
            <button className="btn-primary large" onClick={() => setActivePage('catalog')}>
              <span>Ver Rações</span>
              <ArrowRight size={20} />
            </button>
            <button className="btn-secondary" onClick={() => setActivePage('subscriber-area')} style={{ borderSize: '2px', padding: '12px 30px' }}>
              Minha Assinatura
            </button>
          </div>
        </div>
      </section>

      {/* 2. TRÊS BENEFÍCIOS DESTACADOS */}
      <section className="section-padding" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-color)' }}>
        <div className="section-subtitle">Vantagens do Clube PetClub</div>
        <h2 className="section-title" style={{ textAlign: 'center' }}>POR QUE FAZER PARTE DO <span>NOSSO CLUBE</span>?</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', marginTop: '40px' }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ color: 'var(--teal)', marginBottom: '15px', display: 'flex', justifyContent: 'center' }}>
              <Award size={40} />
            </div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '10px', color: 'var(--text-dark)' }}>15% de Desconto Fixo</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>Esqueça preços cheios. Todas as entregas recorrentes do seu plano de ração saem com 15% de desconto garantido.</p>
          </div>

          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ color: 'var(--teal)', marginBottom: '15px', display: 'flex', justifyContent: 'center' }}>
              <Gift size={40} />
            </div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '10px', color: 'var(--text-dark)' }}>Entrega Grátis Programada</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>Selecione a frequência de entrega (15, 30 ou 60 dias) e nós entregamos em domicílio com frete 100% gratuito.</p>
          </div>

          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ color: 'var(--teal)', marginBottom: '15px', display: 'flex', justifyContent: 'center' }}>
              <Calendar size={40} />
            </div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '10px', color: 'var(--text-dark)' }}>Despreocupe-se de Vez</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>Nunca mais passe pelo susto de ver o pote de ração do seu pet vazio no meio da noite. Nós cuidamos do reabastecimento.</p>
          </div>
        </div>
      </section>

      {/* 3. CARDS DE COMPARAÇÃO DE PLANOS (MENSAL VS ANUAL CLUBE) */}
      <section className="section-padding">
        <div className="section-subtitle">Escolha o seu Ritmo</div>
        <h2 className="section-title" style={{ textAlign: 'center' }}>MENSAL VS <span>ANUAL PREMIUM</span></h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
          Compare as opções de clube de benefícios do PetClub e escolha a melhor cobertura de mimos para o seu companheiro.
        </p>

        <div className="pricing-compare-grid">
          {/* Card Mensal */}
          <div className="pricing-card">
            <h3>Clube Mensal</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Ideal para quem quer apenas a ração garantida.</p>
            <div className="pricing-price">
              -15% <span>/ em rações</span>
            </div>
            
            <ul className="pricing-features">
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Rações com 15% de desconto fixo</span>
              </li>
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Frete grátis programado</span>
              </li>
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Modifique ou cancele quando quiser</span>
              </li>
            </ul>

            <button className="btn-secondary" style={{ width: '100%' }} onClick={() => setActivePage('catalog')}>
              Selecionar Rações
            </button>
          </div>

          {/* Card Anual */}
          <div className="pricing-card premium">
            <span className="pricing-badge">Mais Popular &bull; Mimos</span>
            <h3>Clube Anual Premium</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Para quem quer mimos extras e suporte completo.</p>
            <div className="pricing-price">
              -15% <span style={{ fontSize: '0.85rem' }}>+ Mimos Mensais</span>
            </div>
            
            <ul className="pricing-features">
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Rações com 15% de desconto fixo</span>
              </li>
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Frete grátis programado</span>
              </li>
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span><strong>Brindes inclusos</strong> (brinquedos e petiscos)</span>
              </li>
              <li>
                <Check size={16} style={{ color: 'var(--teal)' }} />
                <span>Suporte Veterinário Básico via Chat</span>
              </li>
            </ul>

            <button className="btn-primary" style={{ width: '100%' }} onClick={() => setActivePage('catalog')}>
              Assinar Premium
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
