import React, { useState } from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function ProductCard({ product, onSubscribeClick, onAddToCartClick }) {
  const {
    id,
    nome,
    descricao,
    preco_unitario,
    marca,
    foto_url,
    is_assinatura_elegivel
  } = product;

  // Estado do alternador: 'single' (Compra única) ou 'subscribe' (Assinatura)
  const [purchaseMode, setPurchaseMode] = useState(is_assinatura_elegivel ? 'subscribe' : 'single');

  // Valores calculados
  const precoOriginal = parseFloat(preco_unitario);
  const precoAssinatura = precoOriginal * 0.85; // 15% de desconto

  const formatPrice = (value) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleAction = () => {
    if (purchaseMode === 'subscribe') {
      onSubscribeClick(product);
    } else {
      onAddToCartClick(product);
    }
  };

  return (
    <article className="product-card">
      {is_assinatura_elegivel && purchaseMode === 'subscribe' && (
        <span className="product-badge-discount">Assine e Economize &bull; 15% OFF</span>
      )}

      {foto_url && (
        <div className="product-img-box">
          <img 
            src={foto_url} 
            alt={nome} 
            className="product-img"
            loading="lazy"
          />
        </div>
      )}

      <span className="product-brand">{marca}</span>
      <h3>{nome}</h3>
      <p className="desc">{descricao}</p>

      {/* ALTERNADOR INTERATIVO COMPRA ÚNICA VS ASSINATURA */}
      {is_assinatura_elegivel && (
        <div className="purchase-toggle-container" role="radiogroup" aria-label="Opções de Compra">
          <button
            type="button"
            role="radio"
            aria-checked={purchaseMode === 'single'}
            className={`purchase-toggle-btn ${purchaseMode === 'single' ? 'active' : ''}`}
            onClick={() => setPurchaseMode('single')}
          >
            Compra Única
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={purchaseMode === 'subscribe'}
            className={`purchase-toggle-btn ${purchaseMode === 'subscribe' ? 'active subscribe' : ''}`}
            onClick={() => setPurchaseMode('subscribe')}
          >
            Assinar e Poupar
          </button>
        </div>
      )}

      <div className="product-card-footer">
        <div className="price-box">
          <span className="mode">
            {purchaseMode === 'subscribe' ? 'Recorrência mensal' : 'Preço avulso'}
          </span>
          <span className={`value ${purchaseMode === 'subscribe' ? 'teal' : ''}`}>
            {purchaseMode === 'subscribe' 
              ? formatPrice(precoAssinatura) 
              : formatPrice(precoOriginal)
            }
          </span>
        </div>

        {purchaseMode === 'subscribe' ? (
          <button 
            type="button" 
            className="btn-primary" 
            style={{ padding: '8px 15px', fontSize: '0.8rem' }}
            onClick={handleAction}
          >
            <span>Assinar</span>
            <ArrowRight size={14} />
          </button>
        ) : (
          <button 
            type="button" 
            className="btn-secondary" 
            style={{ padding: '8px 15px', fontSize: '0.8rem', borderColor: 'var(--text-dark)', color: 'var(--text-dark)' }}
            onClick={handleAction}
          >
            <ShoppingBag size={14} />
            <span style={{ marginLeft: '4px' }}>Comprar</span>
          </button>
        )}
      </div>
    </article>
  );
}
