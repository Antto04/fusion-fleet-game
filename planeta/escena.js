/* Dibujos SVG: el planeta y las naves. Cada edificio crece en los niveles 3, 6 y 10; el astillero, con el tamaño de la flota. */
(function () {
  const fase = l => l >= 10 ? 3 : l >= 6 ? 2 : l >= 3 ? 1 : 0;
  const caja = (x, y, w, h, c = "#fbd9bd") => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x + w * .62} ${y}h${w * .38}v${h}h-${w * .38}z" fill="#9d4a52" opacity=".45"/>`;
  const luces = (x, y, n, p = 14) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * p}" y="${y}" width="7" height="7" rx="1" fill="#5b2740"/>`).join("");
  const sombra = (x, y, r) => `<ellipse cx="${x + 14}" cy="${y}" rx="${r}" ry="10" fill="#6c2b3e" opacity=".5"/>`;
  const E = {
    mando: l => { const f = fase(l), h = 78 + f * 20; return sombra(0, 0, 74) + caja(-54, -36, 108, 36, "#f2bfa3") + caja(-20, -h, 40, h) + `<path d="M-38 ${-h}h76l-12-24h-52z" fill="#fff1e8"/><path d="M8 ${-h}h30l-12-24h-22z" fill="#9d4a52" opacity=".45"/>` + luces(-26, -h - 14, 4) + luces(-46, -24, 7) + `<path d="M0 ${-h - 24}v-30" stroke="#fff1e8" stroke-width="4"/><circle cy="${-h - 56}" r="6" fill="#74e3d0"/>` + (f ? caja(-78, -24, 26, 24) : "") + (f > 1 ? caja(52, -52, 26, 52) + luces(58, -42, 1) : ""); },
    astillero: l => { const f = fase(l); let s = sombra(0, 0, 92); for (let i = 0; i <= Math.min(f, 2); i++) { const x = -88 + i * 60; s += `<path d="M${x} 0v-34a29 29 0 0 1 58 0v34z" fill="#fbd9bd"/><path d="M${x + 34} 0v-62a29 29 0 0 1 24 28v34z" fill="#9d4a52" opacity=".45"/><path d="M${x + 9} 0v-30a20 20 0 0 1 40 0v30z" fill="#4a2036"/><path d="M${x + 29} -32l12 24h-24z" fill="#ff9b73"/>`; } return s + `<path d="M${-78 + Math.min(f, 2) * 60 + 62} 0v-96h-58" stroke="#fff1e8" stroke-width="6" fill="none"/><path d="M${-78 + Math.min(f, 2) * 60 + 12} -96v24" stroke="#fff1e8" stroke-width="3"/>` + (f > 2 ? `<circle cx="-88" cy="-74" r="8" fill="#74e3d0"/>` : ""); },
    planta: l => { const f = fase(l); let s = sombra(0, 0, 80) + caja(-66, -44, 100, 44) + luces(-58, -30, 6); for (let i = 0; i <= f; i++) { const x = -60 + i * 24, h = 88 + (i % 2) * 18; s += caja(x, -h, 14, h - 44, "#f2bfa3") + `<path d="M${x + 7} ${-h - 4}q-12 -14 4 -24t8 -22" stroke="#fff1e8" stroke-width="9" stroke-linecap="round" fill="none" opacity=".55"/>`; } return s + `<path d="M40 0v-40a19 19 0 0 1 38 0v40z" fill="#fff1e8"/><path d="M62 0v-58a19 19 0 0 1 16 18v40z" fill="#9d4a52" opacity=".45"/><rect x="40" y="-26" width="38" height="7" fill="#ff9b73"/>`; },
    taller: l => { const f = fase(l); return sombra(0, 0, 66) + `<path d="M-56 0v-50l28 -18v18l28 -18v18l28 -18v68z" fill="#fbd9bd"/><path d="M0 0v-50l28 -18v68z" fill="#9d4a52" opacity=".4"/><rect x="-46" y="-32" width="34" height="32" fill="#4a2036"/><path d="M-29 -26l12 20h-24z" fill="#ff8d92"/>` + (f ? caja(30, -38, 32, 38, "#f2bfa3") : "") + (f > 1 ? `<path d="M46 -38v-44h-40" stroke="#fff1e8" stroke-width="5" fill="none"/>` : "") + (f > 2 ? luces(36, -28, 2) : ""); },
    observatorio: () => sombra(0, 0, 44) + `<path d="M-34 0v-30h68v30z" fill="#fbd9bd"/><path d="M8 0v-30h26v30z" fill="#9d4a52" opacity=".45"/><path d="M-38 -30a38 38 0 0 1 76 0z" fill="#fff1e8"/><path d="M12 -66a38 38 0 0 1 26 36h-26z" fill="#9d4a52" opacity=".45"/><path d="M-10 -34l26 -44 16 9 -26 44z" fill="#4a2036"/><path d="M14 -80l20 12" stroke="#74e3d0" stroke-width="6"/>` + luces(-26, -20, 3),
    escudo: (l, on) => { const f = fase(l), r = 24 + f * 4; return sombra(0, 0, 50) + `<path d="M-38 0l14 -40h48l14 40z" fill="#fbd9bd"/><path d="M6 0v-40h18l14 40z" fill="#9d4a52" opacity=".45"/><circle cy="${-48 - r}" r="${r}" fill="${on ? "#74e3d0" : "#87606d"}"/><path d="M${-r * .5} ${-48 - r * 1.3}q${r * .3} ${-r * .5} ${r * .8} ${-r * .3}" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><path d="M${-r - 7} ${-48 - r}a${r + 7} ${r + 7} 0 0 0 ${2 * r + 14} 0" stroke="#fff1e8" stroke-width="6" fill="none"/>`; }
  };
  const POS = { escudo: [92, 392], mando: [320, 372], planta: [540, 402], astillero: [118, 526], taller: [530, 526], observatorio: [326, 536] };
  const CORTO = { mando: "Mando", astillero: "Astillero", planta: "Planta", taller: "Taller", escudo: "Escudo", observatorio: "Observatorio" };

  function planeta(S, on) {
    const b = k => {
      const [x, y] = POS[k], ast = k === "astillero" || k === "observatorio", nv = ast ? [1, 3, 6, 10][Math.min(3, Math.floor(S.naves.length / 40))] : S.ed[k], t = ast ? CORTO[k] : `${CORTO[k]} ${nv}`, w = t.length * 12.5 + 22, ob = S.obras.some(o => o.k === k);
      return `<g role="button" tabindex="0" data-a="edificio" data-v="${k}" aria-label="${ast ? CORTO[k] : `${Reglas.EDIFICIOS[k].n}, nivel ${nv}`}${ob ? ", en obras" : ""}" transform="translate(${x} ${y})"><rect x="-90" y="-120" width="180" height="160" fill="transparent"/>${E[k](nv, on)}${ob ? `<path d="M-60 0v-74h120v74M-60 -37h120M-60 0l60 -37l60 37M-60 -37l60 -37l60 37" stroke="#ffd3ad" stroke-width="4" fill="none"/>` : ""}<rect class="et" x="${-w / 2}" y="8" width="${w}" height="32" rx="8"/><text y="32">${t}</text></g>`;
    };
    return `<svg viewBox="0 0 640 590" aria-label="Tu planeta">
<defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#713558"/><stop offset="1" stop-color="#ffb48a"/></linearGradient><linearGradient id="gig" x2="1" y2="1"><stop stop-color="#ffe3c4"/><stop offset="1" stop-color="#e8776d"/></linearGradient></defs>
<path fill="url(#cielo)" d="M-600 0h1840v400h-1840z"/>
${[[40, 40], [150, 86], [260, 30], [330, 90], [596, 44], [610, 190], [90, 170], [230, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 + 1.5}" fill="#fff1e8"/>`).join("")}
<g transform="translate(470 120) rotate(-16)"><path d="M-150 0a150 30 0 0 1 300 0" fill="none" stroke="#ffd3ad" stroke-width="12"/><circle r="84" fill="url(#gig)"/><path d="M-82 -18q82 26 164 0M-78 30q78 24 156 0" stroke="#d96a68" stroke-width="9" fill="none" opacity=".55"/><path d="M40 -74a84 84 0 0 1 -30 157q70 -60 30 -157z" fill="#8c3f5b" opacity=".45"/><path d="M-150 0a150 30 0 0 0 300 0" fill="none" stroke="#fff1e8" stroke-width="12"/></g>
<path d="M-600 300q300 -60 600 -10q60 -70 120 -30t110 -10q70 -60 140 0t130 -14t140 30q300 20 600 0v200h-1840z" fill="#d9705f"/>
<path d="M-600 340q400 -40 640 -8q80 -46 160 -6t190 -4t250 4q300 -10 600 10v300h-1840z" fill="#b9505a"/>
<path d="M-600 392q500 -44 900 -26t940 20v300h-1840z" fill="#a14054"/>
<path d="M-600 470q600 -34 1000 -14t840 10v200h-1840z" fill="#873450"/>
<ellipse cx="600" cy="462" rx="30" ry="8" fill="#6c2b3e"/><ellipse cx="22" cy="560" rx="40" ry="10" fill="#6c2b3e"/>
${["escudo", "mando", "planta", "observatorio", "astillero", "taller"].map(b).join("")}
${on ? `<path d="M-40 480A360 330 0 0 1 680 480" fill="#74e3d0" opacity=".1"/><path d="M-40 480A360 330 0 0 1 680 480" fill="none" stroke="#74e3d0" stroke-width="4" opacity=".8" pointer-events="none"/>` : ""}
</svg>`.replace('fill="#74e3d0" opacity=".1"/>', 'fill="#74e3d0" opacity=".1" pointer-events="none"/>');
  }

  const N = {
    caza: `<path d="M60 6l13 40 34 24v10l-34 -6 -4 12h-18l-4 -12 -34 6v-10l34 -24z" fill="#ffd3ad"/><path d="M60 6l13 40 34 24v10l-34 -6 -4 12h-9z" fill="#c55a55"/><path d="M60 26l6 20h-12z" fill="#4a2036"/>`,
    carguero: `<path d="M42 10h36l8 14v54h-52v-54z" fill="#ffd3ad"/><path d="M60 10h18l8 14v54h-26z" fill="#c55a55"/><path d="M14 30h18v18h-18zM14 52h18v18h-18zM88 30h18v18h-18zM88 52h18v18h-18z" fill="#74e3d0"/><path d="M47 16h26l4 9h-34z" fill="#4a2036"/>`,
    explorador: `<path d="M60 4q15 26 9 74h-18q-6 -48 9 -74z" fill="#ffd3ad"/><path d="M60 4q15 26 9 74h-9z" fill="#c55a55"/><ellipse cx="60" cy="54" rx="46" ry="11" fill="none" stroke="#74e3d0" stroke-width="6"/><circle cx="60" cy="32" r="6" fill="#4a2036"/>`,
    acorazado: `<path d="M60 4l22 24 6 34 20 10v10h-96v-10l20 -10 6 -34z" fill="#ffd3ad"/><path d="M60 4l22 24 6 34 20 10v10h-48z" fill="#c55a55"/><path d="M22 34v28M98 34v28" stroke="#fff1e8" stroke-width="7"/><path d="M48 30h24v10h-24zM44 48h32v10h-32z" fill="#4a2036"/>`
  };
  window.Escena = { planeta, fase, nave: k => `<svg viewBox="0 0 120 90" aria-hidden="true">${N[k]}</svg>` };
})();
