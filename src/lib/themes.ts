import { buildSceneCss } from "./intro-scenes";
/**
 * Catálogo de estilos de la página y de animaciones del logotipo.
 * Es la única fuente de verdad: de aquí salen el CSS del sitio, las tarjetas
 * del panel y la animación sugerida para cada estilo.
 *
 * Para agregar un estilo nuevo basta con sumar un objeto a THEMES.
 */

export type Palette = {
  /** Fondo principal */ bg: string;
  /** Fondo de secciones alternas */ alt: string;
  /** Fondo más marcado (bordes, chips) */ alt2: string;
  /** Texto principal */ text: string;
  /** Texto secundario */ muted: string;
  /** Acento (botones, precios) */ accent: string;
  /** Acento claro (hover) */ accent2: string;
  /** Segundo acento */ second: string;
  /** Verde de confirmación */ ok: string;
  /** Acento como texto (debe leerse sobre el fondo) */ accentText: string;
  /** Texto sobre el acento */ onAccent: string;
};

export type DecorMotion = "fall" | "rise" | "drift" | "twinkle" | "confetti";

export type Theme = {
  id: string;
  name: string;
  group: "general" | "temporada";
  description: string;
  /** Cuándo usarlo (solo temporadas) */
  when?: string;
  light: Palette;
  dark: Palette;
  /** Fuente de títulos */
  font?: "fraunces" | "playfair" | "oswald" | "caveat" | "grotesk" | "lobster";
  /** Decoración animada opcional */
  decor?: { glyphs: string[]; motion: DecorMotion; count?: number };
  /** Animación del logotipo sugerida para este estilo */
  intro: IntroId;
};

export type IntroId =
  | "clasico"
  | "elegante"
  | "cortina"
  | "impacto"
  | "neon"
  | "deslizar"
  | "giro"
  | "confeti"
  | "latido"
  | "destello"
  | "rapida"
  | "ninguna";

export const INTROS: { id: IntroId | "auto"; name: string; description: string; seconds: string }[] = [
  { id: "auto", name: "Automática", description: "Usa la animación que mejor combina con el estilo elegido.", seconds: "—" },
  { id: "clasico", name: "Clásica Mi Choza", description: "La choza cae, el nombre se revela con un brillo y suben brasas.", seconds: "3 s" },
  { id: "elegante", name: "Elegante", description: "Aparición suave desde el desenfoque, línea dorada y salida en fundido.", seconds: "3.5 s" },
  { id: "cortina", name: "Telón", description: "El logo aparece y dos cortinas se abren para revelar la página.", seconds: "3 s" },
  { id: "impacto", name: "Impacto", description: "El logo entra con fuerza, onda expansiva y chispas.", seconds: "3 s" },
  { id: "neon", name: "Letrero neón", description: "El logo parpadea y se enciende como un letrero de neón.", seconds: "3.5 s" },
  { id: "deslizar", name: "Encuentro", description: "La choza entra por un lado y el nombre por el otro, y se juntan.", seconds: "3 s" },
  { id: "giro", name: "Giro 3D", description: "El logo gira en tres dimensiones hasta quedar de frente.", seconds: "3.2 s" },
  { id: "confeti", name: "Celebración", description: "El logo salta y explota una lluvia de confeti con los colores del estilo.", seconds: "3 s" },
  { id: "latido", name: "Latido", description: "El logo late como un corazón. Ideal para fechas románticas o familiares.", seconds: "3.4 s" },
  { id: "destello", name: "Destello dorado", description: "Brillos y destellos recorren el logo, con estrellas titilando.", seconds: "3.5 s" },
  { id: "rapida", name: "Rápida", description: "Una aparición breve y discreta para entrar casi de inmediato.", seconds: "1.5 s" },
  { id: "ninguna", name: "Sin animación", description: "La página se muestra directamente.", seconds: "0 s" },
];

const P = (
  bg: string, alt: string, alt2: string, text: string, muted: string,
  accent: string, accent2: string, second: string, ok: string, accentText: string, onAccent: string,
): Palette => ({ bg, alt, alt2, text, muted, accent, accent2, second, ok, accentText, onAccent });

export const THEMES: Theme[] = [
  // ======================= GENERALES =======================
  {
    id: "brisa", name: "Brisa coral", group: "general", intro: "rapida", font: "grotesk",
    description: "Blanco luminoso, coral y turquesa: limpio y moderno, como las mejores apps de comida.",
    light: P("#ffffff", "#f6f7fb", "#eceff5", "#0f172a", "#475569", "#ff5a36", "#ff7a59", "#0fb5a6", "#16a34a", "#d63d1c", "#ffffff"),
    dark: P("#0b1324", "#111c33", "#1a2744", "#f1f5f9", "#cbd5e1", "#ff6a4a", "#ff8a70", "#2dd4bf", "#4ade80", "#ff7a5c", "#ffffff"),
  },
  {
    id: "cielo", name: "Cielo y sol", group: "general", intro: "deslizar", font: "grotesk",
    description: "Azul cielo claro y amarillo sol: fresco, alegre y muy legible.",
    light: P("#f8fbff", "#eef5ff", "#dce9fb", "#0b1f3a", "#475b78", "#2563eb", "#3b82f6", "#f5b301", "#16a34a", "#1d4ed8", "#ffffff"),
    dark: P("#081427", "#0d1d38", "#13294d", "#eef5ff", "#bfd2ee", "#60a5fa", "#93c5fd", "#fcd34d", "#4ade80", "#7cb6ff", "#06101f"),
  },
  {
    id: "menta", name: "Menta fresca", group: "general", intro: "deslizar", font: "grotesk",
    description: "Menta, blanco y un toque de durazno: suave, natural y luminoso.",
    light: P("#fbfefd", "#eefaf6", "#d9f2ea", "#0f2a24", "#4a645d", "#0f9f8a", "#14b8a6", "#ff8a65", "#16a34a", "#0b7c6b", "#ffffff"),
    dark: P("#06201b", "#0a2b25", "#103830", "#ecfdf8", "#b9e2d7", "#2dd4bf", "#5eead4", "#ffab91", "#4ade80", "#5eead4", "#04201a"),
  },
  {
    id: "clasico", name: "Clásico Mi Choza", group: "general", intro: "clasico",
    description: "Madera, brasa y ámbar: los colores del logotipo.",
    light: P("#fbf6ee", "#f3e8d7", "#eadcc5", "#2a1a10", "#5c4636", "#e39a2d", "#efb04f", "#b9481a", "#4d7a2f", "#a85f0c", "#1b120c"),
    dark: P("#120a06", "#1f130c", "#2a1a10", "#f7efe2", "#eadbc3", "#e7a43c", "#f3c56b", "#c4511f", "#5d8a3c", "#e7a43c", "#1b120c"),
  },
  {
    id: "elegante", name: "Negro y oro", group: "general", intro: "elegante", font: "playfair",
    description: "Profesional y sofisticado, con tipografía clásica y detalles dorados.",
    light: P("#faf8f3", "#f0ece2", "#e4ddcc", "#16130e", "#5a5246", "#c9a24a", "#dcbb6c", "#8c6a2a", "#56704a", "#8a6a1f", "#14110b"),
    dark: P("#0c0b09", "#16140f", "#211e17", "#f4efe3", "#d6ccb6", "#d4af5a", "#e8cd85", "#a8823a", "#7f9a6a", "#d4af5a", "#14110b"),
  },
  {
    id: "gourmet", name: "Vino y dorado", group: "general", intro: "elegante", font: "playfair",
    description: "Borgoña profundo y dorado: un aire de restaurante gourmet.",
    light: P("#fbf7f6", "#f3e9e7", "#e8d8d5", "#2b0f14", "#6b4a4f", "#7b1e34", "#962843", "#b8913f", "#4f6b3a", "#7b1e34", "#fff7f0"),
    dark: P("#12070a", "#1d0c11", "#2a1218", "#f8ece9", "#dcc2c3", "#c9a24a", "#e0c06f", "#c4495f", "#7f9a6a", "#e0c06f", "#1a0a0d"),
  },
  {
    id: "mediterraneo", name: "Mediterráneo", group: "general", intro: "deslizar",
    description: "Azul marino y terracota, fresco y luminoso.",
    light: P("#f7f9fb", "#e9eff5", "#dbe4ee", "#102a43", "#486581", "#e07a3f", "#f0955d", "#1f5f99", "#3f7f5f", "#b0521b", "#1a0f08"),
    dark: P("#0b1726", "#102236", "#173049", "#f0f4f8", "#bcccdc", "#f0955d", "#f6b48a", "#4f8fd0", "#6fb08f", "#f0955d", "#1a0f08"),
  },
  {
    id: "marino", name: "Mar y mariscos", group: "general", intro: "deslizar",
    description: "Azul océano y coral, perfecto para destacar los mariscos.",
    light: P("#f5fafc", "#e3f1f6", "#cfe6ee", "#0b2a36", "#3f6170", "#ff7f50", "#ff9b76", "#0a6e8a", "#2a9d8f", "#c4501f", "#1a0d06"),
    dark: P("#04161d", "#08222c", "#0d2f3b", "#eef9fc", "#b8d6e0", "#ff8a5c", "#ffab88", "#3cb4d6", "#4fd1c5", "#ff8a5c", "#1a0d06"),
  },
  {
    id: "tropical", name: "Tropical", group: "general", intro: "impacto",
    description: "Verde selva y mango: llamativo, alegre y lleno de energía.",
    light: P("#fbfdf6", "#eef6e3", "#ddecc9", "#12281a", "#46604d", "#ffb020", "#ffc857", "#e8543a", "#1f9d55", "#b06d00", "#1a1205"),
    dark: P("#071a10", "#0c2618", "#123322", "#f2fbef", "#c7dfc9", "#ffb020", "#ffd166", "#ff6b4a", "#3fcf7f", "#ffb020", "#1a1205"),
  },
  {
    id: "moderno", name: "Moderno urbano", group: "general", intro: "impacto", font: "oswald",
    description: "Carbón y rojo intenso, líneas limpias y tipografía fuerte.",
    light: P("#fafafa", "#f0f0f0", "#e4e4e4", "#18181b", "#52525b", "#e63946", "#f05a66", "#1d3557", "#2a9d8f", "#c1121f", "#ffffff"),
    dark: P("#0e0e10", "#18181b", "#232326", "#fafafa", "#c4c4cc", "#ef4444", "#f87171", "#60a5fa", "#34d399", "#f87171", "#ffffff"),
  },
  {
    id: "campestre", name: "Campestre", group: "general", intro: "clasico",
    description: "Verde oliva, cuero y crema: auténtico ambiente de rancho chontaleño.",
    light: P("#f8f6ef", "#eee9da", "#e1d9c3", "#2b2a1c", "#5d5a45", "#c8963e", "#d9ad5f", "#7a4a26", "#5f7a2e", "#8a5f1a", "#1f1a0e"),
    dark: P("#14140c", "#1e1e13", "#2a291b", "#f3efdf", "#d3ccb0", "#d4a24c", "#e5bf75", "#b0703f", "#8aa94f", "#d4a24c", "#1f1a0e"),
  },
  {
    id: "nocturno", name: "Nocturno", group: "general", intro: "neon",
    description: "Azul medianoche y violeta con estrellas: ideal para el Sports Bar y el karaoke.",
    light: P("#f6f7fb", "#e8eaf4", "#d8dcec", "#141a33", "#4a5275", "#7c6cf0", "#9a8cf5", "#c0a062", "#3fa37a", "#5b4bd6", "#ffffff"),
    dark: P("#070a1a", "#0d1230", "#141a40", "#eef0ff", "#b9bfe6", "#a99bff", "#c7beff", "#e6c97a", "#5fd4a0", "#b4a8ff", "#0b0820"),
    decor: { glyphs: ["✦", "⋆", "✧", "·"], motion: "twinkle", count: 26 },
  },
  // ---------- Nuevas paletas (cada una con su propia estructura) ----------
  {
    id: "pizarra", name: "Pizarra de bistró", group: "general", intro: "deslizar", font: "caveat",
    description: "Verde pizarra, tiza amarilla y letra a mano: como el menú del día escrito en la pared.",
    light: P("#f3f0e6", "#e7e2d1", "#d8d0b8", "#1c2620", "#4f5c54", "#e9b949", "#f2cd6b", "#d9604c", "#4f8a5b", "#8a6100", "#1c1a10"),
    dark: P("#17221c", "#1e2b24", "#26362d", "#f1efe6", "#c9d1c8", "#f2cd6b", "#f7dc93", "#ef7a66", "#7cc58a", "#f2cd6b", "#1c1a10"),
  },
  {
    id: "cafe", name: "Cafetería", group: "general", intro: "elegante", font: "playfair",
    description: "Café, caramelo y crema: cálido y acogedor, ideal para desayunos y postres.",
    light: P("#f7f1ea", "#ede2d5", "#e0d0bd", "#2b1d14", "#6b5444", "#a3672f", "#c08b5c", "#5e8c6a", "#5e8c6a", "#8a5525", "#ffffff"),
    dark: P("#16100c", "#211812", "#2d2119", "#f6ece2", "#d6c3b1", "#d29a62", "#e2b484", "#8fbf9c", "#8fbf9c", "#d29a62", "#1a0f07"),
  },
  {
    id: "suizo", name: "Blanco y negro", group: "general", intro: "rapida", font: "grotesk",
    description: "Minimalista de revista: blanco, negro y un rojo intenso. Fotos en gris que cobran color.",
    light: P("#ffffff", "#f4f4f4", "#e6e6e6", "#0a0a0a", "#525252", "#e10600", "#ff2a1f", "#0a0a0a", "#16a34a", "#c10500", "#ffffff"),
    dark: P("#0a0a0a", "#141414", "#1f1f1f", "#fafafa", "#bdbdbd", "#ff3b30", "#ff6259", "#fafafa", "#4ade80", "#ff5a50", "#ffffff"),
  },
  {
    id: "retro", name: "Diner retro", group: "general", intro: "giro", font: "lobster",
    description: "Rojo cereza, turquesa y crema de los años 50, con letras de rótulo y cuadros.",
    light: P("#fff6e6", "#fde8c8", "#f8d7a6", "#2b1b2f", "#6a5560", "#e63946", "#ef5d68", "#2a9d8f", "#2a9d8f", "#c1121f", "#ffffff"),
    dark: P("#1c1424", "#271c33", "#33253f", "#fff3e0", "#e2cfc0", "#ff4d5a", "#ff7a84", "#3cc9b8", "#3cc9b8", "#ff6b75", "#ffffff"),
  },
  {
    id: "terracota", name: "Terracota y oliva", group: "general", intro: "elegante",
    description: "Barro, oliva y lino: rústico, cálido y muy natural.",
    light: P("#f8f1e9", "#efe2d3", "#e3d0bb", "#2e1f17", "#6b5547", "#b9532b", "#d4774f", "#6b7d3a", "#6b7d3a", "#a3461f", "#ffffff"),
    dark: P("#1a120d", "#251a13", "#32231a", "#f7ece2", "#d8c3b2", "#e07a4f", "#ec9a75", "#a3b56a", "#a3b56a", "#e88a62", "#1a0d06"),
  },
  {
    id: "esmeralda", name: "Esmeralda y oro", group: "general", intro: "destello", font: "playfair",
    description: "Verde esmeralda profundo con oro: de lujo, para cenas especiales.",
    light: P("#f6f8f5", "#e7efea", "#d4e3da", "#0d2a22", "#3f5f54", "#b8922e", "#d4af37", "#0f5c4a", "#2f855a", "#7f6110", "#0d1a14"),
    dark: P("#061713", "#0a221c", "#0f2e26", "#f1f7f3", "#bcd4ca", "#d4af37", "#e6c766", "#3fb38f", "#4fd1a5", "#e0bd52", "#0d1a14"),
  },
  {
    id: "fresco", name: "Verde fresco", group: "general", intro: "deslizar", font: "grotesk",
    description: "Verde hoja y amarillo limón: fresco, saludable y luminoso.",
    light: P("#f6fbf3", "#e8f4e1", "#d3e9c7", "#14261a", "#4b6352", "#2f8a2a", "#4aa944", "#f2a516", "#2f8a2a", "#2a7526", "#ffffff"),
    dark: P("#0b170d", "#112115", "#182d1d", "#f0faf0", "#c4dec6", "#6cc964", "#8ddb86", "#ffbf3f", "#6cc964", "#7fd877", "#06140a"),
  },
  {
    id: "atardecer", name: "Atardecer", group: "general", intro: "giro", font: "oswald",
    description: "Naranja, coral y morado de un atardecer en Amerrisque.",
    light: P("#fff5ef", "#ffe6d9", "#ffd3bd", "#2a1230", "#6e4a63", "#ff6b35", "#ff8c5a", "#7b2cbf", "#2a9d8f", "#c2410c", "#2a1230"),
    dark: P("#1a0b1f", "#26112d", "#33173c", "#fff1ea", "#e6c8d6", "#ff7a45", "#ff9b6e", "#b36bff", "#3cc9b8", "#ff8a5c", "#1a0b05"),
  },
  {
    id: "deportivo", name: "Deportivo", group: "general", intro: "impacto", font: "oswald",
    description: "Verde cancha y blanco, con energía de estadio para partidos y torneos.",
    light: P("#f6faf6", "#e5f1e6", "#cfe5d1", "#0f2014", "#44604a", "#16a34a", "#22c55e", "#111827", "#16a34a", "#15803d", "#ffffff"),
    dark: P("#07140a", "#0c1f10", "#122b17", "#f1fbf2", "#c3e2c8", "#22c55e", "#4ade80", "#facc15", "#4ade80", "#4ade80", "#04120a"),
    decor: { glyphs: ["⚽", "🏆", "⚽"], motion: "drift", count: 10 },
  },

  // ======================= TEMPORADAS =======================
  {
    id: "navidad", name: "Navidad", group: "temporada", when: "Diciembre", intro: "destello",
    description: "Rojo, verde pino y dorado, con nieve cayendo suavemente.",
    light: P("#fdf9f4", "#f3ece3", "#e7dccd", "#2a1212", "#5e4040", "#c8102e", "#e0283f", "#1e6b3a", "#1e6b3a", "#b00d27", "#ffffff"),
    dark: P("#0a1610", "#0f2118", "#163022", "#fdf6ec", "#d9e4d6", "#e03a3e", "#f0646a", "#d4af37", "#3fa36b", "#f0646a", "#ffffff"),
    decor: { glyphs: ["❄", "❅", "❆", "✦"], motion: "fall", count: 30 },
  },
  {
    id: "purisima", name: "La Purísima", group: "temporada", when: "7 y 8 de diciembre", intro: "destello",
    description: "Celeste y blanco para La Gritería, con destellos de pólvora.",
    light: P("#f8fbff", "#eaf3fd", "#d7e8fa", "#13294b", "#4a6286", "#5aa9e6", "#7fbdf0", "#d4af37", "#3c9d6b", "#1f6fb2", "#0b2040"),
    dark: P("#081631", "#0e2145", "#142c59", "#f4f9ff", "#c6d9f1", "#7fbdf0", "#a6d1f5", "#e9c766", "#5cc493", "#a6d1f5", "#081631"),
    decor: { glyphs: ["✦", "✧", "✨", "⋆"], motion: "twinkle", count: 24 },
  },
  {
    id: "anionuevo", name: "Año Nuevo", group: "temporada", when: "31 de diciembre", intro: "destello",
    description: "Negro, dorado y plata para despedir el año a lo grande.",
    light: P("#faf9f6", "#efede6", "#e2ded2", "#141414", "#55524a", "#c9a227", "#ddb94a", "#8a8f98", "#3f8f5a", "#8f6f0d", "#141005"),
    dark: P("#08080a", "#121216", "#1c1c22", "#f7f5ee", "#cfcab9", "#e2bd4a", "#f0d57e", "#c0c6d0", "#6fbf8a", "#e2bd4a", "#0e0b02"),
    decor: { glyphs: ["✨", "🥂", "✦", "🎆"], motion: "confetti", count: 28 },
  },
  {
    id: "sanvalentin", name: "San Valentín", group: "temporada", when: "14 de febrero", intro: "latido", font: "playfair",
    description: "Rosa y rojo pasión, con corazones que suben flotando.",
    light: P("#fff7f9", "#fdeaf0", "#f8d7e2", "#3a0d1c", "#7a4757", "#e11d48", "#f43f5e", "#be185d", "#3f8f5a", "#be123c", "#ffffff"),
    dark: P("#1a0710", "#260b17", "#33101f", "#ffeef3", "#f3c6d3", "#fb7185", "#fda4af", "#f472b6", "#4fae74", "#fb7185", "#2a0612"),
    decor: { glyphs: ["❤", "💕", "❤", "🌹"], motion: "rise", count: 20 },
  },
  {
    id: "semanasanta", name: "Semana Santa", group: "temporada", when: "Marzo / abril", intro: "elegante",
    description: "Morado y arena, sobrio y sereno. Ideal para destacar pescados y mariscos.",
    light: P("#faf8fc", "#efeaf5", "#e1d8ec", "#24163a", "#5f5275", "#7a4fb0", "#9469c8", "#d4a24c", "#4f8f6a", "#6a3fa0", "#ffffff"),
    dark: P("#120b1c", "#1b1229", "#261a38", "#f6f1fc", "#d5c9e6", "#b28ae6", "#c9aaf0", "#e6bd6a", "#6fbf8f", "#c9aaf0", "#140a22"),
  },
  {
    id: "madres", name: "Día de las Madres", group: "temporada", when: "30 de mayo", intro: "latido", font: "playfair",
    description: "Rosado y lila con pétalos cayendo: un homenaje a mamá.",
    light: P("#fff8fb", "#fdebf3", "#f8d9e7", "#3b1430", "#7a4f6b", "#d6609b", "#e384b2", "#9b5de5", "#4f9d69", "#b23a79", "#ffffff"),
    dark: P("#1a0c18", "#261224", "#331830", "#fff0f7", "#f0c9dc", "#f08bbd", "#f6afd1", "#c39bff", "#6fc48b", "#f08bbd", "#2a0a1e"),
    decor: { glyphs: ["🌸", "🌷", "💗", "🌸"], motion: "fall", count: 18 },
  },
  {
    id: "padre", name: "Día del Padre", group: "temporada", when: "23 de junio", intro: "impacto",
    description: "Azul marino y cobre, con un toque clásico y varonil.",
    light: P("#f7f8fa", "#e9ecf1", "#d8dde6", "#14213d", "#4a5672", "#c47f2c", "#d89a4f", "#14213d", "#3f7f5f", "#9a5c14", "#1a1208"),
    dark: P("#0a1020", "#111a30", "#18243f", "#f2f4f8", "#c4cbd9", "#e0a050", "#ebbb7a", "#7aa2e0", "#5fb08a", "#e0a050", "#140c02"),
    decor: { glyphs: ["★", "✦", "★"], motion: "twinkle", count: 16 },
  },
  {
    id: "verano", name: "Verano", group: "temporada", when: "Vacaciones y Semana Santa", intro: "deslizar",
    description: "Turquesa, sol y coral: fresco, playero y lleno de luz.",
    light: P("#f6fcfd", "#e3f6f8", "#ccecf0", "#0f2e3a", "#3d6370", "#ffc93c", "#ffd966", "#ff6f59", "#13a89e", "#b07800", "#1b1405"),
    dark: P("#052028", "#082c36", "#0d3a46", "#effbfc", "#bfe3e8", "#ffc93c", "#ffe08a", "#ff7d6a", "#2ed1c4", "#ffc93c", "#1b1405"),
    decor: { glyphs: ["☀️", "🌴", "🍹", "○"], motion: "rise", count: 16 },
  },
  {
    id: "estudiante", name: "Estudiantes", group: "temporada", when: "Clases y graduaciones", intro: "deslizar",
    description: "Azul y amarillo escolar, juvenil y alegre, con birretes y lápices.",
    light: P("#f8fafe", "#e8eefb", "#d6e1f7", "#0f1f45", "#44557d", "#ffcc00", "#ffd84d", "#2563eb", "#16a34a", "#1d4ed8", "#13183a"),
    dark: P("#0a1230", "#101a40", "#172352", "#f2f5ff", "#c3cdf0", "#ffd23f", "#ffe27a", "#60a5fa", "#4ade80", "#ffd23f", "#13183a"),
    decor: { glyphs: ["🎓", "✏️", "📚", "⭐"], motion: "drift", count: 14 },
  },
  {
    id: "patrio", name: "Fiestas Patrias", group: "temporada", when: "14 y 15 de septiembre", intro: "deslizar",
    description: "Azul y blanco de la bandera de Nicaragua, con estrellas.",
    light: P("#f7faff", "#e6f0fb", "#d2e3f7", "#0b2545", "#3e5a7d", "#0067c6", "#2a86dc", "#d4a017", "#2e8b57", "#0058a8", "#ffffff"),
    dark: P("#051530", "#0a1f42", "#102a55", "#f3f8ff", "#c2d6ee", "#3d9be9", "#6cb6f0", "#f2c94c", "#4fbf85", "#6cb6f0", "#ffffff"),
    decor: { glyphs: ["★", "✦", "★", "☆"], motion: "fall", count: 22 },
  },
  {
    id: "halloween", name: "Halloween", group: "temporada", when: "31 de octubre", intro: "neon",
    description: "Naranja calabaza y morado, con murciélagos y calabazas.",
    light: P("#fbf7f1", "#f3e8da", "#e9d6c0", "#1e1428", "#5a4a66", "#f97316", "#fb923c", "#6d28d9", "#4d7c0f", "#c2410c", "#1a0f05"),
    dark: P("#0d0a12", "#17111f", "#22192d", "#f8f1e7", "#d6c8e0", "#ff7a1a", "#ffa24d", "#a855f7", "#84cc16", "#ff8c33", "#160a02"),
    decor: { glyphs: ["🎃", "🦇", "👻", "🦇"], motion: "drift", count: 14 },
  },
  {
    id: "fiestero", name: "Fiestero", group: "temporada", when: "Fiestas, aniversarios y fines de semana", intro: "confeti", font: "oswald",
    description: "Fucsia, morado y neón con lluvia de confeti. Pura fiesta.",
    light: P("#fcf8ff", "#f3eafe", "#e7d6fc", "#1f0b3a", "#5b4680", "#ff2e93", "#ff5cab", "#00b8d9", "#22c55e", "#d0006f", "#ffffff"),
    dark: P("#0d0520", "#170a33", "#220f47", "#fbf5ff", "#d9c9f5", "#ff3d9a", "#ff79b8", "#22e1ff", "#39ff88", "#ff5cab", "#ffffff"),
    decor: { glyphs: ["🎉", "🎊", "✨"], motion: "confetti", count: 30 },
  },
];

/* =========================================================
   Estructuras de página: cambian la disposición, no solo los colores.
   Inspiradas en patrones habituales de sitios de restaurantes.
   ========================================================= */
export type LayoutId = "clasico" | "elegante" | "dividido" | "mosaico" | "cartel" | "marco" | "lateral" | "pizarra" | "suiza" | "retro";

export const LAYOUTS: { id: LayoutId; name: string; description: string; inspiration: string }[] = [
  { id: "clasico", name: "Inmersiva", description: "Foto a pantalla completa con el texto abajo a la izquierda y tarjetas con foto.", inspiration: "Parrillas y steakhouses" },
  { id: "elegante", name: "Alta cocina", description: "Logo centrado con el menú debajo, portada centrada, carta con precios punteados y secciones en zigzag.", inspiration: "Restaurantes gourmet y de fine dining" },
  { id: "dividido", name: "Revista", description: "Portada dividida en dos: texto a un lado y foto al otro, con un plato destacado. Menús en lista numerada.", inspiration: "Bistrós y cafeterías modernas" },
  { id: "mosaico", name: "Mosaico", description: "Título centrado y un collage de fotos tipo cuadrícula. Menús y espacios en bloques de distintos tamaños.", inspiration: "Restaurantes familiares y de playa" },
  { id: "cartel", name: "Cartel", description: "Letras gigantes como un afiche, sellos girados, franjas en movimiento y tarjetas con borde grueso.", inspiration: "Bares, sports bar y fiestas" },
  { id: "lateral", name: "Lateral", description: "Menú fijo a la izquierda como una aplicación, portada tipo tablero con recomendados y horario, y menús en carrusel.", inspiration: "Restaurantes modernos y de comida para llevar" },
  { id: "pizarra", name: "Pizarra", description: "La portada es una pizarra con marco de madera y los platos del día escritos a mano. Fotos como polaroids clavadas.", inspiration: "Bistrós, fondas y cafeterías" },
  { id: "suiza", name: "Suiza minimalista", description: "Diseño de revista: letras enormes, líneas finas, sin esquinas redondeadas y fotos en gris que se colorean al pasar.", inspiration: "Restaurantes de autor y de diseño" },
  { id: "retro", name: "Retro diner", description: "Años 50: rayos de sol, insignia redonda, borde de cuadros, letras de rótulo y menús en forma de arco.", inspiration: "Hamburgueserías, sodas y heladerías" },
  { id: "marco", name: "Enmarcada", description: "Encabezado flotante tipo cápsula, foto enmarcada con esquinas redondeadas y tarjeta de vidrio.", inspiration: "Restaurantes contemporáneos y lounges" },
];

/** Estructura sugerida para cada estilo (se usa cuando la estructura está en “Automática”). */
export const AUTO_LAYOUT: Record<string, LayoutId> = {
  brisa: "marco", cielo: "dividido", menta: "lateral",
  clasico: "clasico", elegante: "elegante", gourmet: "elegante", mediterraneo: "dividido", marino: "marco",
  tropical: "mosaico", moderno: "cartel", campestre: "dividido", nocturno: "marco", deportivo: "cartel",
  navidad: "mosaico", purisima: "elegante", anionuevo: "marco", sanvalentin: "elegante", semanasanta: "dividido",
  madres: "elegante", padre: "dividido", verano: "mosaico", estudiante: "cartel", patrio: "mosaico",
  halloween: "cartel", fiestero: "cartel",
  pizarra: "pizarra", cafe: "pizarra", suizo: "suiza", retro: "retro", terracota: "lateral",
  esmeralda: "lateral", fresco: "suiza", atardecer: "retro",
};

export const resolveLayout = (layout: string | null | undefined, theme: string | null | undefined): LayoutId => {
  if (!layout || layout === "auto") return AUTO_LAYOUT[theme ?? ""] ?? "clasico";
  return (LAYOUTS.some((l) => l.id === layout) ? layout : "clasico") as LayoutId;
};
export const layoutName = (id: string) => LAYOUTS.find((l) => l.id === id)?.name ?? id;

export const DEFAULT_THEME = "brisa";
export const themeById = (id?: string | null) => THEMES.find((t) => t.id === id) ?? THEMES[0];
export const resolveIntro = (intro: string | null | undefined, theme: string | null | undefined): IntroId => {
  if (!intro || intro === "auto") return themeById(theme).intro;
  return (INTROS.some((i) => i.id === intro) ? intro : "clasico") as IntroId;
};

const FONT_VAR: Record<NonNullable<Theme["font"]>, string> = {
  fraunces: "var(--font-fraunces), ui-serif, Georgia, serif",
  playfair: "var(--font-playfair), var(--font-fraunces), ui-serif, Georgia, serif",
  oswald: "var(--font-oswald), ui-sans-serif, system-ui, sans-serif",
  caveat: "var(--font-caveat), var(--font-fraunces), cursive",
  grotesk: "var(--font-grotesk), ui-sans-serif, system-ui, sans-serif",
  lobster: "var(--font-lobster), var(--font-fraunces), cursive",
};

const vars = (p: Palette, scheme: "light" | "dark") =>
  [
    `color-scheme:${scheme}`,
    `--color-night:${p.bg}`,
    `--color-bark:${p.alt}`,
    `--color-bark-2:${p.alt2}`,
    `--color-cream:${p.text}`,
    `--color-sand:${p.muted}`,
    `--color-amber:${p.accent}`,
    `--color-amber-2:${p.accent2}`,
    `--color-ember:${p.second}`,
    `--color-leaf:${p.ok}`,
    `--color-ink:${p.onAccent}`,
    `--amber-text:${p.accentText}`,
  ].join(";");

/** CSS de todos los estilos. Se activa con <html data-theme="id">. */
export function buildThemeCss(): string {
  // Variantes de estructura: <L show="a b"> solo se ve si html[data-layout] es a o b
  const lay = LAYOUTS.map((l) => `html[data-layout="${l.id}"] .lv:not([data-l~="${l.id}"]){display:none}`)
    .concat(`html:not([data-layout]) .lv:not([data-l~="clasico"]){display:none}`)
    .join("\n");
  return lay + "\n" + buildSceneCss() + "\n" + THEMES.map((t) => {
    const sel = `html[data-theme="${t.id}"]`;
    const font = t.font ? `;--font-display:${FONT_VAR[t.font]}` : "";
    return [
      `${sel}{${vars(t.light, "light")}${font}}`,
      `${sel}.dark,${sel} .scope-dark{${vars(t.dark, "dark")}}`,
      `${sel} .scope-dark{color:var(--color-cream)}`,
    ].join("\n");
  }).join("\n");
}

/** Mapa estilo → animación sugerida (lo usa el script de entrada). */
export const AUTO_INTRO: Record<string, IntroId> = Object.fromEntries(THEMES.map((t) => [t.id, t.intro]));
