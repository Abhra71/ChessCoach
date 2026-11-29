// The two Knightwise coaches, Maya and Viktor, drawn in code (flat cartoon, original characters). Each face has four moods
// (pleased, calm, worried, thinking), blinks by itself and moves its mouth while it talks (see coach.css).
// KnightwiseFaces.svg(coach, mood) -> an <svg> string.
(() => {
  const LOOK = {
    maya: {  // former champion, about 35: brown skin, black hair in a bun, navy blazer, small earrings
      skin: "#A86F4C", shade: "#8E5B3C", hair: "#1E1613", top: "#22324F", collar: "#F2EEE6", lips: "#7A3E2E",
      back: `<circle cx="60" cy="24" r="12" fill="HAIR"/>`,
      front: `<path d="M33 55 C31 33 46 24 60 24 C76 24 89 34 87 55 C84 44 76 37 60 37 C47 37 38 43 33 55Z" fill="HAIR"/>`,
      extra: `<circle cx="33.5" cy="66" r="2.2" fill="#E8C766"/><circle cx="86.5" cy="66" r="2.2" fill="#E8C766"/>`,
      clothes: `<path d="M50 96 L60 108 L70 96 Z" fill="COLLAR"/>`,
    },
    viktor: {  // veteran, about 60: light skin, grey hair and beard, round glasses, brown cardigan
      skin: "#E9C2A0", shade: "#D3A783", hair: "#B9B6B1", top: "#6B4A33", collar: "#E9E4DA", lips: "#9A5A4A",
      back: "",
      front: `<path d="M33 60 C31 46 33 38 38 34 C38 42 40 46 41 50 C40 44 41 40 44 37 M87 60 C89 46 87 38 82 34 C82 42 80 46 79 50 C80 44 79 40 76 37" fill="HAIR" stroke="HAIR" stroke-width="3"/>`,
      extra: `<path d="M38 70 C40 92 50 98 60 98 C70 98 80 92 82 70 C78 82 70 84 60 84 C50 84 42 82 38 70Z" fill="HAIR"/>
        <g fill="none" stroke="#3B3B3B" stroke-width="1.8"><circle cx="49" cy="59" r="7"/><circle cx="71" cy="59" r="7"/><path d="M56 59 Q60 56 64 59"/></g>`,
      clothes: `<path d="M50 96 L60 110 L70 96 Z" fill="COLLAR"/><circle cx="60" cy="114" r="1.5" fill="#3A2718"/>`,
    },
  };

  const BROWS = {
    pleased: ["M43 48 Q49 44 55 47", "M65 47 Q71 44 77 48"],
    calm: ["M43 49 Q49 47 55 49", "M65 49 Q71 47 77 49"],
    worried: ["M43 51 Q49 49 55 46", "M65 46 Q71 49 77 51"],
    thinking: ["M43 46 Q49 42 55 45", "M65 50 Q71 49 77 50"],
    excited: ["M43 46 Q49 41 55 45", "M65 45 Q71 41 77 46"],
    serious: ["M43 47 Q49 48 55 51", "M65 51 Q71 48 77 47"],
  };
  const MOUTH = {
    pleased: `<path d="M50 73 Q60 84 70 73 Z" fill="#5A2A22"/><path d="M52 74 Q60 77 68 74" stroke="#fff" stroke-width="2.2" fill="none"/>`,
    calm: `<path d="M52 75 Q60 80 68 75" stroke="LIPS" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    worried: `<path d="M53 78 Q60 73 67 78" stroke="LIPS" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    thinking: `<path d="M54 76 Q60 76 66 74" stroke="LIPS" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    excited: `<path d="M48 72 Q60 88 72 72 Z" fill="#5A2A22"/><path d="M50 73 Q60 76 70 73" stroke="#fff" stroke-width="2.4" fill="none"/>
      <ellipse cx="60" cy="81" rx="5" ry="2.2" fill="#C8505A"/>`,
    serious: `<path d="M53 76 L67 76" stroke="LIPS" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
  };

  function eyes(mood) {
    if (mood === "pleased" || mood === "excited") {
      return `<g class="kw-eyes" stroke="#2A1D18" stroke-width="2.6" stroke-linecap="round" fill="none">
        <path d="M45 60 Q49 55 53 60"/><path d="M67 60 Q71 55 75 60"/></g>`;
    }
    const dx = mood === "thinking" ? -1.4 : 0, dy = mood === "thinking" ? -1.6 : 0;
    return `<g class="kw-eyes"><ellipse cx="49" cy="59" rx="4.2" ry="4.6" fill="#fff"/><ellipse cx="71" cy="59" rx="4.2" ry="4.6" fill="#fff"/>
      <circle cx="${49 + dx}" cy="${59.5 + dy}" r="2.6" fill="#2A1D18"/><circle cx="${71 + dx}" cy="${59.5 + dy}" r="2.6" fill="#2A1D18"/>
      <circle cx="${50 + dx}" cy="${58.4 + dy}" r=".8" fill="#fff"/><circle cx="${72 + dx}" cy="${58.4 + dy}" r=".8" fill="#fff"/></g>`;
  }

  function svg(coach, mood = "calm") {
    const L = LOOK[coach] || LOOK.maya;
    mood = BROWS[mood] ? mood : "calm";
    const fill = s => s.replace(/HAIR/g, L.hair).replace(/COLLAR/g, L.collar).replace(/LIPS/g, L.lips);
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="kw-face kw-${coach} kw-${mood}" role="img" aria-label="${coach}">
      <circle cx="60" cy="60" r="60" fill="#14161A"/>
      <clipPath id="kw-clip-${coach}"><circle cx="60" cy="60" r="60"/></clipPath>
      <g clip-path="url(#kw-clip-${coach})">
        <path d="M14 124 C16 102 34 92 60 92 C86 92 104 102 106 124Z" fill="${L.top}"/>
        ${fill(L.clothes)}
        <rect x="52" y="80" width="16" height="16" rx="6" fill="${L.shade}"/>
        ${fill(L.back)}
        <ellipse cx="33" cy="62" rx="4" ry="6" fill="${L.shade}"/><ellipse cx="87" cy="62" rx="4" ry="6" fill="${L.shade}"/>
        <ellipse cx="60" cy="60" rx="26" ry="29" fill="${L.skin}"/>
        ${fill(L.front)}
        <g stroke="${L.hair === "#B9B6B1" ? "#8E8A84" : L.hair}" stroke-width="2.4" stroke-linecap="round" fill="none">
          <path d="${BROWS[mood][0]}"/><path d="${BROWS[mood][1]}"/></g>
        ${eyes(mood)}
        <path d="M60 62 Q57 69 60 70 Q62 70 63 69" stroke="${L.shade}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <g class="kw-mouth">${fill(MOUTH[mood])}</g>
        <ellipse class="kw-talk" cx="60" cy="76" rx="5.5" ry="4" fill="#5A2A22"/>
        ${fill(L.extra)}
      </g></svg>`;
  }

  // ---- the coach as a character: head, body and arms, leaning on the top edge of the message box ----
  // Gestures by mood: calm = both hands on the edge; pleased = thumbs up; thinking = hand on chin;
  // worried = hand on cheek. While talking, the right arm gestures (coach.css).
  // Arms: a path from the shoulder and where the hand ends up, with the kind of hand.
  const ARM = {
    rest: { l: ["M56 128 Q40 152 54 170", [54, 170]], r: ["M124 128 Q140 152 126 170", [126, 170]] },
    thumbs: { r: ["M124 128 Q154 150 148 120", [148, 114], "thumb"] },
    chin: { r: ["M124 128 Q146 170 106 112", [104, 109]] },
    cheek: { l: ["M56 128 Q28 152 64 96", [66, 92]] },
    wave: { r: ["M124 128 Q152 128 150 96", [150, 88], "palm"] },
    explain: { r: ["M124 128 Q150 158 140 134", [142, 130], "palmup"] },
    point: { l: ["M56 128 Q34 126 18 118", [12, 116], "point"] },
    celebrate: { l: ["M56 128 Q36 112 38 86", [38, 80], "fist"], r: ["M124 128 Q144 112 142 86", [142, 80], "fist"] },
    warn: { r: ["M124 128 Q152 146 146 112", [146, 106], "finger"] },
    listen: { r: ["M124 128 Q150 120 122 82", [120, 78], "palm"] },
    pump: { r: ["M124 128 Q154 138 142 106", [142, 100], "fist"] },
  };
  // situation -> [face, left arm, right arm]. Each coach plays them in their own style (coach.css / buddy.css).
  const SITUATION = {
    calm: ["calm", "rest", "rest"], pleased: ["pleased", "rest", "thumbs"], thinking: ["thinking", "rest", "chin"],
    worried: ["worried", "cheek", "rest"], greet: ["pleased", "rest", "wave"], bye: ["pleased", "rest", "wave"],
    explain: ["calm", "rest", "explain"], point: ["calm", "point", "rest"], celebrate: ["excited", "celebrate", "celebrate"],
    encourage: ["excited", "rest", "pump"], warn: ["serious", "rest", "warn"], listen: ["calm", "rest", "listen"],
  };

  function hand([x, y], L, kind) {
    const S = L.skin, D = L.shade;
    if (kind === "thumb") return `<rect x="${x - 8}" y="${y - 7}" width="16" height="15" rx="6" fill="${S}"/>
        <rect x="${x - 3}" y="${y - 19}" width="7" height="15" rx="3.5" fill="${S}"/>
        <path d="M${x - 6} ${y} h11 M${x - 6} ${y + 4} h11" stroke="${D}" stroke-width="1.2"/>`;
    if (kind === "fist") return `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="6" fill="${S}"/>
        <path d="M${x - 6} ${y - 2} h12 M${x - 6} ${y + 2} h12" stroke="${D}" stroke-width="1.2"/>`;
    if (kind === "finger") return `<rect x="${x - 7}" y="${y - 3}" width="14" height="13" rx="5" fill="${S}"/>
        <rect x="${x - 2.5}" y="${y - 18}" width="6" height="17" rx="3" fill="${S}"/>`;
    if (kind === "point") return `<rect x="${x - 2}" y="${y - 6}" width="14" height="13" rx="5" fill="${S}"/>
        <rect x="${x - 14}" y="${y - 4}" width="16" height="6" rx="3" fill="${S}"/>`;
    if (kind === "palm") return `<ellipse cx="${x}" cy="${y + 2}" rx="8.5" ry="8" fill="${S}"/>
        ${[-6, -2, 2, 6].map(dx => `<rect x="${x + dx - 2}" y="${y - 12}" width="4" height="12" rx="2" fill="${S}"/>`).join("")}
        <rect x="${x + 6}" y="${y - 2}" width="9" height="4.5" rx="2.2" fill="${S}" transform="rotate(-30 ${x + 6} ${y})"/>`;
    if (kind === "palmup") return `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${S}"/>
        <path d="M${x - 8} ${y - 3} q8 -4 16 0" stroke="${D}" stroke-width="1.1" fill="none"/>`;
    return `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="7.5" fill="${S}"/>
      <path d="M${x - 4} ${y - 5} v6 M${x} ${y - 6} v7 M${x + 4} ${y - 5} v6" stroke="${D}" stroke-width="1.1" stroke-linecap="round"/>`;
  }

  // ---- Viktor's new look (step 4, 29 Nov; a preview until the owner says yes: window.KW_LOOK_V2) ----
  // Same cartoon, film quality: soft light on the skin from the upper left, a rim of light on the right, a shadow under
  // the chin, a beard with strands, glasses with glints, a knitted cardigan over a shirt, his notebook under his arm.
  // The moving parts keep their names (kw-pose, kw-brows, kw-eyes, kw-mouth, kw-talk, arms), so every movement works.
  let v2n = 0;
  function viktorV2(situation) {
    const n = ++v2n, id = s => `kv${n}-${s}`;
    const [mood, leftArm, rightArm] = SITUATION[situation] || SITUATION.calm;
    const SKIN = `url(#${id("skin")})`, KNIT = `url(#${id("knit")})`, BEARD = `url(#${id("beard")})`;
    const L2 = { skin: "#EBC3A0", shade: "#C99A76", top: KNIT };
    const arm = (side, name) => {
      const [path, at, kind] = (ARM[name] && ARM[name][side]) || ARM.rest[side];
      return `<path d="${path}" stroke="#4A3120" stroke-width="17" stroke-linecap="round" fill="none"/>
        <path d="${path}" stroke="${KNIT}" stroke-width="14" stroke-linecap="round" fill="none"/>${hand(at, L2, kind)}`;
    };
    const brows = BROWS[mood];
    const head = `<g transform="translate(30 13)"><g class="kw-pose">
        <path d="M30 56 C28 50 30 44 34 43 C38 50 37 60 35 66 C31 65 30 61 30 56Z" fill="#D9A983"/>
        <path d="M90 56 C92 50 90 44 86 43 C82 50 83 60 85 66 C89 65 90 61 90 56Z" fill="#C99A76"/>
        <ellipse cx="60" cy="60" rx="26.5" ry="29.5" fill="${SKIN}"/>
        <path d="M80 42 C88 52 88 70 80 82" stroke="#FFE6CF" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
        <path d="M44 41 Q52 37 60 38 M47 44 Q55 41 63 42" stroke="#C99A76" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>
        <path d="M33 58 C30 42 34 33 41 30 C41 38 42 42 44 46 C43 40 45 35 49 33 C46 40 46 45 47 49 C42 47 37 51 33 58Z" fill="url(#${id("hair")})"/>
        <path d="M87 58 C90 42 86 33 79 30 C79 38 78 42 76 46 C77 40 75 35 71 33 C74 40 74 45 73 49 C78 47 83 51 87 58Z" fill="url(#${id("hair")})"/>
        <path d="M37 40 Q40 36 44 35 M83 40 Q80 36 76 35" stroke="#F2F0EC" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/>
        <ellipse cx="44" cy="69" rx="5" ry="3" fill="#E58E7A" opacity=".28"/><ellipse cx="76" cy="69" rx="5" ry="3" fill="#E58E7A" opacity=".28"/>
        <g class="kw-brows" stroke="#9A958E" stroke-width="3" stroke-linecap="round" fill="none"><path d="${brows[0]}"/><path d="${brows[1]}"/></g>
        ${eyes(mood)}
        <path d="M40 63 Q42 65 44 64 M80 63 Q78 65 76 64" stroke="#C99A76" stroke-width=".9" fill="none" opacity=".8"/>
        <path d="M60 60 Q56.5 68 59 71 Q62 72 64 70" stroke="#B9886A" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="61.5" cy="67" rx="1.6" ry="1" fill="#FFF1E3" opacity=".7"/>
        <path d="M36 70 C37 92 48 101 60 101 C72 101 83 92 84 70 C80 80 73 82 66 81 Q60 79 54 81 C47 82 40 80 36 70Z" fill="${BEARD}"/>
        <path d="M44 84 Q46 92 50 96 M52 86 Q53 94 56 99 M68 86 Q67 94 64 99 M76 84 Q74 92 70 96 M60 88 L60 99" stroke="#8C8882" stroke-width=".8" fill="none" opacity=".6"/>
        <path d="M47 73 Q53 69 60 72 Q67 69 73 73 Q68 77 60 75 Q52 77 47 73Z" fill="#C8C4BE"/>
        <g class="kw-mouth">${MOUTH[mood].replace(/LIPS/g, "#8E5446")}</g>
        <ellipse class="kw-talk" cx="60" cy="78" rx="5.5" ry="4" fill="#5A2A22"/>
        <g fill="rgba(210,230,255,.10)" stroke="#2E2A26" stroke-width="2.1"><circle cx="49" cy="59" r="7.4"/><circle cx="71" cy="59" r="7.4"/></g>
        <path d="M56.4 58.5 Q60 55.6 63.6 58.5 M41.6 58 L35 56 M78.4 58 L85 56" stroke="#2E2A26" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M44.5 55 Q46.5 53.2 49 53.4 M66.5 55 Q68.5 53.2 71 53.4" stroke="#fff" stroke-width="1.3" fill="none" opacity=".85" stroke-linecap="round"/>
      </g></g>`;
    return `<svg viewBox="0 0 180 176" xmlns="http://www.w3.org/2000/svg" class="kw-face kw-figure kw-viktor kw-v2 kw-${mood} kw-do-${situation}" role="img" aria-label="viktor">
      <defs>
        <radialGradient id="${id("skin")}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#F6D7BB"/><stop offset=".55" stop-color="#E9BF9C"/><stop offset="1" stop-color="#CF9C78"/></radialGradient>
        <linearGradient id="${id("knit")}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#86603F"/><stop offset="1" stop-color="#57391F"/></linearGradient>
        <linearGradient id="${id("beard")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3E0DB"/><stop offset="1" stop-color="#A9A59F"/></linearGradient>
        <linearGradient id="${id("hair")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6E3DE"/><stop offset="1" stop-color="#A29E97"/></linearGradient>
        <pattern id="${id("rib")}" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M2.5 0 V6" stroke="#000" stroke-opacity=".10" stroke-width="1.4"/></pattern>
      </defs>
      <path d="M81 92 L81 116 Q90 124 99 116 L99 92 Z" fill="#CF9C78"/>
      <ellipse cx="90" cy="104" rx="11" ry="4" fill="#000" opacity=".16"/>
      <path d="M38 180 C40 134 60 114 80 113 L90 128 L100 113 C120 114 140 134 142 180Z" fill="#DCE5EE"/>
      <path d="M80 113 L90 128 L86 116 Z M100 113 L90 128 L94 116 Z" fill="#F4F7FA"/>
      <path d="M38 180 C40 134 58 115 78 112 L90 150 L90 180Z M142 180 C140 134 122 115 102 112 L90 150 L90 180Z" fill="${KNIT}"/>
      <path d="M38 180 C40 134 58 115 78 112 L90 150 L90 180Z M142 180 C140 134 122 115 102 112 L90 150 L90 180Z" fill="url(#${id("rib")})"/>
      <path d="M78 112 L90 150 M102 112 L90 150" stroke="#3F2A19" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="158" r="2.2" fill="#2E1E12"/><circle cx="88" cy="170" r="2.2" fill="#2E1E12"/>
      <path d="M128 140 Q133 152 131 166" stroke="#FFE3C6" stroke-width="1.6" fill="none" opacity=".25"/>
      <g transform="rotate(-14 44 160)"><rect x="30" y="146" width="30" height="24" rx="3" fill="#7B2F25"/>
        <rect x="31" y="167" width="28" height="3" fill="#F1E8D6"/><rect x="50" y="146" width="3" height="24" fill="#C9A24A"/></g>
      ${head}
      <g class="kw-arm-l">${arm("l", leftArm)}</g>
      <g class="kw-arm-r">${arm("r", rightArm)}</g>
    </svg>`;
  }

  function figure(coach, situation = "calm") {
    if (coach === "viktor" && typeof window !== "undefined" && window.KW_LOOK_V2) return viktorV2(situation);
    const L = LOOK[coach] || LOOK.maya;
    const [mood, leftArm, rightArm] = SITUATION[situation] || SITUATION.calm;
    const fill = s => s.replace(/HAIR/g, L.hair).replace(/COLLAR/g, L.collar).replace(/LIPS/g, L.lips);
    const arm = (side, name) => {
      const [path, at, kind] = (ARM[name] && ARM[name][side]) || ARM.rest[side];
      return `<path d="${path}" stroke="${L.top}" stroke-width="15" stroke-linecap="round" fill="none"/>${hand(at, L, kind)}`;
    };
    // the head in a group of its own, so it can sway, turn and nod (step 4); the brows too, to lift as they speak
    const head = `<g transform="translate(30 13)"><g class="kw-pose">
        ${fill(L.back)}
        <ellipse cx="33" cy="62" rx="4" ry="6" fill="${L.shade}"/><ellipse cx="87" cy="62" rx="4" ry="6" fill="${L.shade}"/>
        <ellipse cx="60" cy="60" rx="26" ry="29" fill="${L.skin}"/>
        ${fill(L.front)}
        <g class="kw-brows" stroke="${L.hair === "#B9B6B1" ? "#8E8A84" : L.hair}" stroke-width="2.4" stroke-linecap="round" fill="none">
          <path d="${BROWS[mood][0]}"/><path d="${BROWS[mood][1]}"/></g>
        ${eyes(mood)}
        <path d="M60 62 Q57 69 60 70 Q62 70 63 69" stroke="${L.shade}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <g class="kw-mouth">${fill(MOUTH[mood])}</g>
        <ellipse class="kw-talk" cx="60" cy="76" rx="5.5" ry="4" fill="#5A2A22"/>
        ${fill(L.extra)}
      </g></g>`;
    return `<svg viewBox="0 0 180 176" xmlns="http://www.w3.org/2000/svg" class="kw-face kw-figure kw-${coach} kw-${mood} kw-do-${situation}" role="img" aria-label="${coach}">
      <path d="M81 92 L81 116 Q90 124 99 116 L99 92 Z" fill="${L.shade}"/>
      <path d="M81 101 Q90 108 99 101 L99 105 Q90 112 81 105 Z" fill="#000" opacity=".12"/>
      <path d="M38 180 C40 134 60 114 80 113 Q90 121 100 113 C120 114 140 134 142 180Z" fill="${L.top}"/>
      <g transform="translate(30 18)">${fill(L.clothes)}</g>
      ${head}
      <g class="kw-arm-l">${arm("l", leftArm)}</g>
      <g class="kw-arm-r">${arm("r", rightArm)}</g>
    </svg>`;
  }

  // each coach's country next to their name (28 Nov, the owner: Maya from India, Viktor from Germany). Drawn, not
  // emoji: Windows shows flag emoji as two letters ("IN").
  const FLAGS = {
    maya: { name: "India", art: `<rect width="18" height="4" fill="#FF9933"/><rect y="4" width="18" height="4" fill="#fff"/>
      <rect y="8" width="18" height="4" fill="#138808"/><circle cx="9" cy="6" r="1.5" fill="none" stroke="#000080" stroke-width=".5"/>` },
    viktor: { name: "Germany", art: `<rect width="18" height="4" fill="#000"/><rect y="4" width="18" height="4" fill="#DD0000"/>
      <rect y="8" width="18" height="4" fill="#FFCE00"/>` },
  };
  function flag(coach) {
    const f = FLAGS[coach];
    return f ? `<svg class="kw-flag" viewBox="0 0 18 12" width="18" height="12" role="img" aria-label="${f.name}"
      style="vertical-align:-1px;margin-left:5px;border-radius:2px"><title>${f.name}</title>${f.art}</svg>` : "";
  }

  window.KnightwiseFaces = { svg, figure, flag, coaches: Object.keys(LOOK), moods: Object.keys(BROWS), situations: Object.keys(SITUATION) };
})();
