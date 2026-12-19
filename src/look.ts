import type { Character, Companion, Hair, Keepsake, Outfit } from "./festival";

const outfitPaint: Record<
  Outfit,
  { cloth: string; shade: string; light: string; trim: string }
> = {
  peach: { cloth: "#ffb089", shade: "#e07a58", light: "#ffd2bc", trim: "#fff4e4" },
  mint: { cloth: "#86d4be", shade: "#3f9d88", light: "#c8f0e4", trim: "#f4fffb" },
  lilac: { cloth: "#c4a8e6", shade: "#8468bc", light: "#e4d4f6", trim: "#faf6ff" },
  honey: { cloth: "#efc05e", shade: "#d08a32", light: "#ffe3a0", trim: "#fff8dc" },
};

function hairBack(hair: Hair) {
  if (hair === "braid")
    return `<path d="M86 92 C68 140 74 198 104 236" fill="none" stroke="#6b3b28" stroke-width="22" stroke-linecap="round"/>
      <path d="M86 92 C70 140 76 196 102 230" fill="none" stroke="#9a5636" stroke-width="12" stroke-linecap="round"/>
      <circle cx="106" cy="242" r="11" fill="#e38aa0" stroke="#b85d78" stroke-width="2"/>`;
  if (hair === "waves")
    return `<path d="M68 108 C46 150 52 214 86 236 C70 188 74 142 90 112Z" fill="#7a4330"/>
      <path d="M212 108 C234 150 228 214 194 236 C210 188 206 142 190 112Z" fill="#7a4330"/>
      <path d="M74 120 C60 156 66 204 90 222" fill="none" stroke="#a35a3a" stroke-width="6" stroke-linecap="round"/>
      <path d="M206 120 C220 156 214 204 190 222" fill="none" stroke="#a35a3a" stroke-width="6" stroke-linecap="round"/>`;
  return `<circle cx="86" cy="78" r="26" fill="#7a4330"/>
    <circle cx="194" cy="78" r="26" fill="#7a4330"/>
    <circle cx="86" cy="78" r="12" fill="#e38aa0"/>
    <circle cx="194" cy="78" r="12" fill="#e38aa0"/>
    <circle cx="80" cy="72" r="5" fill="#f6c2cc"/>
    <circle cx="188" cy="72" r="5" fill="#f6c2cc"/>`;
}

function hairFront(hair: Hair) {
  if (hair === "braid")
    return `<path d="M78 108 C86 58 194 58 202 108 C188 78 92 78 78 108Z" fill="#8d4e34"/>
      <path d="M96 86 Q140 70 184 86" fill="none" stroke="#b56a42" stroke-width="7" stroke-linecap="round"/>
      <path d="M108 100 Q140 90 172 100" fill="none" stroke="#6b3b28" stroke-width="3" opacity=".45"/>`;
  if (hair === "waves")
    return `<path d="M70 118 C78 56 202 56 210 118 C198 86 172 74 140 76 C108 74 82 86 70 118Z" fill="#8d4e34"/>
      <path d="M88 104 Q108 88 126 106 Q146 86 168 104 Q184 92 196 108" fill="none" stroke="#b56a42" stroke-width="6" stroke-linecap="round"/>`;
  return `<path d="M74 112 C82 60 198 60 206 112 C192 80 88 80 74 112Z" fill="#8d4e34"/>
    <path d="M100 86 Q140 72 180 86" fill="none" stroke="#b56a42" stroke-width="6" stroke-linecap="round"/>`;
}

function keepsakeArt(wearing: readonly Keepsake[]) {
  const hat = wearing.includes("hat")
    ? `<g transform="translate(140 52)">
        <ellipse cx="0" cy="28" rx="54" ry="14" fill="#fff8ea" stroke="#c9844a" stroke-width="3"/>
        <path d="M-40 26 C-48 -16 -22 -38 0 -40 C22 -38 48 -16 40 26Z" fill="#fffdf6" stroke="#c9844a" stroke-width="3"/>
        <ellipse cx="0" cy="-6" rx="12" ry="8" fill="#f0a15a"/>
        <path d="M-18 8 Q0 16 18 8" fill="none" stroke="#f0d2a8" stroke-width="3"/>
      </g>`
    : "";
  const pin = wearing.includes("pin")
    ? `<g transform="translate(176 198)">
        <circle cx="0" cy="0" r="15" fill="#fff6d8" stroke="#c56a32" stroke-width="3"/>
        <ellipse cx="0" cy="2" rx="9" ry="7" fill="#ffe7b0"/>
        <path d="M-4 -2 Q0 -8 4 -2" fill="none" stroke="#6f9444" stroke-width="2.4"/>
      </g>`
    : "";
  const apron = wearing.includes("apron")
    ? `<g>
        <path d="M104 186 Q140 176 176 186 L186 286 Q140 300 94 286Z" fill="#fff6e4" stroke="#c9844a" stroke-width="3"/>
        <path d="M118 186 Q140 204 162 186" fill="none" stroke="#c9844a" stroke-width="3"/>
        <path d="M122 214 Q140 206 158 214" fill="none" stroke="#e38aa0" stroke-width="3"/>
        <circle cx="140" cy="240" r="9" fill="#f2b3c0"/>
        <path d="M130 240 h20 M140 230 v20" stroke="#d46b86" stroke-width="2.4"/>
      </g>`
    : "";
  return `${apron}${pin}${hat}`;
}

export function companionSvg(kind: Companion) {
  if (kind === "panda")
    return `<svg viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="128" rx="34" ry="8" fill="#6a3a2840"/>
      <circle cx="38" cy="42" r="18" fill="#2b282a"/>
      <circle cx="102" cy="42" r="18" fill="#2b282a"/>
      <ellipse cx="70" cy="86" rx="40" ry="36" fill="#fffaf3" stroke="#3a3330" stroke-width="3"/>
      <ellipse cx="50" cy="78" rx="14" ry="16" fill="#2b282a"/>
      <ellipse cx="90" cy="78" rx="14" ry="16" fill="#2b282a"/>
      <circle cx="53" cy="75" r="4.5" fill="#fff"/>
      <circle cx="93" cy="75" r="4.5" fill="#fff"/>
      <ellipse cx="70" cy="96" rx="9" ry="7" fill="#3a3330"/>
      <circle cx="46" cy="96" r="7" fill="#f2b3c0"/>
      <circle cx="94" cy="96" r="7" fill="#f2b3c0"/>
      <ellipse cx="48" cy="118" rx="12" ry="8" fill="#2b282a"/>
      <ellipse cx="92" cy="118" rx="12" ry="8" fill="#2b282a"/>
    </svg>`;
  if (kind === "kitten")
    return `<svg viewBox="0 0 140 140" aria-hidden="true">
      <ellipse cx="70" cy="128" rx="34" ry="8" fill="#6a3a2840"/>
      <path d="M34 58 L44 22 L64 50Z" fill="#f0a15a" stroke="#c56a32" stroke-width="3"/>
      <path d="M106 58 L96 22 L76 50Z" fill="#f0a15a" stroke="#c56a32" stroke-width="3"/>
      <path d="M42 50 L48 30 L58 48Z" fill="#f6c7a8"/>
      <path d="M98 50 L92 30 L82 48Z" fill="#f6c7a8"/>
      <ellipse cx="70" cy="86" rx="38" ry="34" fill="#ffbf7a" stroke="#c56a32" stroke-width="3"/>
      <ellipse cx="56" cy="82" rx="6" ry="8" fill="#3a2420"/>
      <ellipse cx="84" cy="82" rx="6" ry="8" fill="#3a2420"/>
      <circle cx="58" cy="80" r="2.2" fill="#fff"/>
      <circle cx="86" cy="80" r="2.2" fill="#fff"/>
      <path d="M70 92 l-6 7 h12z" fill="#e38aa0"/>
      <path d="M46 96 h-16 M46 102 h-14 M94 96 h16 M94 102 h14" stroke="#c56a32" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="48" cy="94" r="6" fill="#f2b3c0"/>
      <circle cx="92" cy="94" r="6" fill="#f2b3c0"/>
      <path d="M104 108 q18 4 16 18" fill="none" stroke="#e08a48" stroke-width="8" stroke-linecap="round"/>
    </svg>`;
  return `<svg viewBox="0 0 140 140" aria-hidden="true">
    <ellipse cx="70" cy="128" rx="36" ry="8" fill="#6a3a2840"/>
    <path d="M42 58 Q30 20 54 32 Q48 52 56 62" fill="#f4d7a8" stroke="#c9844a" stroke-width="3"/>
    <ellipse cx="72" cy="88" rx="38" ry="30" fill="#f7e2b8" stroke="#c9844a" stroke-width="3"/>
    <ellipse cx="92" cy="78" rx="18" ry="16" fill="#fff6e4"/>
    <circle cx="98" cy="76" r="4.2" fill="#3a2420"/>
    <circle cx="100" cy="74" r="1.6" fill="#fff"/>
    <path d="M52 46 Q78 18 108 48" fill="none" stroke="#e38aa0" stroke-width="8" stroke-linecap="round"/>
    <circle cx="82" cy="90" r="6" fill="#f2b3c0"/>
    <path d="M106 86 q10 3 12 10" fill="none" stroke="#c9844a" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="52" cy="116" rx="10" ry="7" fill="#e8c48a"/>
    <ellipse cx="90" cy="116" rx="10" ry="7" fill="#e8c48a"/>
  </svg>`;
}

export function characterSvg(
  look: Character,
  wearing: readonly Keepsake[] = [],
) {
  const paint = outfitPaint[look.outfit];
  return `<svg class="emi-svg" viewBox="0 0 280 360" aria-hidden="true">
    <ellipse cx="140" cy="344" rx="62" ry="12" fill="#6a3a2840"/>
    ${hairBack(look.hair)}
    <ellipse cx="108" cy="332" rx="18" ry="11" fill="#f0c2a0" stroke="#c9844a" stroke-width="2"/>
    <ellipse cx="172" cy="332" rx="18" ry="11" fill="#f0c2a0" stroke="#c9844a" stroke-width="2"/>
    <path d="M104 248 Q140 238 176 248 L186 326 Q140 340 94 326Z" fill="${paint.shade}"/>
    <path d="M92 176 Q140 154 188 176 L198 268 Q140 288 82 268Z" fill="${paint.cloth}" stroke="${paint.shade}" stroke-width="3"/>
    <path d="M112 184 Q140 198 168 184" fill="none" stroke="${paint.trim}" stroke-width="6" stroke-linecap="round"/>
    <path d="M108 230 Q140 242 172 230" fill="none" stroke="${paint.light}" stroke-width="5" opacity=".7"/>
    <circle cx="86" cy="206" r="16" fill="#f6c7a8"/>
    <circle cx="194" cy="206" r="16" fill="#f6c7a8"/>
    <circle cx="140" cy="128" r="54" fill="#f6c7a8" stroke="#d3926e" stroke-width="2"/>
    <ellipse cx="118" cy="132" rx="8" ry="11" fill="#3a2420"/>
    <ellipse cx="162" cy="132" rx="8" ry="11" fill="#3a2420"/>
    <circle cx="121" cy="128" r="3" fill="#fff"/>
    <circle cx="165" cy="128" r="3" fill="#fff"/>
    <circle cx="116" cy="136" r="1.6" fill="#ffeac7"/>
    <circle cx="160" cy="136" r="1.6" fill="#ffeac7"/>
    <ellipse cx="104" cy="148" rx="12" ry="8" fill="#f2b3c0"/>
    <ellipse cx="176" cy="148" rx="12" ry="8" fill="#f2b3c0"/>
    <path d="M128 154 Q140 164 152 154" fill="none" stroke="#c56a32" stroke-width="3.2" stroke-linecap="round"/>
    ${hairFront(look.hair)}
    ${keepsakeArt(wearing)}
  </svg>`;
}

export function hairChoiceSvg(hair: Hair) {
  if (hair === "buns")
    return `<svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="34" cy="38" r="16" fill="#8d4e34"/><circle cx="86" cy="38" r="16" fill="#8d4e34"/>
      <circle cx="34" cy="38" r="7" fill="#e38aa0"/><circle cx="86" cy="38" r="7" fill="#e38aa0"/>
      <circle cx="60" cy="70" r="28" fill="#f6c7a8"/>
      <path d="M34 62 C40 34 80 34 86 62 C78 48 42 48 34 62Z" fill="#8d4e34"/>
      <ellipse cx="50" cy="72" rx="4" ry="5" fill="#3a2420"/><ellipse cx="70" cy="72" rx="4" ry="5" fill="#3a2420"/>
    </svg>`;
  if (hair === "braid")
    return `<svg viewBox="0 0 120 120" aria-hidden="true">
      <path d="M78 58 C92 78 90 104 74 112" fill="none" stroke="#8d4e34" stroke-width="12" stroke-linecap="round"/>
      <circle cx="60" cy="64" r="28" fill="#f6c7a8"/>
      <path d="M34 56 C40 28 80 28 86 56 C78 42 42 42 34 56Z" fill="#8d4e34"/>
      <circle cx="74" cy="112" r="6" fill="#e38aa0"/>
      <ellipse cx="50" cy="66" rx="4" ry="5" fill="#3a2420"/><ellipse cx="70" cy="66" rx="4" ry="5" fill="#3a2420"/>
    </svg>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M28 70 C22 96 34 112 48 108 C40 90 40 74 46 62Z" fill="#8d4e34"/>
    <path d="M92 70 C98 96 86 112 72 108 C80 90 80 74 74 62Z" fill="#8d4e34"/>
    <circle cx="60" cy="66" r="28" fill="#f6c7a8"/>
    <path d="M32 60 C38 28 82 28 88 60 C80 44 40 44 32 60Z" fill="#8d4e34"/>
    <ellipse cx="50" cy="68" rx="4" ry="5" fill="#3a2420"/><ellipse cx="70" cy="68" rx="4" ry="5" fill="#3a2420"/>
  </svg>`;
}

export function outfitChoiceSvg(outfit: Outfit) {
  const paint = outfitPaint[outfit];
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M38 28 L60 40 L82 28 L98 50 L84 58 L84 98 L36 98 L36 58 L22 50Z" fill="${paint.cloth}" stroke="${paint.shade}" stroke-width="3"/>
    <path d="M48 44 Q60 54 72 44" fill="none" stroke="${paint.trim}" stroke-width="4"/>
    <path d="M44 72 Q60 80 76 72" fill="none" stroke="${paint.light}" stroke-width="4"/>
  </svg>`;
}

export function keepsakeSvg(kind: Keepsake) {
  if (kind === "hat")
    return `<svg viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="80" rx="42" ry="12" fill="#fff8ea" stroke="#c9844a" stroke-width="3"/>
      <path d="M26 78 C20 40 42 20 60 18 C78 20 100 40 94 78Z" fill="#fffdf4" stroke="#c9844a" stroke-width="3"/>
      <ellipse cx="60" cy="48" rx="11" ry="8" fill="#f0a15a"/>
    </svg>`;
  if (kind === "pin")
    return `<svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="34" fill="#fff6d8" stroke="#c56a32" stroke-width="4"/>
      <ellipse cx="60" cy="64" rx="20" ry="15" fill="#ffe7b0"/>
      <path d="M50 52 Q60 40 70 52" fill="none" stroke="#7a9a4a" stroke-width="4"/>
    </svg>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M34 28 H86 L94 100 H26Z" fill="#fff4dc" stroke="#c9844a" stroke-width="4"/>
    <path d="M44 28 Q60 48 76 28" fill="none" stroke="#c9844a" stroke-width="4"/>
    <circle cx="60" cy="68" r="10" fill="#f2b3c0"/>
    <path d="M50 68 h20 M60 58 v20" stroke="#d46b86" stroke-width="3"/>
  </svg>`;
}
