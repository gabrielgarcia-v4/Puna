// Todos os textos do site. Edite aqui, não nos componentes.

export const contato = {
  whatsapp: "https://wa.me/5551992302215?text=" + encodeURIComponent("Olá, Puna! Vim pelo site e quero conversar sobre a minha marca."),
  email: "mailto:atendimento@punastudios.com",
  instagram: "https://www.instagram.com/punastudios/",
};

export const nav = [
  { href: "#servicos", label: "Serviços" },
  { href: "#clientes", label: "Clientes" },
  { href: "#contato", label: "Contato" },
];

export const faixa = ["Planejamento", "Branding", "Conteúdo", "Performance"];

/*
  Conceito: Puna é "nascente" em maori. A água brota da pedra, encontra caminho e chega na rua.
  Evitar vocabulário de fogo e de cozinha: a Puna atende todo tipo de negócio.

  Sequência fixada: frase datilografada, palavra escrita à mão, frase, palavra...
  `video` é a filmagem atrás da frase (trechos de 4s em /public/midia). Sem `video`, o fundo é azul chapado com a pedra.
  `foco` posiciona o recorte (object-position).
*/
export const sequencia = [
  { tipo: "frase", texto: "tudo nasce em algum lugar." },
  { tipo: "palavra", texto: "Puna" },
  { tipo: "frase", texto: "a gente escuta,", video: "escuta", foco: "50% 40%" },
  { tipo: "palavra", texto: "Ideia" },
  { tipo: "frase", texto: "abre caminho,", video: "caminho", foco: "50% 60%" },
  { tipo: "palavra", texto: "Marca" },
  { tipo: "frase", texto: "e deixa correr.", video: "corre", foco: "50% 40%" },
  { tipo: "palavra", texto: "Rua" },
] as const;

export const manifesto = {
  verbete: { palavra: "puna", origem: "maori", sentidos: ["nascente; onde a água sai da terra.", "brotar, correr."] },
  titulo: ["Toda marca", "tem nascente."],
  mao: "a gente faz correr.",
  texto:
    "A Puna é um estúdio criativo de Porto Alegre. Antes de criar, a gente procura de onde a marca vem. Depois abre caminho com planejamento, branding, conteúdo e performance, para qualquer negócio que tenha verdade na origem.",
};

// O curso da água: cada serviço é um trecho, da nascente à foz.
export const servicos = [
  { nome: "Planejamento", trecho: "Nascente", frase: "Achar de onde a marca vem.", itens: ["Diagnóstico", "Benchmarking", "Playbooks"] },
  { nome: "Branding", trecho: "Leito", frase: "Dar forma ao caminho.", itens: ["Posicionamento", "Identidade visual", "Tom de voz"] },
  { nome: "Conteúdo", trecho: "Correnteza", frase: "Ganhar movimento todo dia.", itens: ["Reels e vídeo", "Social media", "Design"] },
  { nome: "Performance", trecho: "Foz", frase: "Chegar em quem importa.", itens: ["Mídia paga", "Funil e CRM", "Relatórios"] },
] as const;

// TODO antes de publicar: confirmar com cada cliente se o nome pode aparecer no site.
// `area` é o segmento do cliente. `foto` (opcional) aparece no flipbook. `slug` reserva o endereço da página de cada cliente (ex.: /clientes/fr-consorcio).
export const clientes = [
  { cliente: "FR Consórcio", slug: "fr-consorcio", area: "Consórcio", foto: "/midia/cliente-fr-consorcio.webp" },
  { cliente: "Casamentos", slug: "casamentos", area: "Eventos" },
  { cliente: "Brasamind", slug: "brasamind", area: "Evento de networking", foto: "/midia/cliente-brasamind.webp" },
  { cliente: "AXEN Gestão", slug: "axen-gestao", area: "Contabilidade", foto: "/midia/cliente-axen-gestao.webp" },
  { cliente: "Bravos", slug: "bravos", area: "Futebol americano", foto: "/midia/cliente-bravos.webp" },
  { cliente: "Paloma Ferreira", slug: "paloma-ferreira", area: "Marca pessoal" },
  { cliente: "Brasa Nobre", slug: "brasa-nobre", area: "Hamburgueria", foto: "/midia/cliente-brasa-nobre.webp" },
  { cliente: "The Bronx", slug: "the-bronx", area: "Barbearia" },
  { cliente: "Bux Coffee", slug: "bux-coffee", area: "Cafeteria" },
] as const;
