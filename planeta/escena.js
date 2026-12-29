/* Dibujos SVG: el planeta y las naves. Cada edificio crece con piezas de nivel 3, 6 y 10; el astillero y el puesto de mando, con el tamaño de la flota. */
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
  // Vegetación: el suelo reverdece y brotan plantas según el nivel medio de los edificios (0-15)
  const mezcla = (a, b, q) => "#" + [1, 3, 5].map(i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * q).toString(16).padStart(2, "0"); }).join("");
  const PLANTA = {
    mata: c => `<path d="M0 0q-3 -10 -11 -15q3 8 5 15zM0 0q-1 -14 1 -22q5 11 4 22zM4 0q1 -9 9 -14q-1 8 -4 14z" fill="${c}"/>`,
    flor: (c, p) => `<path d="M-6 0q-1 -8 -3 -13M0 0v-18M6 0q1 -7 4 -11" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="-9" cy="-14" r="4" fill="${p}"/><circle cy="-20" r="5" fill="${p}"/><circle cx="10" cy="-12" r="4" fill="${p}"/><circle cy="-20" r="1.8" fill="#fff1e8"/>`,
    arbusto: c => `<path d="M-22 0a12 12 0 0 1 4 -17a14 14 0 0 1 26 -4a12 12 0 0 1 14 21z" fill="${c}"/><path d="M4 0q10 -10 5 -21a12 12 0 0 1 13 21z" fill="#173f3a" opacity=".3"/>`,
    arbol: c => `<path d="M-3 0l1 -30h5l1 30z" fill="#5b2740"/><circle cx="-9" cy="-36" r="14" fill="${c}"/><circle cx="10" cy="-38" r="14" fill="${c}"/><circle cy="-50" r="16" fill="${c}"/><path d="M6 -65a16 16 0 0 1 10 14a14 14 0 0 1 -6 27q-6 1 -8 -3q14 -14 4 -38z" fill="#173f3a" opacity=".3"/>`,
    pino: c => `<path d="M-3 0v-14h6v14z" fill="#5b2740"/><path d="M0 -78l13 26h-7l12 20h-8l12 20h-44l12 -20h-8l12 -20h-7z" fill="${c}"/><path d="M0 -78l13 26h-7l12 20h-8l12 20h-22z" fill="#173f3a" opacity=".3"/>`
  };
  // Zonas de los edificios y sus rótulos, que quedan libres
  const LIBRE = [[24, 160, 420, 436], [228, 412, 395, 416], [452, 628, 420, 446], [14, 222, 500, 572], [262, 392, 500, 582], [452, 608, 500, 572]];
  const VERDES = ["#5fa15c", "#3f8a5a", "#7fb061", "#2f7655"], PETALOS = ["#ffd3ad", "#ff9b73", "#f7e27a", "#e9a6d8"];
  const JARDIN = (() => {
    let z = 7; const az = () => (z = (z * 16807) % 2147483647) / 2147483647, r = [], T = [["mata", 0.5], ["mata", 1], ["flor", 4], ["arbusto", 3], ["arbol", 5], ["pino", 7]];
    for (let i = 0; i < 5000; i++) {
      const x = i < 2500 ? az() * 640 : -580 + az() * 1800, y = 384 + az() * 204, [k, min] = T[Math.floor(az() * T.length)], alto = k === "arbol" || k === "pino", m = alto ? 16 : 8;
      if (LIBRE.some(([a, b, c, d]) => x > a - m && x < b + m && y > c - 4 && y < d + (alto ? 50 : 16)) || r.some(p => Math.abs(p.x - x) < 24 && Math.abs(p.y - y) < 11)) continue;
      r.push({ x: Math.round(x), y: Math.round(y), k, n: min + az() * (14.5 - min), e: (0.65 + 0.55 * (y - 384) / 204) * (0.85 + 0.3 * az()), c: VERDES[Math.floor(az() * 4)], p: PETALOS[Math.floor(az() * 4)] });
    }
    return r.sort((a, b) => a.y - b.y);
  })();
  const jardin = L => JARDIN.filter(p => p.n <= L).map(p => { const e = (p.e * Math.min(1, 0.45 + (L - p.n) * 0.2)).toFixed(2); return `<g transform="translate(${p.x} ${p.y}) scale(${e})">${PLANTA[p.k](p.c, p.p)}</g>`; }).join("");
  const POS = { escudo: [92, 392], mando: [320, 372], planta: [540, 402], astillero: [118, 526], taller: [530, 526], observatorio: [326, 536] };
  const CORTO = { mando: "Mando", astillero: "Astillero", planta: "Planta", taller: "Taller", escudo: "Escudo", observatorio: "Observ." };

  /* Cielo: depende de la hora del dispositivo y del nivel medio de los edificios.
     Cada momento: hora, cielo con polvo, a medias y limpio (arriba y abajo), color de la luz, su fuerza y estrellas visibles */
  const NOCHE = [["#1d1230", "#4d2745"], ["#141232", "#3a3160"], ["#0a1030", "#2a3f78"], "#10163c", 0.58, 1], DIA = [["#a05a58", "#f2b78f"], ["#7d86c4", "#ffe0c6"], ["#3a93da", "#d3f0fb"], "#ffffff", 0, 0];
  const MOMENTOS = [[0, ...NOCHE], [5.2, ...NOCHE], [6.8, ["#6a3a62", "#f0a083"], ["#5f5796", "#ffbf9f"], ["#4c74b8", "#ffd3b0"], "#ff9a78", 0.14, 0.25], [8.8, ...DIA], [17.6, ...DIA], [19.6, ["#713558", "#ffb48a"], ["#59438a", "#ffae88"], ["#3d4f9e", "#ffac7c"], "#e0705a", 0.18, 0.3], [21.4, ...NOCHE], [24, ...NOCHE]];
  function momento(h) {
    const i = MOMENTOS.findIndex((m, j) => h < MOMENTOS[j + 1][0]), a = MOMENTOS[i], b = MOMENTOS[i + 1], p = (h - a[0]) / (b[0] - a[0]);
    return { cielos: [1, 2, 3].map(k => [0, 1].map(z => mezcla(a[k][z], b[k][z], p))), luz: mezcla(a[4], b[4], p), f: a[5] + (b[5] - a[5]) * p, est: a[6] + (b[6] - a[6]) * p };
  }
  const aire = (L, h) => { const c = momento(h).cielos, q = L / 15; return [0, 1].map(z => q < 0.5 ? mezcla(c[0][z], c[1][z], 2 * q) : mezcla(c[1][z], c[2][z], 2 * q - 1)); };
  // Tiñe un dibujo con la luz del momento; de noche se encienden las ventanas
  function tinte(svg, h, ventanas) {
    const m = momento(h), memo = {};
    return svg.replace(/#[0-9a-f]{6}/g, c => memo[c] = memo[c] || (ventanas && c === "#5b2740" ? mezcla(c, "#ffdc82", Math.min(1, m.est * 1.2)) : c === "#74e3d0" ? c : mezcla(c, m.luz, m.f)));
  }
  const ESTRELLAS = (() => { let z = 11; const az = () => (z = (z * 16807) % 2147483647) / 2147483647; return Array.from({ length: 170 }, () => [Math.round(-600 + az() * 1840), Math.round(4 + az() * 290), (0.8 + az() * az() * 2.4).toFixed(1)]); })();
  const nube = (x, y, e) => `<path transform="translate(${x} ${y}) scale(${e})" d="M-60 0a16 16 0 0 1 6 -30a26 26 0 0 1 46 -14a20 20 0 0 1 34 8a18 18 0 0 1 24 36z" fill="#ffffff"/>`;
  function cielo(L, h) {
    const q = L / 15, m = momento(h), [, abajo] = aire(L, h), dia = (h - 6) / 14, polvo = 1 - q, claro = 1 - m.est;
    const sol = dia > 0 && dia < 1 ? `<g transform="translate(${Math.round(-20 + dia * 680)} ${Math.round(330 - Math.sin(dia * Math.PI) * 270)})"><circle r="60" fill="#fff1c9" opacity=".16"/><circle r="38" fill="#fff1c9" opacity=".28"/><circle r="22" fill="#fff6dc"/></g>` : "";
    return `<path fill="url(#cielo)" d="M-600 0h1840v400h-1840z"/>
<g fill="#fff1e8" opacity="${(m.est * (0.45 + 0.55 * q)).toFixed(2)}">${ESTRELLAS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
${sol}<g transform="translate(470 120) rotate(-16)"><circle r="100" fill="#ffe3c4" opacity="${(0.06 * q).toFixed(2)}"/><path d="M-150 0a150 30 0 0 1 300 0" fill="none" stroke="#ffd3ad" stroke-width="12"/><circle r="84" fill="url(#gig)"/><path d="M-82 -18q82 26 164 0M-78 30q78 24 156 0" stroke="#d96a68" stroke-width="9" fill="none" opacity=".55"/><g fill="none" opacity="${q.toFixed(2)}"><path d="M-70 -46q70 22 140 0M-60 58q60 18 120 0" stroke="#fff1e8" stroke-width="5" opacity=".55"/><path d="M-84 6q84 26 168 0" stroke="#c95a62" stroke-width="4" opacity=".5"/><ellipse cx="-34" cy="42" rx="15" ry="7" fill="#c95a62" opacity=".6"/></g><path d="M40 -74a84 84 0 0 1 -30 157q70 -60 30 -157z" fill="#8c3f5b" opacity=".45"/><path d="M-150 0a150 30 0 0 0 300 0" fill="none" stroke="#fff1e8" stroke-width="12"/><path d="M-150 0a150 30 0 0 0 300 0" fill="none" stroke="#c98f7f" stroke-width="2" opacity="${q.toFixed(2)}"/></g>
<path fill="${abajo}" opacity="${(0.5 * polvo).toFixed(2)}" d="M-600 0h1840v400h-1840z"/>
<g fill="${mezcla(abajo, "#fff1e8", 0.25)}" opacity="${(0.3 * polvo).toFixed(2)}"><path d="M-600 150q460 -40 920 0t920 0v34q-460 40 -920 0t-920 0z"/><path d="M-600 236q460 36 920 0t920 0v30q-460 -36 -920 0t-920 0z"/></g>
<g opacity="${(Math.max(0, q - 0.4) * 1.3 * (0.25 + 0.75 * claro)).toFixed(2)}">${tinte(nube(110, 96, 0.9) + nube(236, 218, 0.6) + nube(-260, 130, 1.2) + nube(900, 110, 1.3) + nube(1120, 210, 0.8) + nube(-480, 220, 0.8), h)}</g>`;
  }

  const horaLocal = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  function planeta(S, on, h = horaLocal()) {
    const b = k => {
      const [x, y] = POS[k], ast = !Reglas.EDIFICIOS[k], nv = ast ? [1, 3, 6, 10][Math.min(3, Math.floor(S.naves.length / 40))] : Reglas.piezaDe(S, k)[0], t = ast ? CORTO[k] : `${CORTO[k]}${nv ? " N" + nv : ""}`, w = t.length * 12.5 + 22;
      return `<g role="button" tabindex="0" data-a="edificio" data-v="${k}" aria-label="${ast ? { mando: "Puesto de mando", astillero: "Astillero" }[k] : `${Reglas.EDIFICIOS[k].n}, ${Reglas.PIEZAS[Reglas.EDIFICIOS[k].t].toLowerCase()} de nivel ${Reglas.piezaDe(S, k)[0]}`}" transform="translate(${x} ${y})"><rect x="-90" y="-120" width="180" height="160" fill="transparent"/>${tinte(E[k](nv, on), h, true)}<rect class="et" x="${-w / 2}" y="8" width="${w}" height="32" rx="8"/><text y="32">${t}</text></g>`;
    };
    const eds = Object.keys(Reglas.EDIFICIOS), L = eds.reduce((a, k) => a + Reglas.piezaDe(S, k)[0], 0) / eds.length, q = L / 15, suelo = (a, m, v) => q < 0.5 ? mezcla(a, m, 2 * q) : mezcla(m, v, 2 * q - 1);   // tierra roja, ocre y verde
    return `<svg viewBox="0 0 640 590" aria-label="Tu planeta">
<defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${aire(L, h)[0]}"/><stop offset="1" stop-color="${aire(L, h)[1]}"/></linearGradient><linearGradient id="gig" x2="1" y2="1"><stop stop-color="#ffe3c4"/><stop offset="1" stop-color="#e8776d"/></linearGradient></defs>
${cielo(L, h)}
${tinte(`<path d="M-600 300q300 -60 600 -10q60 -70 120 -30t110 -10q70 -60 140 0t130 -14t140 30q300 20 600 0v200h-1840z" fill="${suelo("#d9705f", "#d9935a", "#b5b064")}"/>
<path d="M-600 340q400 -40 640 -8q80 -46 160 -6t190 -4t250 4q300 -10 600 10v300h-1840z" fill="${suelo("#b9505a", "#b98549", "#7fa455")}"/>
<path d="M-600 392q500 -44 900 -26t940 20v300h-1840z" fill="${suelo("#a14054", "#93803f", "#569350")}"/>
<path d="M-600 470q600 -34 1000 -14t840 10v200h-1840z" fill="${suelo("#873450", "#75703c", "#3a7f4d")}"/>
<g opacity="${(1 - q).toFixed(2)}"><ellipse cx="600" cy="462" rx="30" ry="8" fill="#6c2b3e"/><ellipse cx="22" cy="560" rx="40" ry="10" fill="#6c2b3e"/></g>
<g pointer-events="none">${jardin(L)}</g>`, h)}
${["escudo", "mando", "planta", "observatorio", "astillero", "taller"].map(b).join("")}
${on ? `<path d="M-40 480A360 330 0 0 1 680 480" fill="#74e3d0" opacity=".1"/><path d="M-40 480A360 330 0 0 1 680 480" fill="none" stroke="#74e3d0" stroke-width="4" opacity=".8" pointer-events="none"/>` : ""}
</svg>`.replace('fill="#74e3d0" opacity=".1"/>', 'fill="#74e3d0" opacity=".1" pointer-events="none"/>');
  }

  window.Escena = { planeta, fase };
})();
