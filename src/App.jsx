/*
  Landing page — Sorveteria artesanal
  React + Tailwind CSS + Framer Motion + lucide-react

  Ordem da página
    Topo fixo: logo, menu, busca, favorito e sacola
    Hero: calda escorrendo, "ICE CREAM" gigante e a casquinha trocando de sabor
    Faixa de qualidades rolando sem parar
    Nossos Sabores Exclusivos: cards que trocam o sabor da página inteira
    Por que somos irresistíveis?: foto da vitrine e três diferenciais
    Monte seu Combo: três casquinhas duplas + calda extra
    Quem Prova, Ama: depoimentos
    Horários & Pedido: horários (e endereço, quando preenchido) e a sacola enviada pelo WhatsApp
    Rodapé com ondas de calda

  Camadas do hero (z-index)
    z-0   fundo, calda escorrendo e granulado (SVG)
    z-10  texto gigante "ICE CREAM"
    z-20  casquinha (foto recortada), poça de calda e respingos
    z-30  textos de apoio, CTA e seletor de sabores

  Cor: o sabor escolhido (no hero, nos cards ou na busca) define as variáveis
  --bg, --deep, --pastel... na raiz da página; todas as seções herdam e fazem a
  transição em 700 ms. Cada card de sabor redefine as variáveis com as próprias
  cores, então mostra sempre o sabor dele.

  Fotos em img/*.webp: recortes de fotos livres do Unsplash e do Pexels e a foto
  da vitrine (Pexels); créditos em FLAVORS e VITRINE. O hero usa a casquinha
  grande (img); cards, combo, sacola e miniaturas usam a versão menor (thumb),
  que pesa menos para decodificar. Se uma casquinha não carregar, entra a
  ilustração vetorial <ConeArt /> no lugar.
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUp,
  BadgeCheck,
  Bike,
  Check,
  Cherry,
  ChevronLeft,
  ChevronRight,
  Clock,
  Facebook,
  Heart,
  IceCreamCone,
  Instagram,
  MapPin,
  Menu,
  MessageCircle,
  Milk,
  Minus,
  Navigation,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingCart,
  Shuffle,
  Star,
  Store,
  Trash2,
  X,
} from "lucide-react";

/* =====================================================================
   DADOS DA LOJA (EXEMPLOS)
   Tudo neste bloco é exemplo até você trocar pelos dados reais. Quando um
   grupo estiver certo, mude o "exemplo: true" dele para false: as etiquetas
   "Exemplo" daquele grupo somem da página.
   ===================================================================== */

// Troque pelo nome da sua sorveteria.
const BRAND = { name: "Sorveteria", tag: "artesanal" };

const LOJA = {
  exemplo: true,
  // Endereço da loja. Vazio (null): a página não mostra endereço em lugar nenhum e a
  // seção passa a se chamar "Horários & Pedido". Para mostrar, preencha assim:
  // endereco: { rua: "Rua e número", bairro: "Bairro", cidade: "Cidade – UF" },
  endereco: null,
  // de/ate: dias da semana (0 = domingo ... 6 = sábado), no horário de Brasília.
  horarios: [
    { dias: "Segunda a quinta", de: 1, ate: 4, abre: "12:00", fecha: "21:00" },
    { dias: "Sexta e sábado", de: 5, ate: 6, abre: "12:00", fecha: "23:00" },
    { dias: "Domingo", de: 0, ate: 0, abre: "13:00", fecha: "21:00" },
  ],
  // WhatsApp só com dígitos: 55 + DDD + número.
  // Vazio: o botão abre o WhatsApp com a mensagem pronta e a pessoa escolhe o contato.
  whatsapp: "",
  // Link da loja no app de delivery. Vazio: o botão "Pedir no delivery" não aparece.
  delivery: "",
  // Link da loja no Google Maps. Vazio: o botão "Como chegar" não aparece.
  mapa: "",
  // Perfis nas redes. Lista vazia: o rodapé não mostra redes. Cada perfil tem
  // rede ("Instagram" ou "Facebook"), perfil (o @ da loja) e url (o link do perfil);
  // com url vazia o perfil aparece só como texto, sem link.
  redes: [],
};

// Preços em reais.
const PRECOS = {
  exemplo: true,
  casquinha: { morango: 14.9, chocolate: 16.9, menta: 14.9, manga: 15.9 },
  combo: 49.9,
};

// "verificado: true" só para avaliações reais de quem comprou: aí o card mostra
// o selo "Compra Verificada" no lugar da etiqueta "Exemplo".
const DEPOIMENTOS = [
  {
    nome: "Ana L.",
    sabor: "morango",
    nota: 5,
    exemplo: true,
    verificado: false,
    texto: "A calda tem gosto de morango de verdade e o sorvete é muito cremoso. Virou o meu pedido de sexta.",
  },
  {
    nome: "Rafael M.",
    sabor: "chocolate",
    nota: 5,
    exemplo: true,
    verificado: false,
    texto: "Chocolate intenso na medida certa, e a casquinha continua crocante até a última mordida.",
  },
  {
    nome: "Juliana S.",
    sabor: "menta",
    nota: 5,
    exemplo: true,
    verificado: false,
    texto: "Menta refrescante com bastante flocos de chocolate. Sempre peço a casquinha dupla.",
  },
  {
    nome: "Carlos P.",
    sabor: "manga",
    nota: 5,
    exemplo: true,
    verificado: false,
    texto: "Sabor de manga madura, leve e bem gelado. Perfeito para o calor da tarde.",
  },
];

/* ===================================================================== */

const COMBO = { nome: "Combo 3 Casquinhas Duplas + Calda Extra", oferta: "Leve 3 Casquinhas Duplas + Calda Extra", sabores: 3 };

const NAV = [
  { id: "inicio", label: "Início" },
  { id: "sabores", label: "Sabores" },
  { id: "depoimentos", label: "Depoimentos" },
  { id: "contato", label: "Contato" },
];

const FOOTER_LINKS = [
  { id: "inicio", label: "Início" },
  { id: "sabores", label: "Sabores" },
  { id: "diferenciais", label: "Por que somos irresistíveis" },
  { id: "combo", label: "Monte seu combo" },
  { id: "depoimentos", label: "Depoimentos" },
  { id: "contato", label: LOJA.endereco ? "Onde encontrar" : "Horários" },
  { id: "pedido", label: "Seu pedido" },
];

const FLAVORS = [
  {
    id: "morango",
    name: "Morango com Calda",
    desc: "Morango cremoso com calda da fruta escorrendo pela casquinha.",
    ingredients: ["Morango", "Calda de morango", "Leite fresco"],
    img: "img/morango.webp",
    thumb: "img/morango-sm.webp",
    alt: "Casquinha com sorvete de morango e frutas vermelhas",
    credit: { by: "Martin Marek", site: "Unsplash", href: "https://unsplash.com/photos/D48D38MMsds" },
    bg: "#C57B96", cream: "#F4BACB", creamShade: "#E3A0B6",
    syrup: "#D8436B", syrupDeep: "#9C1A3E", syrupLight: "#F6A2BA",
    title: "#FFFFFF", kicker: "#FFFFFF", ink: "#4F1124", line: "#6E1E32",
    accent: "#8E1B3A", accentInk: "#FFFFFF", chip: "#F8CDD9", chipInk: "#6E1E32",
    deep: "#5A1428", muted: "#864055", pastel: "#FBE4EB",
    scoop: ["#F9B8CB", "#DE6F92"],
    sprinkles: ["#FFFFFF", "#FFD84D", "#58B7F0", "#77D39A", "#FF8A3D", "#E2265B", "#B26BEA"],
  },
  {
    id: "chocolate",
    name: "Chocolate Belga",
    desc: "Chocolate belga intenso, batido com leite fresco até ficar aveludado.",
    ingredients: ["Chocolate belga", "Cacau", "Leite fresco"],
    img: "img/chocolate.webp",
    thumb: "img/chocolate-sm.webp",
    alt: "Casquinha de waffle com uma bola de chocolate belga escuro",
    credit: { by: "Carlos Gilbert", site: "Unsplash", href: "https://unsplash.com/photos/9b5PuL5dwE4" },
    bg: "#5C3A2E", cream: "#3B2119", creamShade: "#4A2B20",
    syrup: "#3E2117", syrupDeep: "#1D0E09", syrupLight: "#80513A",
    title: "#FFFFFF", kicker: "#FFFFFF", ink: "#F6E3C6", line: "#D4A24C",
    accent: "#D4A24C", accentInk: "#2A160E", chip: "#F3E2C8", chipInk: "#4A2B20",
    deep: "#3B2119", muted: "#6E4A3A", pastel: "#F3E7DA",
    scoop: ["#7B4A33", "#3E2217"],
    sprinkles: ["#E9C46A", "#F7E7CE", "#D4A24C", "#FFFFFF", "#B98A5A"],
  },
  {
    id: "menta",
    name: "Menta com Flocos",
    desc: "Menta refrescante com flocos de chocolate em cada colherada.",
    ingredients: ["Menta", "Flocos de chocolate", "Leite fresco"],
    img: "img/menta.webp",
    thumb: "img/menta-sm.webp",
    alt: "Casquinha com sorvete de menta e flocos de chocolate",
    credit: { by: "Andrea Imre", site: "Pexels", href: "https://www.pexels.com/photo/mint-ice-cream-in-cone-16926805/" },
    bg: "#68A691", cream: "#C3E8D6", creamShade: "#A2D5BE",
    syrup: "#8ED3B3", syrupDeep: "#4C977A", syrupLight: "#D7F4E7",
    // Em fundos claros (menta, manga) o texto de apoio do hero vai no tom escuro: branco ficaria abaixo de 3:1.
    title: "#FFFFFF", kicker: "#2B1D17", ink: "#2B1D17", line: "#3B2A22",
    accent: "#3B2A22", accentInk: "#FFFFFF", chip: "#E2F4EB", chipInk: "#2B1D17",
    deep: "#2B1D17", muted: "#5E4A3F", pastel: "#E3F3EA",
    scoop: ["#C9F0DD", "#86CDAE"],
    sprinkles: ["#3B2A22", "#5A4034", "#2B1D17", "#FFFFFF", "#6E4B3A"],
  },
  {
    id: "manga",
    name: "Manga Tropical",
    desc: "Manga madura, leve e gelada na medida para os dias de calor.",
    ingredients: ["Manga", "Calda de manga", "Leite fresco"],
    img: "img/manga.webp",
    thumb: "img/manga-sm.webp",
    alt: "Casquinha com sorvete de manga",
    credit: { by: "Jahra Tasfia Reza", site: "Pexels", href: "https://www.pexels.com/photo/delicious-orange-ice-cream-on-waffle-cone-38987556/" },
    bg: "#E59A3C", cream: "#FFD23F", creamShade: "#F6BB28",
    syrup: "#FFC21A", syrupDeep: "#D9780B", syrupLight: "#FFE58A",
    title: "#FFFFFF", kicker: "#57200A", ink: "#57200A", line: "#B4470F",
    accent: "#C4521A", accentInk: "#FFFFFF", chip: "#FFE7B8", chipInk: "#6B2A08",
    deep: "#57200A", muted: "#85401A", pastel: "#FFEFD5",
    scoop: ["#FFD36B", "#F59A1E"],
    sprinkles: ["#FFFFFF", "#E2491B", "#5DBB63", "#FF8A3D", "#FFF1B8", "#C4521A"],
  },
];

const VITRINE = {
  src: "img/vitrine.webp",
  alt: "Mão servindo sorvete de chocolate numa vitrine de sorvetes artesanais",
  credit: { by: "Hc Digital", site: "Pexels", href: "https://www.pexels.com/photo/person-scooping-chocolate-ice-cream-5108033/" },
};

const CLAIMS = ["100% Artesanal", "Feito com Amor", "Ingredientes Frescos", "Sem Conservantes", "Cremoso de Verdade"];

const REASONS = [
  {
    icon: Milk,
    title: "Leite Fresco de Fazenda",
    text: "Todos os sabores começam com leite fresco de fazenda. É ele que deixa o sorvete cremoso de verdade.",
  },
  {
    icon: IceCreamCone,
    title: "Casquinha Assada na Hora",
    text: "A casquinha é assada na hora e chega crocante até a última mordida.",
  },
  {
    icon: Cherry,
    title: "Caldas Naturais de Fruta",
    text: "As caldas são feitas com fruta de verdade, sem conservantes.",
  },
];

const MODOS = [
  { id: "retirada", label: "Retirar na loja", icon: Store },
  { id: "entrega", label: "Entrega", icon: Bike },
];

const SOCIAL_ICONS = { Instagram, Facebook };

const N = FLAVORS.length;
const STAGE_QUERY = "(min-width: 960px) and (min-aspect-ratio: 5/4)";
const FONT_ID = "hero-fonts";
const FONT_HREF = "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Pacifico&display=swap";
const SANS = "Outfit, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const SCRIPT = "Pacifico, 'Brush Script MT', cursive";
const CREAM_WHITE = "#FFF9FA";
const COLORS_T = "background-color .7s ease, color .7s ease, border-color .7s ease, box-shadow .7s ease";
const TEXT_SHADOW = "0 1px 2px rgba(40, 8, 20, .2), 0 3px 18px color-mix(in srgb, var(--syrup-deep) 50%, transparent)";
const SPRING = { type: "spring", stiffness: 200, damping: 15 };
const EASE_OUT = [0.16, 1, 0.3, 1];
// Letras do meio ficam translúcidas, como se passassem por trás da casquinha.
const GHOST = "linear-gradient(90deg, #000 0%, #000 33%, rgba(0,0,0,.38) 41%, rgba(0,0,0,.38) 63%, #000 71%, #000 100%)";
const HEADER_H = { stage: 96, stageSolid: 72, stack: 76, stackSolid: 64 };
const BAG_KEY = "sorveteria:sacola";
const FAV_KEY = "sorveteria:favoritos";
const GREETING = "Olá! Vim pelo site e quero fazer um pedido.";
const MARQUEE_SPEED = 46; // px por segundo

// Anel de foco: escuro sobre fundos claros, tinta do sabor sobre fundos coloridos, claro no rodapé.
const FOCUS_LIGHT =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--deep)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9FA]";
const FOCUS_INK =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--bg)]";
const FOCUS_FOOT =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--pastel)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--deep)]";

const cssVars = (f) => ({
  "--bg": f.bg,
  "--cream": f.cream,
  "--cream-shade": f.creamShade,
  "--syrup": f.syrup,
  "--syrup-deep": f.syrupDeep,
  "--syrup-light": f.syrupLight,
  "--title": f.title,
  "--kicker": f.kicker,
  "--kicker-shadow": f.kicker === "#FFFFFF" ? TEXT_SHADOW : "none",
  "--ink": f.ink,
  "--line": f.line,
  "--accent": f.accent,
  "--accent-ink": f.accentInk,
  "--chip": f.chip,
  "--chip-ink": f.chipInk,
  "--deep": f.deep,
  "--muted": f.muted,
  "--pastel": f.pastel,
  "--stage-h": "min(62.5vw, calc(max(640px, 100svh) - 96px))",
});

/* ---------- utilidades ---------- */

function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const r1 = (n) => Math.round(n * 10) / 10;

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brl = (value) => BRL.format(value);
const flavorById = (id) => FLAVORS.find((f) => f.id === id);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Luminância relativa (WCAG): separa o granulado que aparece sobre fundo claro.
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function indexFromHash() {
  if (typeof window === "undefined") return -1;
  const id = decodeURIComponent(window.location.hash.slice(1));
  return FLAVORS.findIndex((f) => f.id === id);
}

function useMedia(query) {
  const read = () => typeof window !== "undefined" && window.matchMedia(query).matches;
  const [match, setMatch] = useState(read);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return match;
}

function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function useSafeId() {
  return "u" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

// localStorage pode estar bloqueado (aba anônima, moldura sem permissão):
// aí a sacola e os favoritos valem só nesta visita.
function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem armazenamento disponível: segue só na memória.
  }
}

/* ---------- sacola ---------- */

const lineKey = (kind, flavors) => `${kind}:${flavors.join("+")}`;
const lineName = (line) => (line.kind === "combo" ? COMBO.nome : `Casquinha ${flavorById(line.flavors[0]).name}`);
const lineDetail = (line) => (line.kind === "combo" ? line.flavors.map((id) => flavorById(id).name).join(", ") : "");
const unitPrice = (line) => (line.kind === "combo" ? PRECOS.combo : PRECOS.casquinha[line.flavors[0]]);

function validLine(line) {
  if (!line || typeof line !== "object" || !Array.isArray(line.flavors)) return false;
  if (!line.flavors.every((id) => flavorById(id))) return false;
  if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99) return false;
  if (line.kind === "casquinha") return line.flavors.length === 1;
  if (line.kind === "combo") return line.flavors.length === COMBO.sabores;
  return false;
}

function loadBag() {
  const saved = readStore(BAG_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(validLine).map((line) => ({ key: lineKey(line.kind, line.flavors), kind: line.kind, flavors: line.flavors, qty: line.qty }));
}

function loadFavs() {
  const saved = readStore(FAV_KEY, []);
  return Array.isArray(saved) ? saved.filter((id) => flavorById(id)) : [];
}

function orderMessage(bag, total, { modo, nome, endereco, obs }) {
  const lines = ["Olá! Quero fazer um pedido:"];
  bag.forEach((line) => {
    const detail = lineDetail(line);
    lines.push(`- ${line.qty}x ${lineName(line)}${detail ? ` (${detail})` : ""}: ${brl(unitPrice(line) * line.qty)}`);
  });
  lines.push(`Total: ${brl(total)}`);
  lines.push(modo === "entrega" ? `Entrega em: ${endereco.trim()}` : "Vou retirar na loja.");
  if (nome.trim()) lines.push(`Nome: ${nome.trim()}`);
  if (obs.trim()) lines.push(`Observações: ${obs.trim()}`);
  return lines.join("\n");
}

// Sem número cadastrado, wa.me/?text= abre o WhatsApp para escolher o contato.
function whatsappHref(text) {
  const number = LOJA.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/* ---------- horários ---------- */

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const hora = (hhmm) => {
  const [h, m] = hhmm.split(":");
  return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
};
const turnoDo = (day) => LOJA.horarios.find((t) => day >= t.de && day <= t.ate);

function agoraEmSaoPaulo() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => (parts.find((p) => p.type === type) || {}).value || "";
  return {
    day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
    min: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

function statusDaLoja() {
  const { day, min } = agoraEmSaoPaulo();
  const hoje = turnoDo(day);
  if (hoje && min >= toMin(hoje.abre) && min < toMin(hoje.fecha)) {
    return { aberto: true, texto: `Aberto agora · fecha às ${hora(hoje.fecha)}`, day };
  }
  if (hoje && min < toMin(hoje.abre)) {
    return { aberto: false, texto: `Fechado agora · abre hoje às ${hora(hoje.abre)}`, day };
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = (day + i) % 7;
    const turno = turnoDo(d);
    if (turno) return { aberto: false, texto: `Fechado agora · abre ${i === 1 ? "amanhã" : DIAS[d]} às ${hora(turno.abre)}`, day };
  }
  return { aberto: false, texto: "Fechado agora", day };
}

function useLojaStatus() {
  const [status, setStatus] = useState(statusDaLoja);
  useEffect(() => {
    const timer = setInterval(() => setStatus(statusDaLoja()), 60000);
    return () => clearInterval(timer);
  }, []);
  return status;
}

/* ---------- fundo do hero: calda escorrendo + granulado ---------- */

const BAND_W = 2400;
const BAND_H = 600;

function makeColumns(seed, minTop, range, gap) {
  const r = rng(seed);
  const cols = [];
  for (let x = -60; x < BAND_W + 60; ) {
    const w = 52 + r() * 58;
    cols.push({ x: r1(x), w: r1(w), top: r1(minTop + r() * range), amp: 6 + r() * 14, dur: 5 + r() * 4, delay: r() * 3 });
    x += w + gap * (0.3 + r());
  }
  return cols;
}

// A faixa escala e centraliza junto com o palco, então as colunas atrás de
// "Feito com amor!" são sempre as mesmas: ficam mais baixas para o texto branco
// nunca cair sobre calda clara.
const KICKER_GAP = { from: 1380, to: 1720, top: 178 };
const clearKicker = (cols) =>
  cols.map((c) => (c.x + c.w > KICKER_GAP.from && c.x < KICKER_GAP.to ? { ...c, top: Math.max(c.top, KICKER_GAP.top) } : c));

const FRONT_COLS = clearKicker(makeColumns(11, 90, 300, 46));
const BACK_COLS = clearKicker(makeColumns(29, 40, 260, 30));
const BASE = `M0 470C300 440 520 488 820 462S1340 438 1620 466S2140 484 2400 456V${BAND_H}H0Z`;
const SPRINKLES = (() => {
  const r = rng(5);
  return Array.from({ length: 200 }, () => {
    const dot = r() < 0.2;
    return { x: r1(r() * BAND_W), y: r1(430 + Math.sqrt(r()) * 165), rot: Math.round(r() * 180), w: dot ? 8 : r1(15 + r() * 11), h: dot ? 8 : 6.5 };
  });
})();

const colPath = (c) => `M${c.x} ${BAND_H + 80}V${r1(c.top + c.w / 2)}a${r1(c.w / 2)} ${r1(c.w / 2)} 0 0 1 ${c.w} 0V${BAND_H + 80}Z`;
const shinePath = (c) => `M${r1(c.x + c.w * 0.3)} ${r1(c.top + c.w * 0.62)}v${r1(30 + c.w * 0.9)}`;

function Drips({ flavor, reduce, style }) {
  return (
    <svg
      viewBox={`0 0 ${BAND_W} ${BAND_H}`}
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 block w-full"
      style={style}
      aria-hidden="true"
    >
      <g className="transition-colors duration-700" style={{ fill: "var(--cream-shade)" }}>
        {BACK_COLS.map((c, i) => (
          <path key={i} d={colPath(c)} />
        ))}
      </g>
      <g className="transition-colors duration-700" style={{ fill: "var(--cream)" }}>
        {FRONT_COLS.map((c, i) => (
          <motion.g
            key={i}
            animate={reduce ? undefined : { y: [0, c.amp, 0] }}
            transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d={colPath(c)} />
            <path d={shinePath(c)} fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth={r1(c.w * 0.1)} strokeLinecap="round" />
          </motion.g>
        ))}
        <path d={BASE} />
      </g>
      {SPRINKLES.map((s, i) => (
        <rect
          key={i}
          x={r1(s.x - s.w / 2)}
          y={r1(s.y - s.h / 2)}
          width={s.w}
          height={s.h}
          rx={s.h / 2}
          transform={`rotate(${s.rot} ${s.x} ${s.y})`}
          className="transition-colors duration-700"
          style={{ fill: flavor.sprinkles[i % flavor.sprinkles.length] }}
        />
      ))}
    </svg>
  );
}

/* ---------- casquinha, poça e respingos ---------- */

const CONE_VARIANTS = {
  enter: (dir) => ({ opacity: 0, scale: 0.8, rotate: -15 * dir, y: "10%" }),
  center: { opacity: 1, scale: 1, rotate: 0, y: "0%", transition: { ...SPRING, opacity: { duration: 0.25 } } },
  exit: (dir) => ({ opacity: 0, scale: 0.8, rotate: 15 * dir, y: "4%", transition: { duration: 0.32, ease: [0.55, 0, 1, 0.45] } }),
};

const FADE_VARIANTS = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

function ConeStage({ flavor, dir, switchKey, reduce, step, style }) {
  const ref = useRef(null);
  const width = useWidth(ref);
  return (
    <div ref={ref} className="absolute z-20" style={style}>
      <Puddle part="back" />
      <motion.div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 48) step(info.offset.x < 0 ? 1 : -1);
        }}
      >
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={flavor.id}
            custom={dir}
            variants={reduce ? FADE_VARIANTS : CONE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0"
            style={{ transformOrigin: "50% 92%" }}
          >
            <ConeImage flavor={flavor} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <Puddle part="front" ripple={switchKey} reduce={reduce} />
      {!reduce && width > 0 && <Splash key={switchKey} seed={switchKey + 1} width={width} />}
    </div>
  );
}

// decorative: a foto só ilustra (o nome do sabor já está ao lado), então fica sem texto alternativo.
// small: usa a versão menor da foto (cards, combo, painel do endereço).
function ConeImage({ flavor, lazy = false, decorative = false, small = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ConeArt flavor={flavor} decorative={decorative} />;
  return (
    <img
      src={small ? flavor.thumb : flavor.img}
      alt={decorative ? "" : flavor.alt}
      draggable={false}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      className="pointer-events-none block h-full w-full select-none object-contain"
      style={{ objectPosition: "50% 100%" }}
    />
  );
}

// Ilustração vetorial usada quando a foto do sabor não carrega.
function ConeArt({ flavor, decorative = false }) {
  const id = useSafeId();
  const [light, dark] = flavor.scoop;
  return (
    <svg
      viewBox="0 0 300 500"
      className="block h-full w-full"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : flavor.alt}
      aria-hidden={decorative ? "true" : undefined}
    >
      <defs>
        <linearGradient id={`${id}c`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#F4C783" />
          <stop offset="0.5" stopColor="#E1A452" />
          <stop offset="1" stopColor="#B7762F" />
        </linearGradient>
        <pattern id={`${id}w`} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45 150 300)">
          <path d="M0 0H24M0 0V24" stroke="#9C5E22" strokeWidth="3.2" strokeOpacity="0.5" />
        </pattern>
        <radialGradient id={`${id}s`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <clipPath id={`${id}k`}>
          <path d="M66 238H234L150 498Z" />
        </clipPath>
      </defs>
      <path d="M66 238H234L150 498Z" fill={`url(#${id}c)`} />
      <g clipPath={`url(#${id}k)`}>
        <rect x="40" y="220" width="220" height="290" fill={`url(#${id}w)`} />
        <path d="M150 238H234L150 498Z" fill="#6B3A12" opacity="0.2" />
        <path d="M74 238H96L150 470Z" fill="#fff" opacity="0.18" />
      </g>
      <path
        d="M38 226C26 146 82 64 150 62C220 64 276 146 262 226C254 246 236 236 226 250C214 266 198 244 184 258C170 272 156 248 142 260C126 272 112 248 98 258C82 268 70 242 56 250C46 254 40 242 38 226Z"
        fill={`url(#${id}s)`}
      />
      <path
        d="M66 150C96 118 204 108 238 148C244 168 228 178 222 202C218 218 206 216 204 198C202 182 190 184 186 206C182 230 166 228 166 206C166 186 150 188 146 214C142 238 124 234 126 210C128 190 110 188 106 206C102 226 88 222 88 202C88 184 72 176 66 150Z"
        className="transition-colors duration-700"
        style={{ fill: "var(--syrup)" }}
        opacity="0.92"
      />
      <ellipse cx="106" cy="108" rx="34" ry="16" fill="#fff" opacity="0.32" transform="rotate(-24 106 108)" />
      <circle cx="158" cy="58" r="13" fill="#D7193F" />
      <path d="M160 46C164 30 176 22 188 20" fill="none" stroke="#5B7A2A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="153" cy="53" r="3.5" fill="#fff" opacity="0.6" />
    </svg>
  );
}

const PUDDLE_BACK = "M28 50C26 32 110 26 200 26C292 26 374 32 372 50C372 66 336 74 286 76C268 90 230 92 214 80C170 84 118 84 86 76C52 72 30 64 28 50Z";
const PUDDLE_FRONT = "M44 52C76 60 112 60 124 52C136 38 264 38 276 52C288 60 326 60 356 52C354 66 330 74 286 76C268 90 230 92 214 80C170 84 118 84 86 76C58 72 46 64 44 52Z";
const PUDDLE_DROPS = [
  [14, 64, 7, 4.5],
  [388, 60, 6, 4],
  [352, 90, 5, 3.2],
  [58, 90, 4, 2.6],
];

function Puddle({ part, ripple = 0, reduce = false }) {
  const id = useSafeId();
  const stop = (color) => ({ stopColor: color, transition: "stop-color .7s ease" });
  return (
    <svg
      viewBox="0 0 400 100"
      className="pointer-events-none absolute left-1/2 block h-auto -translate-x-1/2"
      style={{ width: "116%", bottom: "-7.5%" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--syrup-light)")} />
          <stop offset="0.42" style={stop("var(--syrup)")} />
          <stop offset="1" style={stop("var(--syrup-deep)")} />
        </linearGradient>
      </defs>
      {part === "back" ? (
        <>
          <ellipse cx="200" cy="66" rx="176" ry="20" fill="#000" opacity="0.12" />
          <path d={PUDDLE_BACK} fill={`url(#${id}g)`} />
          {PUDDLE_DROPS.map(([cx, cy, rx, ry]) => (
            <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}g)`} />
          ))}
          <path d="M84 38C126 30 190 29 238 32" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d={PUDDLE_FRONT} fill={`url(#${id}g)`} />
          <path d="M136 44C168 37 232 37 264 44" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
          <path d="M300 64C314 62 326 59 334 55" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          {!reduce && (
            <motion.ellipse
              key={ripple}
              cx="200"
              cy="52"
              rx="150"
              ry="22"
              fill="none"
              strokeWidth="2.5"
              style={{ stroke: "var(--syrup-light)" }}
              initial={{ scale: 0.35, opacity: 0.9 }}
              animate={{ scale: 1.2, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.4, ease: "easeOut" }}
            />
          )}
        </>
      )}
    </svg>
  );
}

function makeDrops(seed, width) {
  const r = rng(seed * 7919 + 17);
  const drops = [];
  // Respingos que saltam da bola de sorvete.
  for (let i = 0; i < 12; i++) {
    const angle = -165 + r() * 150;
    const rad = (angle * Math.PI) / 180;
    const dist = width * (0.35 + r() * 0.5);
    drops.push({
      left: `${44 + r() * 12}%`,
      top: `${14 + r() * 12}%`,
      size: Math.max(6, width * (0.035 + r() * 0.045)),
      dx: Math.cos(rad) * dist,
      dy: Math.sin(rad) * dist * 0.75,
      fall: width * (0.3 + r() * 0.35),
      rotate: angle - 90,
      duration: 0.95 + r() * 0.5,
      delay: 0.36 + r() * 0.14,
    });
  }
  // Gotas que pulam da poça quando a casquinha pousa.
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    drops.push({
      left: `${50 + side * (14 + r() * 30)}%`,
      top: "97%",
      size: Math.max(5, width * (0.025 + r() * 0.03)),
      dx: side * width * (0.06 + r() * 0.22),
      dy: -width * (0.14 + r() * 0.22),
      fall: width * 0.22,
      rotate: side * 25 + 180,
      duration: 0.8 + r() * 0.35,
      delay: 0.42 + r() * 0.1,
    });
  }
  return drops;
}

function Splash({ seed, width }) {
  const drops = useMemo(() => makeDrops(seed, width), [seed, width]);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {drops.map((d, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: d.left, top: d.top, width: d.size, height: d.size * 1.3, marginLeft: -d.size / 2, marginTop: -d.size * 0.65 }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.2, rotate: d.rotate }}
          animate={{ x: [0, d.dx * 0.7, d.dx], y: [0, d.dy, d.dy + d.fall], opacity: [0, 1, 0], scale: [0.2, 1, 0.6], rotate: d.rotate }}
          transition={{ duration: d.duration, delay: d.delay, times: [0, 0.4, 1], ease: ["easeOut", "easeIn"] }}
        >
          <svg viewBox="0 0 20 26" className="block h-full w-full">
            <path d="M10 0C12.5 7 19 11.5 19 17.2A9 9 0 0 1 1 17.2C1 11.5 7.5 7 10 0Z" className="transition-colors duration-700" style={{ fill: "var(--syrup)" }} />
            <ellipse cx="7" cy="16.5" rx="2.2" ry="3.2" fill="#fff" opacity="0.6" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------- textos do hero ---------- */

function BigTitle({ style }) {
  return (
    <h1
      id="inicio-titulo"
      className="pointer-events-none absolute z-10 m-0 select-none whitespace-nowrap font-semibold"
      style={{ lineHeight: 1, letterSpacing: "-0.02em", color: "#FFFFFF", WebkitMaskImage: GHOST, maskImage: GHOST, ...style }}
    >
      ICE CREAM
    </h1>
  );
}

function Kicker({ children, style }) {
  return (
    <p
      className="m-0 font-semibold"
      style={{ lineHeight: 1.1, color: "var(--kicker)", textShadow: "var(--kicker-shadow)", transition: "color .7s ease, text-shadow .7s ease", ...style }}
    >
      {children}
    </p>
  );
}

function Intro({ className = "", style }) {
  return (
    <p className={`m-0 font-medium leading-relaxed transition-colors duration-700 ${className}`} style={{ color: "var(--ink)", ...style }}>
      “Descubra a alegria do nosso sorvete feito à mão: ingredientes frescos, sabores marcantes e cremosidade irresistível em cada
      bola.”
    </p>
  );
}

function BuyButton({ onBuy, added, reduce }) {
  return (
    <motion.button
      id="pedir-agora"
      type="button"
      onClick={onBuy}
      whileHover={{ scale: 1.04, y: -1 }}
      whileTap={{ scale: 0.96 }}
      className="relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-7 text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 lg:px-8"
      style={{
        minWidth: 156,
        backgroundColor: "var(--accent)",
        color: "var(--accent-ink)",
        boxShadow: "0 14px 30px -12px var(--accent), inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.14)",
        transition: COLORS_T,
      }}
    >
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3"
          style={{ background: "linear-gradient(100deg, transparent, rgba(255,255,255,.42), transparent)" }}
          initial={{ x: "-120%" }}
          animate={{ x: "420%" }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" }}
        />
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={added ? "added" : "buy"}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="relative flex items-center gap-2"
        >
          {added ? (
            <>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" /> Adicionado!
            </>
          ) : (
            "Pedir agora"
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* ---------- seletor de sabores do hero ---------- */

function RoundBtn({ label, onClick, size, children }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      className="relative grid shrink-0 place-items-center rounded-full outline-none before:absolute before:-inset-[5px] before:rounded-full before:content-[''] focus-visible:ring-2 focus-visible:ring-white"
      style={{ width: size, height: size, backgroundColor: "var(--chip)", color: "var(--chip-ink)", border: "1.5px solid var(--line)", transition: COLORS_T }}
    >
      {children}
    </motion.button>
  );
}

function Thumb({ flavor, active, size, onClick }) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={flavor.name}
      title={flavor.name}
      onClick={onClick}
      className="relative shrink-0 rounded-full outline-none transition-transform duration-300 before:absolute before:-inset-[5px] before:rounded-full before:content-[''] hover:scale-110 focus-visible:ring-2 focus-visible:ring-white"
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{ backgroundColor: flavor.bg, boxShadow: "inset 0 0 0 2px rgba(255,255,255,.6), 0 6px 14px -6px rgba(0,0,0,.35)" }}
      >
        {!broken && (
          <img
            src={flavor.thumb}
            alt=""
            draggable={false}
            onError={() => setBroken(true)}
            className="absolute left-1/2 block max-w-none -translate-x-1/2"
            style={{ top: "9%", width: "84%" }}
          />
        )}
      </span>
      {active && (
        <motion.span
          layoutId="flavor-ring"
          className="absolute rounded-full"
          style={{ inset: -5, border: "2px solid var(--line)" }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
        />
      )}
    </button>
  );
}

// size: diâmetro das miniaturas; btn: diâmetro das setas; gap: espaço entre setas e miniaturas.
function FlavorPicker({ index, select, step, size, btn = "44px", gap = "8px", align }) {
  const current = FLAVORS[index];
  return (
    <div className={`flex flex-col gap-3 ${align === "end" ? "items-end" : "items-start"}`}>
      <div className="flex items-center" style={{ gap }}>
        <RoundBtn label="Sabor anterior" size={btn} onClick={() => step(-1)}>
          <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
        </RoundBtn>
        <div role="radiogroup" aria-label="Escolha o sabor" className="flex items-center px-1" style={{ gap: `calc(${size} * .24)` }}>
          {FLAVORS.map((f, i) => (
            <Thumb key={f.id} flavor={f} active={i === index} size={size} onClick={() => select(i)} />
          ))}
        </div>
        <RoundBtn label="Próximo sabor" size={btn} onClick={() => step(1)}>
          <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
        </RoundBtn>
      </div>
      <div className="overflow-hidden" style={{ minHeight: 30 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current.id}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="m-0 text-lg font-semibold transition-colors duration-700"
            style={{ color: "var(--ink)" }}
          >
            {current.name}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- topo fixo ---------- */

function Logo({ compact, className = FOCUS_INK }) {
  return (
    <a href="#inicio" aria-label={`${BRAND.name} ${BRAND.tag}, início`} className={`block shrink-0 rounded-2xl ${className}`}>
      <svg
        viewBox="0 0 200 96"
        className="block w-auto"
        style={{ height: compact ? 50 : 66, transition: "height .4s cubic-bezier(.16,1,.3,1)" }}
        aria-hidden="true"
      >
        <g transform="translate(80 0)">
          <path d="M8 32H32L20 60Z" fill="#E6A75A" stroke="#B9732F" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 38L26 52M18 34L30 46M10 44L22 56M28 36L14 50" stroke="#B9732F" strokeWidth="1.2" opacity="0.7" />
          <circle cx="20" cy="22" r="14" className="transition-colors duration-700" style={{ fill: "var(--chip)", stroke: "var(--line)", strokeWidth: 2.5 }} />
          <circle cx="26" cy="8" r="5" fill="#E2265B" />
          <path d="M38 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFD84D" />
        </g>
        <text
          x="100"
          y="70"
          textAnchor="middle"
          textLength="178"
          lengthAdjust="spacingAndGlyphs"
          className="transition-colors duration-700"
          style={{ font: `400 30px ${SCRIPT}`, fill: "var(--chip)", stroke: "var(--line)", strokeWidth: 6, paintOrder: "stroke", strokeLinejoin: "round" }}
        >
          {BRAND.name}
        </text>
        <path d="M46 76H154L147 84L154 92H46L53 84Z" className="transition-colors duration-700" style={{ fill: "var(--accent)" }} />
        <text x="100" y="88" textAnchor="middle" style={{ font: `600 11px ${SANS}`, fill: "var(--accent-ink)", letterSpacing: "0.06em" }}>
          {BRAND.tag}
        </text>
      </svg>
    </a>
  );
}

function IconBtn({ label, onClick, href, badge = 0, expanded, pressed, btnRef, children }) {
  const Comp = href ? motion.a : motion.button;
  return (
    <Comp
      ref={btnRef}
      type={href ? undefined : "button"}
      href={href}
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      aria-pressed={pressed}
      onClick={onClick}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.93 }}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white lg:h-12 lg:w-12"
      style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)", transition: COLORS_T }}
    >
      {children}
      {badge > 0 && (
        <motion.span
          key={badge}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 16 }}
          className="absolute grid place-items-center rounded-full font-bold tabular-nums"
          style={{
            top: -4,
            right: -4,
            minWidth: 20,
            height: 20,
            padding: "0 5px",
            fontSize: 12,
            backgroundColor: "var(--accent)",
            color: "var(--accent-ink)",
            boxShadow: "0 0 0 2px var(--chip)",
          }}
        >
          {badge}
        </motion.span>
      )}
    </Comp>
  );
}

function MiniCone({ flavor, size = 40, ring = false }) {
  const [broken, setBroken] = useState(false);
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: flavor.bg,
        boxShadow: ring ? "0 0 0 2px var(--pastel), inset 0 0 0 2px rgba(255,255,255,.55)" : "inset 0 0 0 2px rgba(255,255,255,.55)",
      }}
    >
      {!broken && (
        <img
          src={flavor.thumb}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setBroken(true)}
          className="absolute left-1/2 block max-w-none -translate-x-1/2"
          style={{ top: "9%", width: "84%" }}
        />
      )}
    </span>
  );
}

// Busca de sabores: combobox com setas, Enter e Esc.
function SearchPanel({ stage, onPick }) {
  const [query, setQuery] = useState("");
  const [hi, setHi] = useState(0);
  const inputRef = useRef(null);
  const listId = useSafeId();
  const results = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return FLAVORS;
    return FLAVORS.filter((f) => normalize([f.name, f.desc, ...f.ingredients].join(" ")).includes(term));
  }, [query]);
  const optionId = (f) => `${listId}-${f.id}`;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setHi(0);
  }, [query]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" && results.length) {
      e.preventDefault();
      setHi((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length) {
      e.preventDefault();
      setHi((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[hi]) {
      e.preventDefault();
      onPick(results[hi]);
    }
  };

  return (
    <motion.div
      className="absolute z-50"
      style={stage ? { top: "calc(100% + 6px)", right: "max(16px, 4vw)", width: 380 } : { top: "calc(100% + 6px)", left: 16, right: 16 }}
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      <div
        className="rounded-[1.75rem] p-2"
        style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)", border: "1.5px solid var(--line)", boxShadow: "0 24px 48px -20px rgba(30, 8, 16, .45)" }}
      >
        <div className="flex h-12 items-center gap-2 rounded-full bg-white px-4 focus-within:ring-2 focus-within:ring-[color:var(--line)]">
          <Search size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results[hi] ? optionId(results[hi]) : undefined}
            aria-label="Buscar sabor ou ingrediente"
            placeholder="Sabor ou ingrediente"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none caret-[color:var(--accent)] placeholder:text-[color:var(--muted)]"
          />
        </div>
        <ul id={listId} role="listbox" aria-label="Sabores" className="m-0 mt-2 max-h-[60vh] list-none overflow-y-auto p-0">
          {results.map((f, i) => (
            <li
              key={f.id}
              id={optionId(f)}
              role="option"
              aria-selected={i === hi}
              onMouseEnter={() => setHi(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(f)}
              className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors"
              style={{ backgroundColor: i === hi ? "rgba(255,255,255,.82)" : "transparent" }}
            >
              <MiniCone flavor={f} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{f.name}</span>
                <span className="block truncate text-sm">{f.ingredients.join(" · ")}</span>
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 && (
          <p className="m-0 px-3 pb-3 pt-1 text-sm leading-relaxed">
            Nenhum sabor com “{query.trim()}”. Tente morango, chocolate, menta ou manga.
          </p>
        )}
      </div>
    </motion.div>
  );
}

function Header({ stage, scrolled, active, flavor, bagCount, fav, onFav, onPick }) {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const headerRef = useRef(null);
  const searchBtnRef = useRef(null);
  const height = stage ? (scrolled ? HEADER_H.stageSolid : HEADER_H.stage) : scrolled ? HEADER_H.stackSolid : HEADER_H.stack;

  useEffect(() => {
    if (stage) setOpen(false);
  }, [stage]);

  // Esc fecha o menu e a busca; tocar fora também.
  useEffect(() => {
    if (!open && !searching) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (searching) {
        setSearching(false);
        searchBtnRef.current?.focus();
      }
    };
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpen(false);
        setSearching(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, searching]);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50"
      style={{
        height,
        backgroundColor: scrolled ? "var(--bg)" : "transparent",
        boxShadow: scrolled ? "0 14px 30px -24px rgba(30, 8, 16, .6)" : "none",
        transition: "height .4s cubic-bezier(.16,1,.3,1), background-color .7s ease, box-shadow .4s ease",
      }}
    >
      <div className="flex h-full items-center justify-between gap-4" style={{ paddingInline: "max(16px, 4vw)" }}>
        <Logo compact={!stage || scrolled} />
        {stage && (
          <nav
            aria-label="Principal"
            className="flex items-center rounded-full p-1.5"
            style={{ backgroundColor: "var(--chip)", border: "1.5px solid var(--line)", transition: COLORS_T }}
          >
            {NAV.map((link) => {
              const on = active === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={on ? "location" : undefined}
                  className={`relative rounded-full px-6 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-white xl:px-8 ${on ? "font-semibold" : "font-medium"}`}
                  style={{ fontSize: 15, color: "var(--chip-ink)", transition: COLORS_T }}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-white shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </a>
              );
            })}
          </nav>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <IconBtn
            label="Buscar sabores"
            btnRef={searchBtnRef}
            expanded={searching}
            onClick={() => {
              setSearching((s) => !s);
              setOpen(false);
            }}
          >
            {searching ? <X size={20} strokeWidth={2.2} aria-hidden="true" /> : <Search size={20} strokeWidth={2.2} aria-hidden="true" />}
          </IconBtn>
          {stage && (
            <IconBtn label={`Favoritar ${flavor.name}`} pressed={fav} onClick={onFav}>
              <motion.span key={fav ? "on" : "off"} initial={{ scale: fav ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>
                <Heart size={20} strokeWidth={2.2} fill={fav ? "currentColor" : "none"} aria-hidden="true" className="block" />
              </motion.span>
            </IconBtn>
          )}
          <IconBtn href="#pedido" label={bagCount ? `Ver pedido: ${plural(bagCount, "item", "itens")}` : "Ver pedido: sacola vazia"} badge={bagCount}>
            <ShoppingCart size={20} strokeWidth={2.2} aria-hidden="true" />
          </IconBtn>
          {!stage && (
            <IconBtn
              label={open ? "Fechar menu" : "Abrir menu"}
              expanded={open}
              onClick={() => {
                setOpen((o) => !o);
                setSearching(false);
              }}
            >
              {open ? <X size={20} strokeWidth={2.2} aria-hidden="true" /> : <Menu size={20} strokeWidth={2.2} aria-hidden="true" />}
            </IconBtn>
          )}
        </div>
      </div>
      <AnimatePresence>
        {searching && (
          <SearchPanel
            key="busca"
            stage={stage}
            onPick={(f) => {
              setSearching(false);
              onPick(f);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!stage && open && (
          <motion.nav
            aria-label="Principal"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 rounded-3xl p-2"
            style={{
              top: "calc(100% - 4px)",
              left: 16,
              right: 16,
              backgroundColor: "var(--chip)",
              border: "1.5px solid var(--line)",
              boxShadow: "0 24px 48px -20px rgba(30, 8, 16, .45)",
            }}
          >
            {NAV.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                onClick={() => setOpen(false)}
                className={`block rounded-2xl px-4 py-3 text-base outline-none transition-colors hover:bg-white/70 focus-visible:bg-white/70 ${active === link.id ? "font-semibold" : "font-medium"}`}
                style={{ color: "var(--chip-ink)" }}
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- hero ---------- */

// Telas largas: palco 16:10 com tudo posicionado em % e fontes em cqw (largura do palco).
function StageLayout(props) {
  const { index, select, step } = props;
  return (
    <div
      className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2"
      style={{ height: "var(--stage-h)", width: "calc(var(--stage-h) * 1.6)", containerType: "size" }}
    >
      <div className="absolute z-30" style={{ left: "8.6%", top: "11%" }}>
        <Kicker style={{ fontSize: "2.7cqw" }}>Deliciosamente cremoso</Kicker>
      </div>
      <BigTitle style={{ left: "8.2%", top: "16.9%", fontSize: "15cqw" }} />
      <div className="absolute z-30" style={{ right: "13.2%", top: "40.6%" }}>
        <Kicker style={{ fontSize: "2.8cqw" }}>Feito com amor!</Kicker>
      </div>
      <div className="absolute z-30" style={{ left: "8.6%", top: "47%", width: "26.5%" }}>
        <Intro style={{ fontSize: "clamp(14px, 1.28cqw, 21px)" }} />
        <div style={{ marginTop: "clamp(18px, 2.6cqw, 36px)" }}>
          <BuyButton {...props} />
        </div>
      </div>
      {/* Tudo em cqw para o seletor nunca invadir a bola de sorvete mais larga (chocolate, até 63% do palco). */}
      <div className="absolute z-30" style={{ right: "13.2%", top: "54%" }}>
        <FlavorPicker
          index={index}
          select={select}
          step={step}
          size="clamp(30px, 3.1cqw, 56px)"
          btn="clamp(30px, 2.9cqw, 48px)"
          gap="0.5cqw"
          align="end"
        />
      </div>
      <ConeStage {...props} style={{ left: "49.5%", bottom: "7%", height: "80%", aspectRatio: "0.6", transform: "translateX(-50%)" }} />
    </div>
  );
}

// Celulares e telas em retrato: arte quadrada no topo, conteúdo empilhado abaixo.
function StackLayout(props) {
  const { index, select, step } = props;
  return (
    <div className="relative z-10 pb-14">
      <div className="relative mx-auto" style={{ width: "min(100%, 64svh)", aspectRatio: "1 / 1", containerType: "inline-size" }}>
        <div className="absolute z-30" style={{ left: "8.6cqw", top: "6.5cqw" }}>
          <Kicker style={{ fontSize: "5.6cqw" }}>Deliciosamente cremoso</Kicker>
        </div>
        <BigTitle style={{ left: "8.2cqw", top: "14.6cqw", fontSize: "15.5cqw" }} />
        <ConeStage {...props} style={{ left: "50%", top: "14cqw", width: "48cqw", height: "80cqw", transform: "translateX(-50%)" }} />
      </div>
      <div className="relative z-30 mx-auto flex max-w-xl flex-col px-5 sm:px-8">
        <div className="self-end">
          <Kicker style={{ fontSize: "clamp(22px, 6vw, 34px)" }}>Feito com amor!</Kicker>
        </div>
        <Intro className="mt-5" style={{ fontSize: 16 }} />
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-6">
          <BuyButton {...props} />
          <FlavorPicker index={index} select={select} step={step} size="44px" align="start" />
        </div>
      </div>
    </div>
  );
}

function Credit({ flavor }) {
  return (
    <a
      href={flavor.credit.href}
      target="_blank"
      rel="noopener noreferrer"
      className="absolute bottom-3 right-3 z-30 rounded-full px-3 py-1 font-medium shadow-sm outline-none transition-colors duration-700 hover:underline focus-visible:ring-2 focus-visible:ring-white"
      style={{ fontSize: 12.5, color: "var(--chip-ink)", backgroundColor: "var(--chip)" }}
    >
      Foto: {flavor.credit.by} / {flavor.credit.site}
    </a>
  );
}

function Hero({ stage, shared, heroRef }) {
  return (
    <section
      id="inicio"
      ref={heroRef}
      aria-labelledby="inicio-titulo"
      className="relative isolate overflow-hidden transition-colors duration-700"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--title)",
        minHeight: stage ? "max(640px, 100svh)" : "100svh",
        paddingTop: stage ? 0 : HEADER_H.stack,
      }}
    >
      <Drips flavor={shared.flavor} reduce={shared.reduce} style={{ height: stage ? "calc(var(--stage-h) * .72)" : "50%" }} />
      {stage ? <StageLayout {...shared} /> : <StackLayout {...shared} />}
      <Credit flavor={shared.flavor} />
    </section>
  );
}

/* ---------- peças das seções ---------- */

function Section({ id, tone = "cream", labelledBy, children }) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="relative isolate overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: tone === "pastel" ? "var(--pastel)" : CREAM_WHITE, color: "var(--deep)", scrollMarginTop: HEADER_H.stageSolid }}
    >
      {children}
    </section>
  );
}

// Títulos entram desfocados e sobem um pouco; já começam visíveis.
function SectionTitle({ id, className = "", children }) {
  return (
    <motion.h2
      id={id}
      className={`m-0 text-balance font-semibold ${className}`}
      style={{ fontSize: "clamp(2.1rem, 1.2rem + 3.6vw, 4.25rem)", lineHeight: 1.04, letterSpacing: "-0.025em" }}
      initial={{ opacity: 0.4, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
    >
      {children}
    </motion.h2>
  );
}

function Lead({ className = "", children }) {
  return (
    <p className={`m-0 max-w-[46ch] text-lg leading-relaxed transition-colors duration-700 ${className}`} style={{ color: "var(--muted)" }}>
      {children}
    </p>
  );
}

// Etiqueta que marca os dados de exemplo (preço, endereço, horários, avaliações).
function Tag({ children = "Exemplo" }) {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-semibold uppercase leading-4 tracking-[0.06em]"
      style={{ borderColor: "currentColor" }}
    >
      {children}
    </span>
  );
}

// Granulado discreto nas bordas das seções claras, nas cores do sabor escolhido.
function EdgeSprinkles({ seed, colors, count = 16 }) {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => {
      const left = i % 2 === 0;
      return {
        x: left ? 0.6 + r() * 3.4 : 96 + r() * 3.4,
        y: 3 + r() * 94,
        rot: Math.round(r() * 180),
        dot: r() < 0.2,
        w: r1(0.8 + r() * 0.5),
      };
    });
  }, [seed, count]);
  if (!colors.length) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {items.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full transition-colors duration-700"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.dot ? "clamp(5px, 0.55vw, 8px)" : `clamp(${r1(11 * s.w)}px, ${r1(1.25 * s.w)}vw, ${r1(20 * s.w)}px)`,
            height: s.dot ? "clamp(5px, 0.55vw, 8px)" : "clamp(4.5px, 0.45vw, 6.5px)",
            transform: `rotate(${s.rot}deg)`,
            backgroundColor: colors[i % colors.length],
          }}
        />
      ))}
    </div>
  );
}

function Stepper({ value, onChange, label, min = 1, max = 20, small = false, tone = "light" }) {
  const box = small ? "h-9 w-9" : "h-10 w-10";
  const onChip = tone === "chip";
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex shrink-0 items-center rounded-full p-1 ${small ? "h-11" : "h-12"}`}
      style={{
        backgroundColor: onChip ? "var(--chip)" : CREAM_WHITE,
        color: onChip ? "var(--chip-ink)" : "var(--deep)",
        border: "1.5px solid var(--line)",
        transition: COLORS_T,
      }}
    >
      <button
        type="button"
        aria-label="Diminuir"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={`grid ${box} place-items-center rounded-full outline-none transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[color:var(--line)] disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Minus size={17} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <span aria-live="polite" className="min-w-[2.25rem] text-center text-lg font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Aumentar"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={`grid ${box} place-items-center rounded-full outline-none transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[color:var(--line)] disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Plus size={17} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>
  );
}

// Casquinha recortada em pé na poça de calda (cards, combo). land: pousa com a mola do hero ao aparecer.
function ConeFigure({ flavor, land = true, style }) {
  return (
    <motion.div
      className="absolute"
      style={{ aspectRatio: "0.6", transformOrigin: "50% 92%", left: "50%", x: "-50%", ...style }}
      initial={land ? { rotate: -15, scale: 0.8, opacity: 0.4 } : false}
      whileInView={land ? { rotate: 0, scale: 1, opacity: 1 } : undefined}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ ...SPRING, opacity: { duration: 0.3 } }}
    >
      <Puddle part="back" />
      <div className="absolute inset-0">
        <ConeImage flavor={flavor} lazy small decorative />
      </div>
      <Puddle part="front" />
    </motion.div>
  );
}

function FavButton({ on, name, onToggle, className = "" }) {
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      aria-label={`Favoritar ${name}`}
      title={on ? "Nos seus favoritos" : "Favoritar"}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      whileTap={{ scale: 0.85 }}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${FOCUS_INK} ${className}`}
    >
      <motion.span key={on ? "on" : "off"} initial={{ scale: on ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>
        <Heart size={22} strokeWidth={2.2} fill={on ? "currentColor" : "none"} aria-hidden="true" className="block" />
      </motion.span>
    </motion.button>
  );
}

function AddButton({ name, onAdd, className = "" }) {
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);
  return (
    <motion.button
      type="button"
      onClick={() => {
        onAdd();
        setAdded(true);
      }}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className={`relative inline-flex h-12 w-full items-center justify-center overflow-hidden whitespace-nowrap rounded-full px-5 text-[15px] font-semibold ${FOCUS_INK} ${className}`}
      style={{
        backgroundColor: "var(--accent)",
        color: "var(--accent-ink)",
        boxShadow: "0 12px 24px -14px var(--accent), inset 0 1px 0 rgba(255,255,255,.3), inset 0 -2px 0 rgba(0,0,0,.14)",
        transition: COLORS_T,
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={added ? "ok" : "add"}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="flex items-center gap-2"
        >
          {added ? (
            <Check size={18} strokeWidth={2.6} aria-hidden="true" />
          ) : (
            // Em cards estreitos (quatro colunas a partir de 1024 px) o ícone sai e o texto cabe numa linha.
            <Plus size={18} strokeWidth={2.6} aria-hidden="true" className="[@container(max-width:250px)]:hidden" />
          )}
          {added ? "Adicionado!" : "Adicionar ao Pedido"}
          <span className="sr-only">: {name}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* ---------- 1. faixa de qualidades ---------- */

function Marquee({ reduce }) {
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const inView = useInView(wrapRef, { margin: "120px" });
  const x = useMotionValue(0);

  // Quatro cópias iguais; ao andar uma cópia inteira, volta ao começo sem emenda.
  useAnimationFrame((_, delta) => {
    if (reduce || paused || !inView) return;
    const copy = (trackRef.current?.scrollWidth ?? 0) / 4;
    if (!copy) return;
    let next = x.get() - (Math.min(delta, 64) / 1000) * MARQUEE_SPEED;
    if (next <= -copy) next += copy;
    x.set(next);
  });

  const group = (copy) => (
    <ul key={copy} aria-hidden={copy > 0 ? "true" : undefined} className="m-0 flex shrink-0 list-none items-center p-0">
      {CLAIMS.map((claim) => (
        <li key={claim} className="flex items-center whitespace-nowrap">
          <span className="px-5 sm:px-8">{claim}</span>
          <IceCreamCone size={22} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={wrapRef}
      className="relative z-10 overflow-hidden font-semibold transition-colors duration-700"
      style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)", fontSize: "clamp(1.15rem, 0.9rem + 1.1vw, 1.9rem)", letterSpacing: "-0.01em" }}
    >
      {reduce ? (
        <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-2 gap-y-1 px-5 py-4 sm:py-5">
          {CLAIMS.map((claim, i) => (
            <li key={claim} className="flex items-center gap-2 whitespace-nowrap">
              {i > 0 && <IceCreamCone size={20} strokeWidth={2} aria-hidden="true" />}
              <span className="px-2">{claim}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <motion.div ref={trackRef} className="flex w-max py-4 sm:py-5" style={{ x }}>
            {[0, 1, 2, 3].map(group)}
          </motion.div>
          <div
            className="pointer-events-none absolute inset-y-0 right-0 flex w-24 items-center justify-end pr-3 sm:w-28 sm:pr-5"
            style={{ background: "linear-gradient(90deg, transparent, var(--accent) 55%)" }}
          >
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Continuar a faixa" : "Pausar a faixa"}
              title={paused ? "Continuar" : "Pausar"}
              className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent-ink)]"
              style={{ border: "1.5px solid currentColor" }}
            >
              {paused ? <Play size={15} strokeWidth={2.4} aria-hidden="true" /> : <Pause size={15} strokeWidth={2.4} aria-hidden="true" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- 2. nossos sabores exclusivos ---------- */

function FlavorCard({ flavor, i, active, fav, onSelect, onAdd, onFav }) {
  return (
    <motion.li
      id={`sabor-${flavor.id}`}
      className="list-none"
      style={{ ...cssVars(flavor), containerType: "inline-size", scrollMarginTop: 120 }}
      initial={{ opacity: 0.35, y: 56 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: i * 0.08 }}
    >
      {/* Clicar em qualquer parte do card leva o sabor para o topo e recolore a página. */}
      <motion.article
        onClick={onSelect}
        animate={{ y: active ? -8 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="group relative grid h-full cursor-pointer grid-cols-[minmax(0,38%)_minmax(0,1fr)] content-start gap-x-4 rounded-[2rem] p-4 sm:flex sm:flex-col sm:rounded-[50cqw_50cqw_2rem_2rem] sm:p-5 sm:pt-6"
        style={{
          backgroundColor: "var(--bg)",
          color: "var(--ink)",
          boxShadow: active
            ? `0 0 0 4px ${CREAM_WHITE}, 0 0 0 7px var(--accent), 0 30px 50px -30px rgba(40, 10, 20, .6)`
            : "0 22px 44px -32px rgba(40, 10, 20, .55)",
          transition: "box-shadow .35s ease",
        }}
      >
        <button type="button" aria-pressed={active} aria-label={`Mostrar ${flavor.name} no topo da página`} className={`relative block w-full rounded-[1.5rem] ${FOCUS_INK}`}>
          <span className="relative block aspect-[4/5] w-full sm:aspect-square">
            <span className="absolute inset-0 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-2">
              <ConeFigure flavor={flavor} style={{ bottom: "9%", height: "86%" }} />
            </span>
          </span>
        </button>
        <div className="flex min-w-0 flex-col sm:mt-4 sm:flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="m-0 text-balance text-xl font-semibold leading-tight xl:text-2xl">{flavor.name}</h3>
            {/* No celular o coração fica ao lado do nome; do sm em diante, no ombro do arco, ao lado da casquinha. */}
            <FavButton
              on={fav}
              name={flavor.name}
              onToggle={onFav}
              className="-mr-2 -mt-1.5 text-[color:var(--ink)] transition-colors hover:bg-white/20 sm:absolute sm:right-3 sm:top-[calc(50cqw-1.375rem)] sm:m-0 sm:bg-[color:var(--chip)] sm:text-[color:var(--chip-ink)] sm:shadow-[0_8px_18px_-10px_rgba(30,8,16,.6)] sm:hover:bg-[color:var(--chip)]"
            />
          </div>
          <p className="m-0 mt-1.5 text-[15px] leading-snug">{flavor.desc}</p>
          <ul aria-label="Ingredientes principais" className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
            {flavor.ingredients.map((item) => (
              <li key={item} className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center gap-2.5 pt-4">
            <span className="text-2xl font-semibold tabular-nums">{brl(PRECOS.casquinha[flavor.id])}</span>
            {PRECOS.exemplo && <Tag />}
          </div>
        </div>
        <AddButton name={flavor.name} onAdd={onAdd} className="col-span-2 mt-4 sm:col-span-1 sm:mt-5" />
      </motion.article>
    </motion.li>
  );
}

function Catalog({ index, select, favs, toggleFav, addFlavor, colors }) {
  return (
    <Section id="sabores" tone="cream" labelledBy="sabores-titulo">
      <EdgeSprinkles seed={3} colors={colors} />
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 lg:pb-32 lg:pt-28">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <SectionTitle id="sabores-titulo" className="max-w-[14ch]">
            Nossos Sabores Exclusivos
          </SectionTitle>
          <Lead>Toque num sabor e a página inteira ganha a cor dele. Escolha, adicione ao pedido e envie pelo WhatsApp.</Lead>
        </div>
        <ul className="m-0 mt-12 grid list-none gap-5 p-0 sm:mt-16 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
          {FLAVORS.map((f, i) => (
            <FlavorCard
              key={f.id}
              flavor={f}
              i={i}
              active={i === index}
              fav={favs.includes(f.id)}
              onSelect={() => select(i)}
              onFav={() => toggleFav(f.id)}
              onAdd={() => addFlavor(f.id)}
            />
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------- 3. por que somos irresistíveis? ---------- */

function PhotoArch({ reduce }) {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="relative m-0 w-full max-w-[580px] justify-self-center" style={{ containerType: "inline-size" }}>
      {/* Moldura creme em arco com a foto dentro. A janela abre a partir do centro quando entra na tela;
          a sombra fica numa camada à parte para o recorte da animação não cortá-la. */}
      <motion.div className="relative" initial={reduce ? false : "closed"} whileInView="open" viewport={{ once: true, amount: 0.3 }}>
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-[2.5rem] lg:rounded-[50cqw_50cqw_3rem_3rem]"
          style={{ boxShadow: "0 34px 64px -40px rgba(40, 10, 20, .5)" }}
          variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
          transition={{ duration: 1.25, ease: EASE_OUT }}
        />
        <motion.div
          className="relative rounded-[2.5rem] p-2 lg:rounded-[50cqw_50cqw_3rem_3rem]"
          style={{ backgroundColor: CREAM_WHITE }}
          variants={{
            closed: { clipPath: "inset(14% 14% 14% 14% round 48px)" },
            open: { clipPath: "inset(0% 0% 0% 0% round 0px)" },
          }}
          transition={{ duration: 1.25, ease: EASE_OUT }}
        >
          <div
            className="relative aspect-[4/3] overflow-hidden rounded-[2rem] transition-colors duration-700 lg:aspect-[4/5] lg:rounded-[calc(50cqw_-_0.5rem)_calc(50cqw_-_0.5rem)_2.5rem_2.5rem]"
            style={{ backgroundColor: "var(--pastel)" }}
          >
            {broken ? (
              <div className="grid h-full w-full place-items-center" style={{ color: "var(--deep)" }}>
                <IceCreamCone size={72} strokeWidth={1.5} aria-hidden="true" />
              </div>
            ) : (
              <motion.img
                src={VITRINE.src}
                alt={VITRINE.alt}
                loading="lazy"
                decoding="async"
                onError={() => setBroken(true)}
                className="absolute inset-0 block h-full w-full object-cover"
                style={{ objectPosition: "62% 58%" }}
                variants={{ closed: { scale: 1.16 }, open: { scale: 1 } }}
                transition={{ duration: 1.6, ease: EASE_OUT }}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
      <figcaption className="mt-3 flex justify-center lg:justify-start">
        <a
          href={VITRINE.credit.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`rounded-full px-3 py-1 text-[12.5px] font-medium underline-offset-4 hover:underline ${FOCUS_LIGHT}`}
          style={{ color: "var(--muted)" }}
        >
          Foto: {VITRINE.credit.by} / {VITRINE.credit.site}
        </a>
      </figcaption>
    </figure>
  );
}

// Bola de sorvete com três gotas escorrendo, nas cores do sabor escolhido.
function ScoopBadge({ icon: Icon }) {
  return (
    <span className="relative grid h-[72px] w-[72px] shrink-0 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="absolute inset-0 block h-full w-full overflow-visible">
        <g className="transition-colors duration-700" style={{ fill: "var(--bg)" }}>
          <circle cx="32" cy="27" r="24" />
          <rect x="12.5" y="30" width="8" height="24" rx="4" />
          <rect x="27.5" y="36" width="9" height="25" rx="4.5" />
          <rect x="43" y="30" width="7" height="20" rx="3.5" />
        </g>
        <ellipse cx="21" cy="14" rx="7" ry="3.6" fill="#fff" opacity="0.35" transform="rotate(-32 21 14)" />
      </svg>
      <Icon size={28} strokeWidth={2} className="relative transition-colors duration-700" style={{ color: "var(--ink)", marginTop: -8 }} />
    </span>
  );
}

function ReasonItem({ reason, i }) {
  const Icon = reason.icon;
  return (
    <motion.li
      className="flex items-start gap-5"
      initial={{ opacity: 0.35, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: i * 0.12 }}
    >
      <ScoopBadge icon={Icon} />
      <div className="pt-2">
        <h3 className="m-0 text-xl font-semibold leading-tight sm:text-[1.6rem]">{reason.title}</h3>
        <p className="m-0 mt-2 max-w-[44ch] text-base leading-relaxed transition-colors duration-700 sm:text-lg" style={{ color: "var(--muted)" }}>
          {reason.text}
        </p>
      </div>
    </motion.li>
  );
}

function WhyUs({ reduce, colors }) {
  return (
    <Section id="diferenciais" tone="pastel" labelledBy="diferenciais-titulo">
      <HangingDrips drips={HANG_DIFERENCIAIS} />
      <EdgeSprinkles seed={7} colors={colors} />
      {/* O título vem primeiro na leitura; no desktop a foto passa para a coluna da esquerda. */}
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div>
          <SectionTitle id="diferenciais-titulo" className="max-w-[13ch]">
            Por que somos irresistíveis?
          </SectionTitle>
          <Lead className="mt-5">Cada casquinha é 100% artesanal, feita com ingredientes frescos e sem conservantes.</Lead>
          <ul className="m-0 mt-10 list-none space-y-8 p-0">
            {REASONS.map((reason, i) => (
              <ReasonItem key={reason.title} reason={reason} i={i} />
            ))}
          </ul>
        </div>
        <div className="lg:order-first">
          <PhotoArch reduce={reduce} />
        </div>
      </div>
    </Section>
  );
}

/* ---------- 4. monte seu combo ---------- */

// Gotas de creme penduradas numa borda reta. Posições fixas por semente; no celular
// metade delas some e as que ficam encurtam (--k), para não lotar a borda.
const makeHang = (seed, n) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => ({
    left: r1(5 + ((i + 0.5) / n) * 90 + (r() - 0.5) * (50 / n)),
    w: Math.round(22 + r() * 20),
    len: Math.round(30 + r() * 60),
  }));
};
const HANG_BANNER = makeHang(41, 12);
const HANG_DIFERENCIAIS = makeHang(7, 16);
const HANG_CONTATO = makeHang(19, 16);

// O creme (ou o pastel) da seção de cima escorre para dentro da de baixo; as gotas crescem ao aparecer.
// className define a faixa horizontal: no banner do combo ela começa depois dos cantos arredondados.
function HangingDrips({ drips, fill = CREAM_WHITE, className = "inset-x-0" }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 -z-10 [--k:.55] sm:[--k:.8] lg:[--k:1] ${className}`}
      style={{ transformOrigin: "50% 0%" }}
      initial={{ scaleY: 0.3 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.15 }}
    >
      {drips.map((d, i) => (
        <span
          key={i}
          className={`absolute top-0 block rounded-b-full transition-colors duration-700 ${i % 2 ? "hidden sm:block" : ""}`}
          style={{
            left: `${d.left}%`,
            width: `calc(${d.w}px * (0.4 + var(--k) * 0.6))`,
            height: `calc(var(--k) * ${d.len}px)`,
            transform: "translateX(-50%)",
            backgroundColor: fill,
          }}
        />
      ))}
    </motion.div>
  );
}

// Borda de calda ondulada no topo de uma seção, na cor da seção de cima.
function SeamWave({ fill = CREAM_WHITE }) {
  return (
    <svg
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 block h-6 w-full sm:h-8 lg:h-10"
    >
      <path d="M0 0H1200V16C1080 30 960 6 840 16S600 32 480 18S240 4 120 16S40 26 0 20Z" style={{ fill }} />
    </svg>
  );
}

function ComboSlot({ id, i, next, onTake }) {
  const f = id ? flavorById(id) : null;
  return (
    <li className="list-none" style={{ containerType: "inline-size" }}>
      <div
        className="relative aspect-[3/4] rounded-[50cqw_50cqw_1.25rem_1.25rem] transition-colors duration-500"
        style={{
          backgroundColor: "color-mix(in srgb, var(--cream) 50%, transparent)",
          border: f ? "2px solid transparent" : `2px dashed color-mix(in srgb, var(--ink) ${next ? 70 : 38}%, transparent)`,
        }}
      >
        <AnimatePresence mode="popLayout">
          {f ? (
            <motion.div
              key={`${f.id}-${i}`}
              className="absolute"
              style={{ ...cssVars(f), left: "50%", x: "-50%", bottom: "10%", height: "82%", aspectRatio: "0.6", transformOrigin: "50% 92%" }}
              initial={{ opacity: 0, rotate: -15, scale: 0.8, y: -36 }}
              animate={{ opacity: 1, rotate: 0, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: 24, transition: { duration: 0.25, ease: [0.55, 0, 1, 0.45] } }}
              transition={{ ...SPRING, opacity: { duration: 0.2 } }}
            >
              <Puddle part="back" />
              <div className="absolute inset-0">
                <ConeImage flavor={f} decorative />
              </div>
              <Puddle part="front" />
            </motion.div>
          ) : (
            <motion.span
              key="vazio"
              className="absolute inset-0 grid place-items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Plus size={28} strokeWidth={2.2} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
        {f && (
          <button
            type="button"
            onClick={onTake}
            aria-label={`Tirar ${f.name} do combo`}
            title="Tirar do combo"
            className={`absolute -right-1.5 -top-1.5 grid h-9 w-9 place-items-center rounded-full ${FOCUS_INK}`}
            style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)", border: "1.5px solid var(--line)" }}
          >
            <X size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="m-0 mt-2.5 text-center text-sm font-semibold leading-tight">{f ? f.name : `Sabor ${i + 1}`}</p>
    </li>
  );
}

function ComboCounter({ slots, suggested }) {
  const filled = slots.filter(Boolean).length;
  return (
    <div className="flex items-center gap-3">
      <span className="flex gap-1.5" aria-hidden="true">
        {slots.map((id, i) => (
          <motion.span
            key={i}
            className="block h-4 w-4 rounded-full"
            animate={{ scale: id ? 1 : 0.8 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            style={{ backgroundColor: id ? flavorById(id).syrup : "transparent", border: "2px solid var(--ink)" }}
          />
        ))}
      </span>
      <p className="m-0 font-semibold tabular-nums" aria-live="polite">
        {filled === COMBO.sabores ? (suggested ? "Sugestão da casa" : "Combo completo!") : `${filled} de ${COMBO.sabores} sabores`}
      </p>
    </div>
  );
}

// Trio que o combo já traz montado: as casquinhas caem nas vagas quando o banner aparece.
const SUGESTAO = ["morango", "chocolate", "manga"];

function ComboSection({ onAddCombo, colors }) {
  const reduce = useReducedMotion() ?? false;
  const [slots, setSlots] = useState(() => Array(COMBO.sabores).fill(null));
  const [suggested, setSuggested] = useState(true);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const slotsRef = useRef(null);
  const seen = useInView(slotsRef, { once: true, amount: 0.4 });
  const filled = slots.filter(Boolean).length;
  const full = filled === COMBO.sabores;
  const missing = COMBO.sabores - filled;
  const nextSlot = slots.indexOf(null);

  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(timer);
  }, [done]);

  // Quando o banner entra na tela, a sugestão cai vaga por vaga com a mola do hero.
  useEffect(() => {
    if (!seen) return undefined;
    const timers = SUGESTAO.map((id, i) =>
      setTimeout(
        () =>
          setSlots((s) => {
            if (s[i]) return s;
            const nextSlots = [...s];
            nextSlots[i] = id;
            return nextSlots;
          }),
        reduce ? 0 : 200 + i * 180
      )
    );
    return () => timers.forEach(clearTimeout);
  }, [seen, reduce]);

  // Vai para a primeira vaga livre; com o combo cheio, troca o último sabor.
  const put = (id) => {
    setSuggested(false);
    setSlots((s) => {
      const free = s.indexOf(null);
      const i = free < 0 ? s.length - 1 : free;
      const nextSlots = [...s];
      nextSlots[i] = id;
      return nextSlots;
    });
  };
  const take = (i) => {
    setSuggested(false);
    setSlots((s) => s.map((x, j) => (j === i ? null : x)));
  };
  // Completa as vagas vazias; com o combo cheio, sorteia os três de novo.
  const surprise = () => {
    setSuggested(false);
    const pick = () => FLAVORS[Math.floor(Math.random() * N)].id;
    setSlots((s) => (s.every(Boolean) ? s.map(pick) : s.map((x) => x ?? pick())));
  };
  const add = () => {
    if (!full) return;
    onAddCombo(slots, qty);
    setDone(true);
    setQty(1);
  };

  return (
    <Section id="combo" tone="cream" labelledBy="combo-titulo">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
        <motion.div
          className="relative isolate overflow-hidden rounded-[2.5rem] px-6 pb-10 pt-20 sm:rounded-[3rem] sm:px-10 sm:pt-24 lg:px-16 lg:pb-14 lg:pt-32"
          style={{ backgroundColor: "var(--bg)", color: "var(--ink)", transition: COLORS_T, boxShadow: "0 40px 70px -48px rgba(40, 10, 20, .7)" }}
          initial={{ opacity: 0.5, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: EASE_OUT }}
        >
          <HangingDrips drips={HANG_BANNER} className="inset-x-10 sm:inset-x-14" />
          <EdgeSprinkles seed={23} colors={colors} count={12} />
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
            <div>
              <SectionTitle id="combo-titulo">Monte seu Combo</SectionTitle>
              <p className="m-0 mt-4 text-balance font-semibold" style={{ fontSize: "clamp(1.45rem, 1rem + 1.9vw, 2.4rem)", lineHeight: 1.12, letterSpacing: "-0.02em" }}>
                {COMBO.oferta}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="text-4xl font-semibold tabular-nums">{brl(PRECOS.combo)}</span>
                {PRECOS.exemplo && <Tag />}
              </div>
              <p className="m-0 mt-4 max-w-[44ch] text-base leading-relaxed sm:text-lg">
                O combo já vem com uma sugestão da casa: toque num sabor para trocar o último, tire qualquer um no X ou sorteie. A calda extra vai na casquinha que você quiser: é só avisar nas observações do pedido.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Stepper value={qty} onChange={setQty} label="Quantidade de combos" tone="chip" />
                <motion.button
                  type="button"
                  onClick={add}
                  disabled={!full}
                  whileTap={full ? { scale: 0.97 } : undefined}
                  className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold disabled:cursor-not-allowed ${FOCUS_INK}`}
                  style={{
                    backgroundColor: full || done ? "var(--accent)" : "transparent",
                    color: full || done ? "var(--accent-ink)" : "var(--ink)",
                    border: full || done ? "1.5px solid var(--accent)" : "1.5px dashed var(--line)",
                    boxShadow: full ? "0 14px 28px -14px var(--accent), inset 0 1px 0 rgba(255,255,255,.3)" : "none",
                    transition: COLORS_T,
                  }}
                >
                  {done ? (
                    <>
                      <Check size={18} strokeWidth={2.6} aria-hidden="true" /> Combo adicionado!
                    </>
                  ) : full ? (
                    <>
                      <Plus size={18} strokeWidth={2.6} aria-hidden="true" /> Adicionar combo ao pedido
                    </>
                  ) : (
                    `Escolha mais ${plural(missing, "sabor", "sabores")}`
                  )}
                </motion.button>
              </div>
              {qty > 1 && (
                <p className="m-0 mt-3 font-semibold tabular-nums">
                  {qty} × {brl(PRECOS.combo)} = {brl(PRECOS.combo * qty)}
                </p>
              )}
            </div>

            <div>
              <ol ref={slotsRef} aria-label="Sabores do combo" className="m-0 grid grid-cols-3 gap-3 p-0 sm:gap-5">
                {slots.map((id, i) => (
                  <ComboSlot key={i} id={id} i={i} next={i === nextSlot} onTake={() => take(i)} />
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <ComboCounter slots={slots} suggested={suggested} />
                <button
                  type="button"
                  onClick={surprise}
                  className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${FOCUS_INK}`}
                  style={{ border: "1.5px solid currentColor" }}
                >
                  <Shuffle size={17} strokeWidth={2.4} aria-hidden="true" /> Sortear sabores
                </button>
              </div>
              <div role="group" aria-label={full ? "Trocar o último sabor do combo" : "Adicionar sabor ao combo"} className="mt-5 flex flex-wrap gap-2.5">
                {FLAVORS.map((f) => (
                  <motion.button
                    key={f.id}
                    type="button"
                    onClick={() => put(f.id)}
                    whileTap={{ scale: 0.95 }}
                    className={`inline-flex h-12 items-center gap-2 rounded-full py-1 pl-1 pr-4 text-sm font-semibold ${FOCUS_INK}`}
                    style={{ ...cssVars(f), backgroundColor: "var(--chip)", color: "var(--chip-ink)", border: "1.5px solid var(--line)" }}
                  >
                    <MiniCone flavor={f} size={38} />
                    {f.name}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

/* ---------- 5. quem prova, ama ---------- */

const TILTS = [-2.2, 1.6, -1.2, 2];

function Stars({ value }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Nota ${value} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={19} strokeWidth={1.8} aria-hidden="true" style={{ color: "#B87708", fill: i < value ? "#E9A23B" : "none" }} />
      ))}
    </span>
  );
}

function Avatar({ name, flavor }) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-base font-semibold"
      style={{ backgroundColor: flavor.bg, color: flavor.ink, boxShadow: "inset 0 0 0 2px rgba(255,255,255,.55)" }}
    >
      {initials}
    </span>
  );
}

// Cada depoimento leva o sabor que cita: a casquinha recortada pousa na borda do card e o
// rodapé do card fica na cor de chip desse sabor. Cards ímpares descem um pouco (desencontrados).
function ReviewCard({ review, i }) {
  const f = flavorById(review.sabor) || FLAVORS[0];
  const tilt = TILTS[i % TILTS.length];
  return (
    <motion.li
      className={`relative list-none self-start ${i % 2 ? "sm:mt-14" : ""}`}
      style={cssVars(f)}
      initial={{ opacity: 0.35, y: 64, rotate: tilt + (i % 2 ? 9 : -9) }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: "spring", stiffness: 120, damping: 15, delay: i * 0.09, opacity: { duration: 0.5, delay: i * 0.09 } }}
    >
      <figure
        className="relative m-0 flex flex-col rounded-[2rem] p-6 pt-7 sm:p-7"
        style={{ backgroundColor: CREAM_WHITE, color: "var(--deep)", boxShadow: "0 24px 44px -30px rgba(40, 10, 20, .5)" }}
      >
        <span aria-hidden="true" className="absolute -top-12 right-5 block h-28 w-[70px]">
          <ConeFigure flavor={f} style={{ bottom: "6%", height: "94%" }} />
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pr-20">
          <Stars value={review.nota} />
          {review.verificado ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}>
              <BadgeCheck size={15} strokeWidth={2.4} aria-hidden="true" /> Compra Verificada
            </span>
          ) : (
            review.exemplo && <Tag />
          )}
        </div>
        <blockquote className="m-0 mt-5 text-[17px] leading-relaxed">“{review.texto}”</blockquote>
        <figcaption className="mt-6 flex items-center gap-3 rounded-[1.4rem] p-2 pr-4" style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}>
          <Avatar name={review.nome} flavor={f} />
          <div className="min-w-0">
            <p className="m-0 font-semibold">{review.nome}</p>
            <p className="m-0 mt-0.5 text-sm">{f.name}</p>
          </div>
        </figcaption>
      </figure>
    </motion.li>
  );
}

// 4. Abertura centralizada e empilhada, diferente do título-à-esquerda dos sabores.
function Testimonials({ colors }) {
  return (
    <Section id="depoimentos" tone="pastel" labelledBy="depoimentos-titulo">
      <SeamWave />
      <EdgeSprinkles seed={13} colors={colors} />
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
          <SectionTitle id="depoimentos-titulo">Quem Prova, Ama</SectionTitle>
          {DEPOIMENTOS.some((d) => d.exemplo) && (
            <Lead>Estas avaliações são exemplos do formato. As reais entram aqui com o selo Compra Verificada.</Lead>
          )}
        </div>
        <ul className="m-0 mt-20 grid list-none gap-x-6 gap-y-16 p-0 sm:mt-24 sm:grid-cols-2 xl:grid-cols-4">
          {DEPOIMENTOS.map((review, i) => (
            <ReviewCard key={review.nome} review={review} i={i} />
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------- 6. horários (e endereço, se preenchido) + sacola ---------- */

function LocationPane({ status, flavor }) {
  const endereco = LOJA.endereco;
  return (
    <div className="relative flex flex-col p-7 transition-colors duration-700 sm:p-10" style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}>
      <div className="flex flex-wrap items-center gap-3">
        <p
          className="m-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-700"
          style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}
        >
          <span aria-hidden="true" className="block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: status.aberto ? "#1C8C58" : "#B3261E" }} />
          {status.texto}
        </p>
        {LOJA.exemplo && <Tag />}
      </div>

      {endereco && (
        <div className="mt-9 flex gap-4">
          <MapPin size={24} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" />
          <div>
            <h3 className="m-0 text-lg font-semibold">Endereço</h3>
            <address className="mt-1 not-italic leading-relaxed">
              {endereco.rua}
              <br />
              {endereco.bairro} · {endereco.cidade}
            </address>
          </div>
        </div>
      )}

      <div className={`${endereco ? "mt-8" : "mt-9"} flex gap-4`}>
        <Clock size={24} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-lg font-semibold">Horários</h3>
          <ul className="m-0 mt-2 list-none space-y-1 p-0">
            {LOJA.horarios.map((turno) => {
              const hoje = status.day >= turno.de && status.day <= turno.ate;
              return (
                <li
                  key={turno.dias}
                  className={`-mx-3 flex flex-wrap items-center justify-between gap-x-4 rounded-full px-3 py-1.5 transition-colors duration-700 ${hoje ? "font-semibold" : ""}`}
                  style={hoje ? { backgroundColor: "var(--chip)", color: "var(--chip-ink)" } : undefined}
                >
                  <span>
                    {turno.dias}
                    {hoje ? " (hoje)" : ""}
                  </span>
                  <span className="tabular-nums">
                    {hora(turno.abre)} às {hora(turno.fecha)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="m-0 mt-2 text-sm">Horário de Brasília.</p>
        </div>
      </div>

      {(LOJA.mapa || LOJA.delivery) && (
        <div className="mt-9 flex flex-wrap gap-3">
          {LOJA.mapa && (
            <a
              href={LOJA.mapa}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-12 items-center gap-2 rounded-full px-5 font-semibold ${FOCUS_INK}`}
              style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}
            >
              <Navigation size={18} strokeWidth={2.4} aria-hidden="true" /> Como chegar
            </a>
          )}
          {LOJA.delivery && (
            <a
              href={LOJA.delivery}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-12 items-center gap-2 rounded-full px-5 font-semibold ${FOCUS_INK}`}
              style={{ backgroundColor: "var(--chip)", color: "var(--chip-ink)" }}
            >
              <Bike size={18} strokeWidth={2.4} aria-hidden="true" /> Pedir no delivery
            </a>
          )}
        </div>
      )}

      {/* Com a sacola cheia o painel do pedido fica alto; aqui embaixo a casquinha do sabor escolhido ocupa a sobra. */}
      <div aria-hidden="true" className="relative -mb-4 mt-10 hidden min-h-[260px] flex-1 lg:block">
        <AnimatePresence initial={false}>
          <motion.div
            key={flavor.id}
            className="absolute inset-0"
            initial={{ rotate: -15, scale: 0.8, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
            transition={{ ...SPRING, opacity: { duration: 0.25 } }}
            style={{ transformOrigin: "50% 92%" }}
          >
            <ConeFigure flavor={flavor} land={false} style={{ bottom: "7%", height: "min(86%, 340px)" }} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function LineThumb({ line }) {
  if (line.kind === "casquinha") return <MiniCone flavor={flavorById(line.flavors[0])} size={48} />;
  return (
    <span className="flex -space-x-4" aria-hidden="true">
      {line.flavors.map((id, i) => (
        <MiniCone key={i} flavor={flavorById(id)} size={36} ring />
      ))}
    </span>
  );
}

const INPUT =
  "mt-1.5 block w-full rounded-2xl border-[1.5px] border-[color:var(--line)] bg-[#FFF9FA] px-4 py-3 text-base outline-none transition-shadow caret-[color:var(--accent)] placeholder:text-[color:var(--muted)] focus:ring-2 focus:ring-[color:var(--accent)]";

function OrderPanel({ bag, count, total, setQty, removeLine, clearBag }) {
  const [modo, setModo] = useState("retirada");
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [obs, setObs] = useState("");
  const [erro, setErro] = useState("");
  const addressRef = useRef(null);
  const uid = useSafeId();
  const empty = bag.length === 0;
  const message = empty ? GREETING : orderMessage(bag, total, { modo, nome, endereco, obs });

  useEffect(() => {
    if (erro && (modo !== "entrega" || endereco.trim())) setErro("");
  }, [erro, modo, endereco]);

  const onSend = (e) => {
    if (!empty && modo === "entrega" && !endereco.trim()) {
      e.preventDefault();
      setErro("Informe o endereço de entrega para a gente saber onde levar o pedido.");
      addressRef.current?.focus();
    }
  };

  return (
    <div
      id="pedido"
      className="flex flex-col p-7 transition-colors duration-700 sm:p-10"
      style={{ backgroundColor: "var(--pastel)", color: "var(--deep)", scrollMarginTop: 96 }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="m-0 text-2xl font-semibold">Seu pedido</h3>
        {!empty && (
          <span className="rounded-full px-3 py-1 text-sm font-semibold tabular-nums" style={{ backgroundColor: CREAM_WHITE }}>
            {plural(count, "item", "itens")}
          </span>
        )}
      </div>

      {empty ? (
        <div className="mt-6 flex flex-1 flex-col items-start gap-4 rounded-[1.75rem] p-6" style={{ backgroundColor: CREAM_WHITE }}>
          <span className="grid h-14 w-14 place-items-center rounded-full transition-colors duration-700" style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}>
            <IceCreamCone size={28} strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-lg font-semibold">Sua sacola está vazia.</p>
            <p className="m-0 mt-1 max-w-[46ch] leading-relaxed" style={{ color: "var(--muted)" }}>
              Escolha um sabor ou monte um combo. Se preferir, fale direto com a gente pelo WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#sabores" className={`inline-flex h-11 items-center rounded-full px-5 font-semibold ${FOCUS_LIGHT}`} style={{ border: "1.5px solid var(--line)" }}>
              Ver sabores
            </a>
            <a href="#combo" className={`inline-flex h-11 items-center rounded-full px-5 font-semibold ${FOCUS_LIGHT}`} style={{ border: "1.5px solid var(--line)" }}>
              Montar combo
            </a>
          </div>
        </div>
      ) : (
        <form className="mt-4 flex flex-col" onSubmit={(e) => e.preventDefault()} noValidate>
          <ul className="m-0 list-none p-0">
            <AnimatePresence initial={false}>
              {bag.map((line) => (
                <motion.li
                  key={line.key}
                  layout="position"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 32, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b py-4"
                  style={{ borderColor: "color-mix(in srgb, var(--deep) 14%, transparent)" }}
                >
                  <LineThumb line={line} />
                  <div className="min-w-0">
                    <p className="m-0 font-semibold leading-snug">{lineName(line)}</p>
                    {line.kind === "combo" && (
                      <p className="m-0 mt-0.5 text-sm leading-snug" style={{ color: "var(--muted)" }}>
                        {lineDetail(line)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    aria-label={`Remover ${lineName(line)}`}
                    title="Remover"
                    className={`grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-black/5 ${FOCUS_LIGHT}`}
                  >
                    <Trash2 size={18} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                  <div className="col-start-2 col-end-4 flex items-center justify-between gap-3">
                    <Stepper small value={line.qty} max={99} onChange={(v) => setQty(line.key, v)} label={`Quantidade: ${lineName(line)}`} />
                    <span className="font-semibold tabular-nums">{brl(unitPrice(line) * line.qty)}</span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 text-lg font-semibold">
              Total {PRECOS.exemplo && <Tag />}
            </span>
            <span className="text-2xl font-semibold tabular-nums">{brl(total)}</span>
          </div>

          <fieldset className="m-0 mt-7 min-w-0 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-semibold">Como prefere receber?</legend>
            <div className="inline-flex flex-wrap gap-1 rounded-full p-1" style={{ backgroundColor: CREAM_WHITE, border: "1.5px solid var(--line)" }}>
              {MODOS.map(({ id, label, icon: Icon }) => (
                <label key={id} className="relative cursor-pointer">
                  <input type="radio" name={`${uid}-modo`} value={id} checked={modo === id} onChange={() => setModo(id)} className="peer sr-only" />
                  {modo === id && (
                    <motion.span
                      layoutId={`${uid}-modo`}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span
                    className="relative flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[color:var(--deep)] peer-focus-visible:ring-offset-2"
                    style={{ color: modo === id ? "var(--accent-ink)" : "var(--deep)" }}
                  >
                    <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold" htmlFor={`${uid}-nome`}>
              Seu nome <span className="font-medium" style={{ color: "var(--muted)" }}>(opcional)</span>
              <input id={`${uid}-nome`} type="text" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como devemos chamar você" className={INPUT} />
            </label>
            {modo === "entrega" && (
              <label className="block text-sm font-semibold" htmlFor={`${uid}-endereco`}>
                Endereço de entrega
                <input
                  ref={addressRef}
                  id={`${uid}-endereco`}
                  type="text"
                  autoComplete="street-address"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número e bairro"
                  aria-invalid={erro ? "true" : undefined}
                  aria-describedby={erro ? `${uid}-erro` : undefined}
                  className={INPUT}
                />
              </label>
            )}
          </div>
          {erro && (
            <p id={`${uid}-erro`} role="alert" className="m-0 mt-2 text-sm font-semibold" style={{ color: "#A0181E" }}>
              {erro}
            </p>
          )}
          <label className="mt-4 block text-sm font-semibold" htmlFor={`${uid}-obs`}>
            Observações <span className="font-medium" style={{ color: "var(--muted)" }}>(opcional)</span>
            <textarea
              id={`${uid}-obs`}
              rows={2}
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              placeholder="Ex.: calda extra de morango na casquinha de chocolate"
              className={`${INPUT} resize-y`}
            />
          </label>
          <button
            type="button"
            onClick={clearBag}
            className={`mt-4 self-start rounded-full text-sm font-semibold underline decoration-[1.5px] underline-offset-4 hover:decoration-2 ${FOCUS_LIGHT}`}
          >
            Esvaziar sacola
          </button>
        </form>
      )}

      <motion.a
        href={whatsappHref(message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onSend}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        className={`mt-7 flex h-14 w-full items-center justify-center gap-2.5 rounded-full px-5 text-[17px] font-semibold sm:gap-3 sm:px-6 sm:text-lg ${FOCUS_LIGHT}`}
        style={{
          backgroundColor: "var(--accent)",
          color: "var(--accent-ink)",
          boxShadow: "0 18px 34px -16px var(--accent), inset 0 1px 0 rgba(255,255,255,.3), inset 0 -2px 0 rgba(0,0,0,.14)",
          transition: COLORS_T,
        }}
      >
        <MessageCircle size={22} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
        {empty ? (
          "Pedir pelo WhatsApp"
        ) : (
          <>
            <span className="sm:hidden">Enviar pelo WhatsApp</span>
            <span className="hidden sm:inline">Enviar pedido pelo WhatsApp</span>
          </>
        )}
      </motion.a>
      <p className="m-0 mt-3 text-center text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
        Abre o WhatsApp com a mensagem pronta{LOJA.whatsapp ? "." : ": escolha o contato da loja e envie."}
      </p>
    </div>
  );
}

function Visit({ flavor, bag, count, total, setQty, removeLine, clearBag, colors }) {
  const status = useLojaStatus();
  return (
    <Section id="contato" tone="cream" labelledBy="contato-titulo">
      <HangingDrips drips={HANG_CONTATO} fill="var(--pastel)" />
      <EdgeSprinkles seed={17} colors={colors} />
      <div className="mx-auto max-w-7xl px-4 pb-32 pt-20 sm:px-8 lg:pb-44 lg:pt-28">
        <div className="flex max-w-3xl flex-col gap-5 px-1">
          <SectionTitle id="contato-titulo" className="max-w-[16ch]">
            {LOJA.endereco ? "Onde Encontrar & Horários" : "Horários & Pedido"}
          </SectionTitle>
          <Lead>
            {LOJA.endereco
              ? "Passe na loja ou monte o pedido aqui e envie pelo WhatsApp, para retirar ou receber em casa."
              : "Monte o pedido aqui e envie pelo WhatsApp, para retirar na loja ou receber em casa."}
          </Lead>
        </div>
        <motion.div
          className="mt-12 grid overflow-hidden rounded-[2.5rem] sm:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
          style={{ boxShadow: "0 34px 64px -44px rgba(40, 10, 20, .55)" }}
          initial={{ opacity: 0.4, y: 56 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 1, ease: EASE_OUT }}
        >
          <LocationPane status={status} flavor={flavor} />
          <OrderPanel bag={bag} count={count} total={total} setQty={setQty} removeLine={removeLine} clearBag={clearBag} />
        </motion.div>
      </div>
    </Section>
  );
}

/* ---------- rodapé ---------- */

// Ondas com período de 300 unidades: deslizar meia largura (1200) emenda sem corte.
const wavePath = (amp, y0) => {
  let d = `M0 ${y0}`;
  for (let x = 0; x < 2400; x += 300) d += ` q75 ${-amp} 150 0 t150 0`;
  return `${d} V160 H0 Z`;
};
const WAVE_BACK = wavePath(30, 70);
const WAVE_FRONT = wavePath(22, 98);

function SyrupWaves({ reduce }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full h-16 overflow-hidden sm:h-20 lg:h-24">
      <motion.svg
        viewBox="0 0 2400 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 block h-full"
        style={{ width: "200%" }}
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 22, ease: "linear", repeat: Infinity }}
      >
        <path d={WAVE_BACK} className="transition-colors duration-700" style={{ fill: "var(--syrup)" }} />
      </motion.svg>
      <motion.svg
        viewBox="0 0 2400 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 block h-full"
        style={{ width: "200%" }}
        animate={reduce ? undefined : { x: ["-50%", "0%"] }}
        transition={{ duration: 15, ease: "linear", repeat: Infinity }}
      >
        <path d={WAVE_FRONT} className="transition-colors duration-700" style={{ fill: "var(--deep)" }} />
      </motion.svg>
    </div>
  );
}

function SocialItem({ item }) {
  const Icon = SOCIAL_ICONS[item.rede] || MessageCircle;
  const body = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--pastel) 14%, transparent)" }}>
        <Icon size={19} strokeWidth={2} aria-hidden="true" />
      </span>
      <span>
        <span className="block font-semibold">{item.rede}</span>
        <span className="block text-sm">{item.perfil}</span>
      </span>
    </>
  );
  return (
    <li>
      {item.url ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 rounded-2xl hover:underline ${FOCUS_FOOT}`}>
          {body}
        </a>
      ) : (
        <span className="flex items-center gap-3">{body}</span>
      )}
    </li>
  );
}

// "horários, preços e avaliações" com a primeira letra maiúscula.
function listaPt(items) {
  const text = items.length > 1 ? `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}` : items[0] || "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function SiteFooter({ reduce }) {
  const year = new Date().getFullYear();
  const endereco = LOJA.endereco;
  const credits = [...FLAVORS.map((f) => f.credit), VITRINE.credit];
  const examples = [
    ...(LOJA.exemplo ? [endereco && "endereço", "horários", LOJA.redes.length > 0 && "redes"].filter(Boolean) : []),
    ...(PRECOS.exemplo ? ["preços"] : []),
    ...(DEPOIMENTOS.some((d) => d.exemplo) ? ["avaliações"] : []),
  ];
  const footLink = `rounded-md underline-offset-4 hover:underline ${FOCUS_FOOT}`;
  return (
    <footer className="relative isolate transition-colors duration-700" style={{ backgroundColor: "var(--deep)", color: "var(--pastel)" }}>
      <SyrupWaves reduce={reduce} />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-12 pt-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.1fr] lg:gap-10">
        <div>
          <Logo compact className={FOCUS_FOOT} />
          <p className="m-0 mt-5 max-w-[36ch] leading-relaxed">
            Sorvete artesanal feito com amor: leite fresco de fazenda, casquinha assada na hora e caldas naturais de fruta.
          </p>
          <a href="#inicio" className={`mt-6 inline-flex items-center gap-2 font-semibold ${footLink}`}>
            Voltar ao topo <ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </div>

        <nav aria-label="Rodapé">
          <h2 className="m-0 text-base font-semibold text-white">Navegue</h2>
          <ul className="m-0 mt-4 list-none space-y-2.5 p-0">
            {FOOTER_LINKS.map((link) => (
              <li key={link.id}>
                <a href={`#${link.id}`} className={footLink}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <div className="flex items-center gap-3">
            <h2 className="m-0 text-base font-semibold text-white">{endereco ? "Visite" : "Horários"}</h2>
            {LOJA.exemplo && <Tag />}
          </div>
          {endereco && (
            <address className="mt-4 not-italic leading-relaxed">
              {endereco.rua}
              <br />
              {endereco.bairro} · {endereco.cidade}
            </address>
          )}
          <ul className="m-0 mt-4 list-none space-y-1 p-0 text-sm leading-relaxed">
            {LOJA.horarios.map((turno) => (
              <li key={turno.dias} className="tabular-nums">
                {turno.dias}: {hora(turno.abre)} às {hora(turno.fecha)}
              </li>
            ))}
          </ul>
        </div>

        <div>
          {LOJA.redes.length > 0 ? (
            <>
              <div className="flex items-center gap-3">
                <h2 className="m-0 text-base font-semibold text-white">Redes sociais</h2>
                {LOJA.exemplo && <Tag />}
              </div>
              <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
                {LOJA.redes.map((item) => (
                  <SocialItem key={item.rede} item={item} />
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2 className="m-0 text-base font-semibold text-white">Fale com a gente</h2>
              <p className="m-0 mt-4 max-w-[30ch] leading-relaxed">Dúvidas, encomendas e pedidos: chame a loja no WhatsApp.</p>
            </>
          )}
          <a
            href={whatsappHref(GREETING)}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-6 inline-flex h-12 items-center gap-2 rounded-full px-5 font-semibold ${FOCUS_FOOT}`}
            style={{ backgroundColor: "var(--pastel)", color: "var(--deep)", transition: COLORS_T }}
          >
            <MessageCircle size={19} strokeWidth={2.2} aria-hidden="true" /> Falar no WhatsApp
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <div
          className="flex flex-col gap-3 border-t pt-6 text-sm leading-relaxed lg:flex-row lg:justify-between lg:gap-10"
          style={{ borderColor: "color-mix(in srgb, var(--pastel) 24%, transparent)" }}
        >
          <p className="m-0">
            © {year} {BRAND.name} {BRAND.tag}.{examples.length ? ` ${listaPt(examples)} desta página são exemplos.` : ""}
          </p>
          <p className="m-0">
            Fotos:{" "}
            {credits.map((c, i) => (
              <span key={c.href}>
                {i > 0 ? ", " : ""}
                <a href={c.href} target="_blank" rel="noopener noreferrer" className={`underline decoration-1 underline-offset-4 hover:decoration-2 ${FOCUS_FOOT}`}>
                  {c.by}
                </a>
              </span>
            ))}{" "}
            (Unsplash e Pexels).
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- app ---------- */

export default function App() {
  const reduce = useReducedMotion() ?? false;
  const stage = useMedia(STAGE_QUERY);
  const [state, setState] = useState(() => ({ index: Math.max(0, indexFromHash()), dir: 1, n: 0 }));
  const [bag, setBag] = useState(loadBag);
  const [favs, setFavs] = useState(loadFavs);
  const [added, setAdded] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  const heroRef = useRef(null);
  const touched = useRef(false);
  const flavor = FLAVORS[state.index];
  const count = bag.reduce((n, line) => n + line.qty, 0);
  const total = bag.reduce((n, line) => n + unitPrice(line) * line.qty, 0);
  const lightSprinkles = useMemo(() => flavor.sprinkles.filter((c) => luminance(c) < 0.6), [flavor]);

  const select = useCallback((i) => {
    touched.current = true;
    setState((s) => (i === s.index ? s : { index: i, dir: i > s.index ? 1 : -1, n: s.n + 1 }));
  }, []);

  const step = useCallback((d) => {
    touched.current = true;
    setState((s) => ({ index: (s.index + d + N) % N, dir: d, n: s.n + 1 }));
  }, []);

  // Repete o aviso com um espaço invisível para o leitor de tela falar de novo.
  const say = useCallback((text) => setAnnounce((prev) => (prev === text ? `${text} ` : text)), []);

  const addLine = useCallback((kind, flavors, qty = 1) => {
    const key = lineKey(kind, flavors);
    setBag((b) =>
      b.some((line) => line.key === key)
        ? b.map((line) => (line.key === key ? { ...line, qty: Math.min(99, line.qty + qty) } : line))
        : [...b, { key, kind, flavors, qty }]
    );
  }, []);

  const addFlavor = useCallback(
    (id) => {
      addLine("casquinha", [id]);
      say(`Casquinha ${flavorById(id).name} adicionada ao pedido.`);
    },
    [addLine, say]
  );

  const addCombo = useCallback(
    (flavors, qty) => {
      addLine("combo", flavors, qty);
      say(`${COMBO.nome} adicionado ao pedido: ${flavors.map((id) => flavorById(id).name).join(", ")}.`);
    },
    [addLine, say]
  );

  const setQty = useCallback((key, qty) => setBag((b) => b.map((line) => (line.key === key ? { ...line, qty: Math.max(1, Math.min(99, qty)) } : line))), []);

  const removeLine = useCallback(
    (key) => {
      setBag((b) => b.filter((line) => line.key !== key));
      say("Item removido do pedido.");
    },
    [say]
  );

  const clearBag = useCallback(() => {
    setBag([]);
    say("Sacola esvaziada.");
  }, [say]);

  const toggleFav = useCallback((id) => setFavs((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])), []);

  const pickFromSearch = useCallback(
    (f) => {
      select(FLAVORS.indexOf(f));
      window.requestAnimationFrame(() => document.getElementById(`sabor-${f.id}`)?.scrollIntoView({ block: "center" }));
    },
    [select]
  );

  // Fontes (Outfit + Pacifico), caso a página ainda não as tenha carregado.
  useEffect(() => {
    if (document.getElementById(FONT_ID)) return;
    const link = Object.assign(document.createElement("link"), { id: FONT_ID, rel: "stylesheet", href: FONT_HREF });
    document.head.appendChild(link);
  }, []);

  // Pré-carrega as fotos grandes dos outros sabores quando o navegador estiver livre,
  // para a troca de sabor não piscar sem disputar a primeira pintura da página.
  useEffect(() => {
    const load = () =>
      FLAVORS.forEach((f) => {
        const img = new Image();
        img.decoding = "async";
        img.src = f.img;
      });
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(load, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Links como #chocolate abrem direto no sabor.
  useEffect(() => {
    const onHash = () => {
      const i = indexFromHash();
      if (i >= 0) select(i);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [select]);

  // Setas do teclado trocam o sabor enquanto o hero está na tela.
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const hero = heroRef.current;
      if (hero && window.scrollY > hero.offsetHeight * 0.5) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  useEffect(() => {
    if (!touched.current) return;
    try {
      // replace() troca só o fragmento, sem nova entrada no histórico. Nenhum
      // elemento tem o id de um sabor, então a página não pula de lugar.
      if (window.location.hash !== `#${flavor.id}`) window.location.replace(`#${flavor.id}`);
    } catch {
      // Algumas molduras não deixam mexer no histórico; o sabor troca mesmo assim.
    }
  }, [flavor.id]);

  // Fundo do documento, barra de rolagem e cor da barra do navegador seguem o sabor.
  useEffect(() => {
    const root = document.documentElement;
    root.style.backgroundColor = flavor.bg;
    root.style.scrollbarColor = `${flavor.accent} ${flavor.pastel}`;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", flavor.bg);
  }, [flavor]);

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    writeStore(
      BAG_KEY,
      bag.map(({ kind, flavors, qty }) => ({ kind, flavors, qty }))
    );
  }, [bag]);

  useEffect(() => {
    writeStore(FAV_KEY, favs);
  }, [favs]);

  // Topo sólido depois de rolar e item do menu da seção que está na tela.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      const line = window.innerHeight * 0.35;
      let current = NAV[0].id;
      NAV.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const onBuy = () => {
    addFlavor(flavor.id);
    setAdded(true);
  };

  const shared = { flavor, index: state.index, dir: state.dir, switchKey: state.n, reduce, select, step, onBuy, added };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen selection:bg-[color:var(--accent)] selection:text-[color:var(--accent-ink)]"
        style={{ ...cssVars(flavor), fontFamily: SANS, color: "var(--deep)", backgroundColor: CREAM_WHITE }}
      >
        <a
          href="#sabores"
          className="sr-only z-[60] rounded-full px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
        >
          Pular para os sabores
        </a>
        <Header
          stage={stage}
          scrolled={scrolled}
          active={active}
          flavor={flavor}
          bagCount={count}
          fav={favs.includes(flavor.id)}
          onFav={() => toggleFav(flavor.id)}
          onPick={pickFromSearch}
        />
        <main>
          <Hero stage={stage} shared={shared} heroRef={heroRef} />
          <Marquee reduce={reduce} />
          <Catalog index={state.index} select={select} favs={favs} toggleFav={toggleFav} addFlavor={addFlavor} colors={lightSprinkles} />
          <WhyUs reduce={reduce} colors={lightSprinkles} />
          <ComboSection onAddCombo={addCombo} colors={flavor.sprinkles} />
          <Testimonials colors={lightSprinkles} />
          <Visit flavor={flavor} bag={bag} count={count} total={total} setQty={setQty} removeLine={removeLine} clearBag={clearBag} colors={lightSprinkles} />
        </main>
        <SiteFooter reduce={reduce} />
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </MotionConfig>
  );
}
