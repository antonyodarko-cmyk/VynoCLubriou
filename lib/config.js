export const site = {
  name: "Minha Loja",
  tagline: "Escolha, peça e receba em casa.",
  description: "Monte seu pedido aqui e finalize direto no WhatsApp.",
  aviso: "Entrega rápida em Fortaleza · Pedido fechado no WhatsApp",
  whatsapp: "558592226376",                 // WhatsApp do dono (DDI+DDD+número)
  city: "Fortaleza",
  warranty: "24 horas",
  endereco: "Rua Exemplo, 123 — Fortaleza/CE",
  horario: "Seg a Sáb, 9h às 19h",
  payment: "Pix, dinheiro ou cartão na entrega.",
  ageGate: true,                            // false = desliga o aviso de maioridade
  idadeTexto: "O conteúdo desta loja é destinado apenas a maiores de idade.",
  notice: "Venda proibida para menores de 18 anos.",
  url: "https://minha-loja.vercel.app",
};
export const wa = (t = "Olá! Vim pelo site.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
