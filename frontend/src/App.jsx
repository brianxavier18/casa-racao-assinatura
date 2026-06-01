import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';

// Import de Páginas
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import SubscriptionWizard from './pages/SubscriptionWizard';
import SubscriberArea from './pages/SubscriberArea';

export default function App() {
  // ESTADOS GLOBAIS DE ROTEAMENTO SPA
  const [activePage, setActivePage] = useState('home');
  
  // ESTADOS COORDENADORES DO CLUBE DE ASSINATURA
  const [selectProduct, setSelectProduct] = useState(null);
  const [prefilledEmail, setPrefilledEmail] = useState('');

  // Callback disparado quando o wizard de assinatura é concluído com sucesso
  const handleSubscriptionSuccess = (email) => {
    setPrefilledEmail(email);
    setActivePage('subscriber-area'); // Direciona para o painel de gestão do cliente
  };

  return (
    <>
      <Header 
        activePage={activePage} 
        setActivePage={setActivePage} 
      />

      {/* ROTEADOR DE ABAS PETCLUB */}
      {activePage === 'home' && (
        <Home 
          setActivePage={setActivePage}
        />
      )}

      {activePage === 'catalog' && (
        <Catalog 
          setActivePage={setActivePage}
          setSelectProduct={setSelectProduct}
        />
      )}

      {activePage === 'subscription-wizard' && selectProduct && (
        <SubscriptionWizard 
          product={selectProduct}
          onSubscriptionSuccess={handleSubscriptionSuccess}
          onClose={() => setActivePage('catalog')}
        />
      )}

      {activePage === 'subscriber-area' && (
        <SubscriberArea 
          prefilledEmail={prefilledEmail}
        />
      )}

      <Footer />
    </>
  );
}
