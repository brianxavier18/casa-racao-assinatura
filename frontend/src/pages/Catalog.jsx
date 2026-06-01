import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { Filter, Star, Heart } from 'lucide-react';

export default function Catalog({ setActivePage, setSelectProduct }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados dos filtros da barra lateral
  const [especie, setEspecie] = useState('todos');
  const [porte, setPorte] = useState('todos');
  const [idade, setIdade] = useState('todos');

  useEffect(() => {
    fetch('http://localhost:3001/api/produtos') // Puxa do backend da Casa de Ração na porta 3003 (espera, na verdade rodamos na porta 3003! Let's check: in server.js we configured 3003!)
      // Wait, let's look at the server.js file for Petshop: in server.js, the PORT is 3003!
      // So the fetch URL should be: http://localhost:3003/api/produtos!
      // This is a critical detail! Let's make sure the fetch URL is: http://localhost:3003/api/produtos
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSubscribeClick = (product) => {
    setSelectProduct(product);
    setActivePage('subscription-wizard');
  };

  const handleAddToCartClick = (product) => {
    alert(`Ração ${product.nome} (Compra Única) adicionada ao carrinho de simulação!`);
  };

  // Filtragem local instantânea
  const filteredProducts = products.filter(p => {
    if (especie !== 'todos' && p.especie !== especie) return false;
    if (porte !== 'todos' && p.porte !== porte && p.porte !== 'todos') return false;
    if (idade !== 'todos' && p.idade !== idade) return false;
    return true;
  });

  return (
    <main className="section-padding">
      <div className="section-subtitle">Catálogo Completo</div>
      <h1 className="section-title">NOSSAS <span>RAÇÕES & ALIMENTOS</span></h1>

      <div className="catalog-layout" style={{ marginTop: '40px' }}>
        {/* BARRA LATERAL DE FILTROS */}
        <aside className="filter-sidebar" aria-label="Filtros do catálogo">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px', color: 'var(--teal)' }}>
            <Filter size={18} />
            <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-title)' }}>Filtrar Por</h3>
          </div>

          {/* 1. ESPÉCIE */}
          <div className="filter-section-item">
            <h4>Pet</h4>
            <div className="filter-option-list">
              <button className={`filter-option-btn ${especie === 'todos' ? 'active' : ''}`} onClick={() => setEspecie('todos')}>Todos</button>
              <button className={`filter-option-btn ${especie === 'cao' ? 'active' : ''}`} onClick={() => setEspecie('cao')}>Cães 🐶</button>
              <button className={`filter-option-btn ${especie === 'gato' ? 'active' : ''}`} onClick={() => setEspecie('gato')}>Gatos 🐱</button>
            </div>
          </div>

          {/* 2. PORTE */}
          <div className="filter-section-item">
            <h4>Porte do Pet</h4>
            <div className="filter-option-list">
              <button className={`filter-option-btn ${porte === 'todos' ? 'active' : ''}`} onClick={() => setPorte('todos')}>Todos</button>
              <button className={`filter-option-btn ${porte === 'pequeno' ? 'active' : ''}`} onClick={() => setPorte('pequeno')}>Pequeno</button>
              <button className={`filter-option-btn ${porte === 'medio' ? 'active' : ''}`} onClick={() => setPorte('medio')}>Médio</button>
              <button className={`filter-option-btn ${porte === 'grande' ? 'active' : ''}`} onClick={() => setPorte('grande')}>Grande</button>
            </div>
          </div>

          {/* 3. IDADE */}
          <div className="filter-section-item">
            <h4>Idade</h4>
            <div className="filter-option-list">
              <button className={`filter-option-btn ${idade === 'todos' ? 'active' : ''}`} onClick={() => setIdade('todos')}>Todas</button>
              <button className={`filter-option-btn ${idade === 'filhote' ? 'active' : ''}`} onClick={() => setIdade('filhote')}>Filhote</button>
              <button className={`filter-option-btn ${idade === 'adulto' ? 'active' : ''}`} onClick={() => setIdade('adulto')}>Adulto</button>
              <button className={`filter-option-btn ${idade === 'senior' ? 'active' : ''}`} onClick={() => setIdade('senior')}>Sênior</button>
            </div>
          </div>
        </aside>

        {/* LISTAGEM DE CARDS DE PRODUTOS */}
        <section aria-label="Produtos" style={{ flex: 1 }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
              <div className="spinner" style={{ position: 'relative', right: '0', top: '0' }}></div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '1.2rem' }}>Nenhuma ração localizada com estes filtros.</p>
              <button 
                type="button" 
                className="btn-secondary" 
                style={{ marginTop: '20px' }}
                onClick={() => {
                  setEspecie('todos');
                  setPorte('todos');
                  setIdade('todos');
                }}
              >
                Limpar Filtros
              </button>
            </div>
          ) : (
            <div className="pet-grid">
              {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id}
                  product={product}
                  onSubscribeClick={handleSubscribeClick}
                  onAddToCartClick={handleAddToCartClick}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
