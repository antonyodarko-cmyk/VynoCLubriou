export const site = {
  name: "VYNO Club",
  tagline: "Sua fonte mais barata de Fortaleza",
  description: "Vendemos no atacado e varejo",
  aviso: "Entrega rápida em Fortaleza · Pedido fechado no WhatsApp",
  whatsapp: "558592226376",                 // WhatsApp do dono (DDI+DDD+número)
  city: "Fortaleza",
  warranty: "24 horas",
  endereco: "Na região de Cajazeiras",
  horario: "Segunda a Domingo, 8h às 0h",
  payment: "Pix, dinheiro ou cartão na entrega.",
  ageGate: true,                            // false = desliga o aviso de maioridade
  idadeTexto: "O conteúdo desta loja é destinado apenas a maiores de idade.",
  notice: "Venda proibida para menores de 18 anos.",
  url: "https://www.vynoclub.shop",         // endereço real do site (usado pelo Google e nas prévias de link)
  // O que aparece no Google (título azul e descrição cinza). Título: até ~60 letras. Descrição: até ~155.
  seoTitle: "VYNO Club — Disposable Pods com entrega em Fortaleza",
  seoDescription: "Peça online e receba em casa em Fortaleza. Produtos de marca, Pix na hora e pedido finalizado no WhatsApp. Venda proibida para menores de 18.",
};
export const wa = (t = "Olá! Vim pelo site.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
