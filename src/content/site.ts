// Todos os textos do site. Edite aqui, não nos componentes.

export const contato = {
  whatsapp: "https://wa.me/5551992302215?text=" + encodeURIComponent("Olá, Puna! Vim pelo site e quero conversar sobre a minha marca."),
  email: "mailto:atendimento@punastudios.com",
  instagram: "https://www.instagram.com/punastudios/",
};

export const nav = [
  { href: "#cardapio", label: "Cardápio" },
  { href: "#clientes", label: "Clientes" },
  { href: "#contato", label: "Contato" },
];

export const faixa = ["Branding", "Conteúdo", "Performance", "Planejamento"];

/*
  Sequência fixada (inspirada em vídeo de cozinha): frase datilografada, palavra escrita à mão, frase, palavra...
  `video` é a filmagem atrás da frase (trechos de 4s dos brutos dos clientes, em /public/midia).
  `luz` é a cor que tinge o vídeo e aparece sozinha enquanto ele carrega. `foco` posiciona o recorte (object-position).
*/
export const sequencia = [
  { tipo: "frase", texto: "antes de virar marca,", luz: "ambar", video: "tempero", foco: "50% 35%" },
  { tipo: "palavra", texto: "Ideia" },
  { tipo: "frase", texto: "passa pelo fogo,", luz: "brasa", video: "chapa", foco: "50% 40%" },
  { tipo: "palavra", texto: "Fogo" },
  { tipo: "frase", texto: "ganha a rua,", luz: "rua", video: "evento", foco: "50% 45%" },
  { tipo: "palavra", texto: "Rua" },
  { tipo: "frase", texto: "e aí vira nome.", luz: "ambar", video: "burger", foco: "30% 25%" },
  { tipo: "palavra", texto: "Marca" },
] as const;

export const manifesto = {
  titulo: ["Acabamento", "de estúdio."],
  mao: "atitude de rua.",
  texto:
    "A Puna é um estúdio criativo de Porto Alegre. Marca, conteúdo e performance para negócio de verdade: barbearia, café, hamburgueria, time, evento. Capricho de cozinha estrelada, pé no chão da esquina.",
};

export const servicos = [
  { nome: "Branding", frase: "Cara própria, do logo ao tom de voz.", itens: ["Posicionamento", "Identidade visual", "Tom de voz"] },
  { nome: "Conteúdo", frase: "Vídeo e social com gente de verdade.", itens: ["Reels e vídeo", "Social media", "Design"] },
  { nome: "Performance", frase: "Atenção que vira resultado.", itens: ["Mídia paga", "Funil e CRM", "Relatórios"] },
  { nome: "Planejamento", frase: "O mapa antes do movimento.", itens: ["Diagnóstico", "Benchmarking", "Playbooks"] },
] as const;

// TODO antes de publicar: confirmar com cada cliente se o nome pode aparecer no site.
// `area` é o segmento do cliente. `foto` (opcional) aparece no flipbook. `slug` reserva o endereço da página de cada cliente (ex.: /clientes/fr-consorcio).
export const clientes = [
  { cliente: "FR Consórcio", slug: "fr-consorcio", area: "Consórcio" },
  { cliente: "Casamentos", slug: "casamentos", area: "Eventos" },
  { cliente: "Brasamind", slug: "brasamind", area: "Evento de networking", foto: "/midia/cliente-brasamind.webp" },
  { cliente: "AXEN Gestão", slug: "axen-gestao", area: "Contabilidade", foto: "/midia/cliente-axen-gestao.webp" },
  { cliente: "Bravos", slug: "bravos", area: "Futebol americano", foto: "/midia/cliente-bravos.webp" },
  { cliente: "Paloma Ferreira", slug: "paloma-ferreira", area: "Marca pessoal" },
  { cliente: "Brasa Nobre", slug: "brasa-nobre", area: "Hamburgueria", foto: "/midia/cliente-brasa-nobre.webp" },
  { cliente: "The Bronx", slug: "the-bronx", area: "Barbearia" },
  { cliente: "Bux Coffee", slug: "bux-coffee", area: "Cafeteria" },
] as const;
