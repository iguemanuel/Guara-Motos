export interface MockReview {
  author: string
  text: string
}

// Avaliações ilustrativas (mockadas a pedido do cliente) — trocar pelas
// avaliações reais do Google assim que a loja tiver um volume razoável.
export const mockReviews: MockReview[] = [
  {
    author: 'Rafael M.',
    text: 'Comprei minha moto lá e o atendimento foi excelente do início ao fim. Documentação toda em dia, sem enrolação.',
  },
  {
    author: 'Juliana S.',
    text: 'Levei minha moto pra revisão e o serviço ficou impecável. Equipe atenciosa e preço justo.',
  },
  {
    author: 'Diego A.',
    text: 'Melhor loja de motos novas e seminovas de Guarapuava. Negociação direta, sem intermediário, exatamente como prometido.',
  },
  {
    author: 'Camila R.',
    text: 'Fiz a troca de óleo e suspensão, moto saiu andando muito melhor. Recomendo demais.',
  },
]
