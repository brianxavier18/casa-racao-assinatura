import React from 'react';

export default function Header({ activePage, setActivePage }) {
  return (
    <header>
      <div className="logo-container" onClick={() => setActivePage('home')}>
        <span className="logo-icon">🐶</span>
        <span className="logo-text">PETCLUB</span>
      </div>

      <nav aria-label="Navegação da Loja">
        <button 
          className={activePage === 'home' ? 'active' : ''} 
          onClick={() => setActivePage('home')}
        >
          Home
        </button>
        <button 
          className={activePage === 'catalog' ? 'active' : ''} 
          onClick={() => setActivePage('catalog')}
        >
          Nossas Rações
        </button>
        <button 
          className={activePage === 'subscriber-area' ? 'active' : ''} 
          onClick={() => setActivePage('subscriber-area')}
        >
          Área do Assinante
        </button>
      </nav>

      <button className="btn-nav-action" onClick={() => setActivePage('catalog')}>
        Clube de Assinaturas
      </button>
    </header>
  );
}
