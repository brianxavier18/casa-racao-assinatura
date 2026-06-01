import React from 'react';

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-col">
          <h4>PetClub Clube</h4>
          <p>Oferecemos o que há de melhor em pet food premium para o seu melhor amigo. Assine, economize 15% em todas as entregas e garanta que a ração dele nunca falte na despensa!</p>
        </div>

        <div className="footer-col">
          <h4>ATENDIMENTO DA LOJA</h4>
          <p>Segunda a Sexta: 09h às 19h</p>
          <p>Sábados: 09h às 16h</p>
          <p>Fale Conosco: (11) 4004-8965</p>
        </div>

        <div className="footer-col">
          <h4>NOSSO ENDEREÇO</h4>
          <p>📍 Av. Brigadeiro Faria Lima, 3064 - Itaim Bibi</p>
          <p>São Paulo - SP, CEP: 04538-132</p>
          <p>📧 contato@petclub.com.br</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2026 PetClub S.A. CNPJ 12.345.678/0001-90. Preços e condições exclusivos para assinaturas no site.</p>
      </div>
    </footer>
  );
}
