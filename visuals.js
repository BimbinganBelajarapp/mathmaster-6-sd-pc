(function() {
  function renderBarChart(v) {
    const data = v.data || [];
    const maxVal = v.maxVal || Math.ceil(Math.max(...data.map(d => d.value)) / 10) * 10 || 100;
    const w = 340, h = 195;
    const padL = 36, padR = 14, padT = 26, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const barGap = chartW / data.length;
    const barW = Math.min(36, barGap * 0.56);

    let gridLines = '';
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const val = Math.round((maxVal / steps) * i);
      const y = padT + chartH - (chartH * (i / steps));
      gridLines += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
      gridLines += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>`;
    }

    let bars = '';
    data.forEach((d, i) => {
      const bh = (d.value / maxVal) * chartH;
      const x = padL + i * barGap + (barGap - barW) / 2;
      const y = padT + chartH - bh;
      bars += `
        <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="5" fill="#0d9488"/>
        <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${d.value}</text>
        <text x="${x + barW / 2}" y="${padT + chartH + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${d.label}</text>
      `;
    });

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Diagram Batang'}</div>
        <svg viewBox="0 0 ${w} ${h}" class="stimulus-svg" role="img" aria-label="${v.title || 'Diagram Batang'}">
          ${gridLines}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>
          <line x1="${padL}" y1="${padT + chartH}" x2="${w - padR}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>
          ${bars}
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderLineChart(v) {
    const data = v.data || [];
    const maxVal = v.maxVal || Math.ceil(Math.max(...data.map(d => d.value)) / 5) * 5 || 30;
    const w = 340, h = 195;
    const padL = 36, padR = 18, padT = 26, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

    let grid = '';
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const val = Math.round((maxVal / steps) * i);
      const y = padT + chartH - (chartH * (i / steps));
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748b">${val}</text>`;
    }

    const pts = data.map((d, i) => ({
      x: padL + i * stepX,
      y: padT + chartH - (d.value / maxVal) * chartH,
      label: d.label,
      value: d.value
    }));
    const polyPoints = pts.map(p => `${p.x},${p.y}`).join(' ');
    const dots = pts.map(p => `
      <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
      <text x="${p.x}" y="${p.y - 9}" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">${p.value}</text>
      <text x="${p.x}" y="${padT + chartH + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${p.label}</text>
    `).join('');

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Diagram Garis'}</div>
        <svg viewBox="0 0 ${w} ${h}" class="stimulus-svg">
          ${grid}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>
          <line x1="${padL}" y1="${padT + chartH}" x2="${w - padR}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>
          <polyline fill="none" stroke="#2563eb" stroke-width="2.5" points="${polyPoints}"/>
          ${dots}
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderPictogram(v) {
    const rows = (v.rows || []).map(r => {
      const full = Math.floor(r.count);
      const half = (r.count - full) >= 0.4;
      let icons = '';
      for (let i = 0; i < full; i++) icons += `<span class="picto-icon">${v.symbol || '🍎'}</span>`;
      if (half) icons += `<span class="picto-icon picto-half">${v.symbol || '🍎'}</span>`;
      return `<tr><td class="picto-lbl">${r.label}</td><td class="picto-icons">${icons}</td></tr>`;
    }).join('');

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Piktogram'}</div>
        <table class="stimulus-table"><tbody>${rows}</tbody></table>
        <div class="stimulus-caption"><strong>Keterangan:</strong> 1 simbol (${v.symbol || '🍎'}) = ${v.unitValue} ${v.unitName || 'buah'} (½ simbol = ${v.unitValue / 2} ${v.unitName || 'buah'}).</div>
      </div>
    `;
  }

  function renderFreqTable(v) {
    const head = (v.headers || []).map(h => `<th>${h}</th>`).join('');
    const body = (v.rows || []).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Tabel Data'}</div>
        <table class="stimulus-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderGarden(v) {
    const p = v.p || 12, l = v.l || 8, a = v.a || 6, m = v.m || 10;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Denah Taman Gabungan'}</div>
        <svg viewBox="0 0 320 155" class="stimulus-svg">
          <rect x="36" y="32" width="150" height="90" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
          <polygon points="186,32 186,122 266,122" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
          <line x1="186" y1="32" x2="186" y2="122" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5,4"/>
          <text x="111" y="23" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${p} m</text>
          <text x="111" y="140" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${p} m</text>
          <text x="20" y="81" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${l} m</text>
          <text x="226" y="140" text-anchor="middle" font-size="12" font-weight="800" fill="#15803d">${a} m</text>
          <text x="240" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#15803d">${m} m</text>
          <rect x="186" y="110" width="12" height="12" fill="none" stroke="#16a34a" stroke-width="1.5"/>
        </svg>
        <div class="stimulus-caption">Garis putus-putus adalah batas dalam (bukan sisi luar keliling).</div>
      </div>
    `;
  }

  function renderWallPaint(v) {
    const w1 = v.w1 || 5, h1 = v.h1 || 4, dw = v.dw || 1, dh = v.dh || 2;
    const w2 = v.w2 || 4, h2 = v.h2 || 4;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Denah Dinding yang Akan Dicat'}</div>
        <svg viewBox="0 0 365 168" class="stimulus-svg">
          <text x="95" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e293b">Ruang Tamu</text>
          <rect x="25" y="32" width="140" height="104" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <rect x="48" y="84" width="32" height="52" fill="#92400e" stroke="#451a03" stroke-width="1.5"/>
          <text x="95" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${w1} m</text>
          <text x="174" y="86" text-anchor="start" font-size="10.5" font-weight="700" fill="#0f172a">${h1} m</text>
          <text x="64" y="113" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">Pintu</text>
          <text x="64" y="148" text-anchor="middle" font-size="9.5" font-weight="700" fill="#78350f">${dw}m × ${dh}m</text>

          <text x="262" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e293b">Kamar Tidur</text>
          <rect x="210" y="32" width="104" height="104" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="262" y="27" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${w2} m</text>
          <text x="320" y="86" text-anchor="start" font-size="10.5" font-weight="700" fill="#0f172a">${h2} m</text>
        </svg>
        <div class="stimulus-caption">Area kuning = dinding dicat • Area cokelat = pintu (tidak dicat).</div>
      </div>
    `;
  }

  // === NEW GEOMETRY & MEASUREMENT SVGs ===

  function renderClock(v) {
    const hour = v.hour || 4;
    const min = v.minute || 0;
    const cx = 110, cy = 95, R = 74;
    const hourDeg = ((hour % 12) + min / 60) * 30 - 90;
    const minDeg = min * 6 - 90;
    const rad = (deg) => (deg * Math.PI) / 180;

    const hx = cx + 44 * Math.cos(rad(hourDeg));
    const hy = cy + 44 * Math.sin(rad(hourDeg));
    const mx = cx + 60 * Math.cos(rad(minDeg));
    const my = cy + 60 * Math.sin(rad(minDeg));

    // Angle arc (from 12 o'clock clockwise to hour hand for 1..6)
    const arcR = 26;
    const ax1 = cx + arcR * Math.cos(rad(minDeg));
    const ay1 = cy + arcR * Math.sin(rad(minDeg));
    const ax2 = cx + arcR * Math.cos(rad(hourDeg));
    const ay2 = cy + arcR * Math.sin(rad(hourDeg));
    const cwDiff = ((hourDeg - minDeg) % 360 + 360) % 360;
    const sweep = cwDiff <= 180 ? 1 : 0;

    let nums = '';
    for (let n = 1; n <= 12; n++) {
      const a = rad(n * 30 - 90);
      const nx = cx + 59 * Math.cos(a);
      const ny = cy + 59 * Math.sin(a) + 4;
      nums += `<text x="${nx}" y="${ny}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">${n}</text>`;
    }

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || `Jarum Jam Pukul ${String(hour).padStart(2,'0')}.${String(min).padStart(2,'0')}`}</div>
        <svg viewBox="0 0 220 190" class="stimulus-svg" style="max-width:210px;">
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="#1e293b" stroke-width="3.5"/>
          <path d="M ${cx} ${cy} L ${ax1} ${ay1} A ${arcR} ${arcR} 0 0 ${sweep} ${ax2} ${ay2} Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
          ${nums}
          <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>
          <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="${cx}" cy="${cy}" r="5" fill="#0f172a"/>
        </svg>
        <div class="stimulus-caption">Setiap 1 angka pada jam = 30°.</div>
      </div>
    `;
  }

  function renderCuboid(v) {
    const isCube = !!v.isCube;
    const unit = v.unit || 'cm';
    const pLbl = isCube ? `${v.s} ${unit}` : `${v.p} ${unit}`;
    const lLbl = isCube ? `${v.s} ${unit}` : `${v.l} ${unit}`;
    const tLbl = isCube ? `${v.s} ${unit}` : `${v.t} ${unit}`;
    const w = isCube ? 95 : 135;
    const h = isCube ? 95 : 82;
    const dx = 38, dy = 28;
    const x0 = isCube ? 82 : 62;
    const y0 = 56;

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || (isCube ? 'Bangun Ruang Kubus' : 'Bangun Ruang Balok')}</div>
        <svg viewBox="0 0 310 188" class="stimulus-svg" style="max-width:270px;">
          <!-- Back dashed edges -->
          <line x1="${x0+dx}" y1="${y0-dy}" x2="${x0+dx}" y2="${y0+h-dy}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="${x0+dx}" y1="${y0+h-dy}" x2="${x0+w+dx}" y2="${y0+h-dy}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="${x0}" y1="${y0+h}" x2="${x0+dx}" y2="${y0+h-dy}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
          <!-- Top face -->
          <polygon points="${x0},${y0} ${x0+dx},${y0-dy} ${x0+w+dx},${y0-dy} ${x0+w},${y0}" fill="#dbeafe" fill-opacity="0.75" stroke="#2563eb" stroke-width="2"/>
          <!-- Right face -->
          <polygon points="${x0+w},${y0} ${x0+w+dx},${y0-dy} ${x0+w+dx},${y0+h-dy} ${x0+w},${y0+h}" fill="#bfdbfe" fill-opacity="0.8" stroke="#2563eb" stroke-width="2"/>
          <!-- Front face -->
          <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#eff6ff" fill-opacity="0.7" stroke="#2563eb" stroke-width="2.2"/>
          <!-- Labels -->
          <text x="${x0 + w/2}" y="${y0 + h + 18}" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">${pLbl}</text>
          <text x="${x0 + w + dx/2 + 12}" y="${y0 + h - dy/2 + 14}" text-anchor="start" font-size="12" font-weight="800" fill="#1e3a8a">${lLbl}</text>
          <text x="${x0 + w + dx + 8}" y="${y0 + h/2 - dy/2 + 4}" text-anchor="start" font-size="12" font-weight="800" fill="#dc2626">${tLbl}</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderCubeOnCuboid(v) {
    const s = v.s || 10, p = v.p || 20, l = v.l || 10, t = v.t || 12;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Bangun Gabungan Kubus & Balok'}</div>
        <svg viewBox="0 0 290 195" class="stimulus-svg" style="max-width:280px;">
          <!-- Bottom Balok -->
          <polygon points="50,105 82,82 222,82 190,105" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <polygon points="190,105 222,82 222,142 190,165" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
          <rect x="50" y="105" width="140" height="60" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/>
          <!-- Top Kubus -->
          <polygon points="90,48 115,30 175,30 150,48" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <polygon points="150,48 175,30 175,85 150,103" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
          <rect x="90" y="48" width="60" height="55" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.2"/>
          <!-- Labels -->
          <text x="120" y="182" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">${p} cm</text>
          <text x="215" y="162" text-anchor="start" font-size="11.5" font-weight="800" fill="#1e3a8a">${l} cm</text>
          <text x="228" y="116" text-anchor="start" font-size="11.5" font-weight="800" fill="#1e3a8a">${t} cm</text>
          <text x="82" y="79" text-anchor="end" font-size="11.5" font-weight="800" fill="#15803d">${s} cm</text>
        </svg>
        <div class="stimulus-caption">Kubus (hijau, s = ${s} cm) di atas balok (biru, ${p}×${l}×${t} cm).</div>
      </div>
    `;
  }

  function renderTrapezoid(v) {
    const a = v.a || 12, b = v.b || 18, t = v.t || 10, u = v.unit || 'cm';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Bangun Datar Trapesium'}</div>
        <svg viewBox="0 0 280 155" class="stimulus-svg" style="max-width:260px;">
          <polygon points="85,35 195,35 235,120 45,120" fill="#fef3c7" stroke="#d97706" stroke-width="2.4"/>
          <line x1="85" y1="35" x2="85" y2="120" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,4"/>
          <rect x="85" y="108" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.5"/>
          <text x="140" y="25" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">${a} ${u}</text>
          <text x="140" y="139" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">${b} ${u}</text>
          <text x="94" y="82" text-anchor="start" font-size="12" font-weight="800" fill="#dc2626">t = ${t} ${u}</text>
        </svg>
      </div>
    `;
  }

  function renderCircle(v) {
    const mode = v.mode || 'full'; // 'full' | 'half'
    const u = v.unit || 'cm';
    if (mode === 'half') {
      const d = v.d || 28;
      return `
        <div class="stimulus-box">
          <div class="stimulus-title">${v.title || 'Setengah Lingkaran Tertutup'}</div>
          <svg viewBox="0 0 260 140" class="stimulus-svg" style="max-width:240px;">
            <path d="M 40 105 A 90 90 0 0 1 220 105 Z" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
            <text x="130" y="126" text-anchor="middle" font-size="12.5" font-weight="800" fill="#15803d">d = ${d} ${u}</text>
          </svg>
        </div>
      `;
    }
    const r = v.r || 14;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Lingkaran'}</div>
        <svg viewBox="0 0 220 175" class="stimulus-svg" style="max-width:210px;">
          <circle cx="110" cy="88" r="68" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/>
          <line x1="110" y1="88" x2="178" y2="88" stroke="#dc2626" stroke-width="2.2"/>
          <circle cx="110" cy="88" r="3.5" fill="#0f172a"/>
          <text x="144" y="80" text-anchor="middle" font-size="12.5" font-weight="800" fill="#dc2626">r = ${r} ${u}</text>
        </svg>
      </div>
    `;
  }

  function renderCylinder(v) {
    const r = v.r || 7, t = v.t || 20, u = v.unit || 'cm';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Bangun Ruang Tabung'}</div>
        <svg viewBox="0 0 265 188" class="stimulus-svg" style="max-width:230px;">
          <ellipse cx="110" cy="142" rx="56" ry="18" fill="#bfdbfe" stroke="#2563eb" stroke-width="2" stroke-dasharray="4,3"/>
          <path d="M 54 46 L 54 142 A 56 18 0 0 0 166 142 L 166 46" fill="#eff6ff" fill-opacity="0.7" stroke="#2563eb" stroke-width="2.2"/>
          <ellipse cx="110" cy="46" rx="56" ry="18" fill="#dbeafe" stroke="#2563eb" stroke-width="2.2"/>
          <line x1="110" y1="46" x2="166" y2="46" stroke="#dc2626" stroke-width="2"/>
          <circle cx="110" cy="46" r="3" fill="#0f172a"/>
          <text x="138" y="40" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">r = ${r} ${u}</text>
          <text x="174" y="98" text-anchor="start" font-size="12" font-weight="800" fill="#1e3a8a">t = ${t} ${u}</text>
        </svg>
      </div>
    `;
  }

  function renderCone(v) {
    const r = v.r || 7, t = v.t || 18, u = v.unit || 'cm';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Bangun Ruang Kerucut'}</div>
        <svg viewBox="0 0 265 188" class="stimulus-svg" style="max-width:230px;">
          <ellipse cx="110" cy="145" rx="56" ry="17" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
          <polygon points="110,28 54,145 166,145" fill="#ede9fe" fill-opacity="0.55" stroke="#7c3aed" stroke-width="2.2"/>
          <line x1="110" y1="28" x2="110" y2="145" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4,4"/>
          <line x1="110" y1="145" x2="166" y2="145" stroke="#2563eb" stroke-width="2"/>
          <circle cx="110" cy="145" r="3" fill="#0f172a"/>
          <text x="117" y="95" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">t = ${t} ${u}</text>
          <text x="138" y="139" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">r = ${r} ${u}</text>
        </svg>
      </div>
    `;
  }

  function renderImage(v) {
    return `
      <div class="stimulus-box">
        ${v.title ? `<div class="stimulus-title">${v.title}</div>` : ''}
        <img src="${v.src}" alt="${v.title || 'Gambar Soal'}" style="width:100%;max-width:360px;border-radius:10px;display:block;margin:0 auto;" />
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }


  function renderRoute(v) {
    // mode: 'meet' (A -> <- B) or 'single' (Start -> End)
    if (v.mode === 'meet') {
      return `
        <div class="stimulus-box">
          <div class="stimulus-title">${v.title || 'Ilustrasi Jarak & Berpapasan'}</div>
          <svg viewBox="0 0 340 125" class="stimulus-svg">
            <!-- Road -->
            <line x1="38" y1="68" x2="302" y2="68" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
            <line x1="44" y1="68" x2="296" y2="68" stroke="#f8fafc" stroke-width="1.5" stroke-dasharray="8,6"/>
            <!-- City A & B -->
            <circle cx="38" cy="68" r="14" fill="#2563eb"/>
            <text x="38" y="72" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${v.cityA || 'A'}</text>
            <circle cx="302" cy="68" r="14" fill="#16a34a"/>
            <text x="302" y="72" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${v.cityB || 'B'}</text>
            <!-- Arrows & Speeds -->
            <line x1="60" y1="42" x2="128" y2="42" stroke="#2563eb" stroke-width="2.5"/>
            <polygon points="128,37 138,42 128,47" fill="#2563eb"/>
            <text x="95" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">${v.speedA || '50 km/jam'}</text>

            <line x1="280" y1="42" x2="212" y2="42" stroke="#16a34a" stroke-width="2.5"/>
            <polygon points="212,37 202,42 212,47" fill="#16a34a"/>
            <text x="245" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">${v.speedB || '40 km/jam'}</text>

            <!-- Meeting Point -->
            <circle cx="170" cy="68" r="5" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>
            <text x="170" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">Berpapasan?</text>

            <!-- Total Distance bracket -->
            <line x1="38" y1="96" x2="302" y2="96" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="38" y1="90" x2="38" y2="102" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="302" y1="90" x2="302" y2="102" stroke="#94a3b8" stroke-width="1.5"/>
            <rect x="132" y="86" width="76" height="20" rx="6" fill="#eff6ff" stroke="#bfdbfe"/>
            <text x="170" y="100" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">${v.distance || '180 km'}</text>
          </svg>
          ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
        </div>
      `;
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Ilustrasi Perjalanan'}</div>
        <svg viewBox="0 0 340 115" class="stimulus-svg">
          <line x1="42" y1="64" x2="298" y2="64" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="48" y1="64" x2="292" y2="64" stroke="#f8fafc" stroke-width="1.5" stroke-dasharray="8,6"/>
          <circle cx="42" cy="64" r="13" fill="#2563eb"/>
          <text x="42" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">A</text>
          <circle cx="298" cy="64" r="13" fill="#dc2626"/>
          <text x="298" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">B</text>
          <line x1="72" y1="36" x2="262" y2="36" stroke="#2563eb" stroke-width="2.5"/>
          <polygon points="262,31 272,36 262,41" fill="#2563eb"/>
          <text x="170" y="26" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1d4ed8">🚗 ${v.speed || '60 km/jam'} • Waktu: ${v.duration || '1,5 jam'}</text>
          <text x="42" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${v.start || 'Berangkat'}</text>
          <text x="298" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#dc2626">${v.end || 'Tiba ?'}</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderCompareShapes(v) {
    const s = v.s || 10, p = v.p || 12, l = v.l || 8, u = v.unit || 'cm';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Perbandingan Persegi & Persegi Panjang'}</div>
        <svg viewBox="0 0 360 142" class="stimulus-svg">
          <rect x="58" y="28" width="82" height="82" fill="#dbeafe" stroke="#2563eb" stroke-width="2.2"/>
          <text x="99" y="73" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">Persegi</text>
          <text x="99" y="128" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1d4ed8">${s} ${u}</text>
          <text x="50" y="73" text-anchor="end" font-size="11.5" font-weight="800" fill="#1d4ed8">${s} ${u}</text>

          <rect x="182" y="36" width="122" height="66" fill="#dcfce7" stroke="#16a34a" stroke-width="2.2"/>
          <text x="243" y="73" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">Persegi Panjang</text>
          <text x="243" y="122" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">${p} ${u}</text>
          <text x="311" y="73" text-anchor="start" font-size="11.5" font-weight="800" fill="#15803d">${l} ${u}</text>
        </svg>
      </div>
    `;
  }

  function renderRopeCut(v) {
    if (v.mode === 'equal') {
      const parts = v.parts || 4;
      const w = 260, x0 = 40;
      const pw = w / parts;
      let segs = '';
      for (let i = 0; i < parts; i++) {
        segs += `<rect x="${x0 + i * pw}" y="48" width="${pw}" height="24" fill="${i % 2 === 0 ? '#dbeafe' : '#bfdbfe'}" stroke="#2563eb" stroke-width="1.8"/>`;
        segs += `<text x="${x0 + i * pw + pw/2}" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e3a8a">?</text>`;
      }
      return `
        <div class="stimulus-box">
          <div class="stimulus-title">${v.title || 'Ilustrasi Pita Dibagi Sama Panjang'}</div>
          <svg viewBox="0 0 340 105" class="stimulus-svg">
            <text x="170" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">Total Panjang: ${v.totalLabel || '2/3 m'}</text>
            <line x1="40" y1="36" x2="300" y2="36" stroke="#64748b" stroke-width="1.5"/>
            ${segs}
            <text x="170" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">Dipotong menjadi ${parts} bagian sama panjang</text>
          </svg>
        </div>
      `;
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Ilustrasi Tali Dipotong'}</div>
        <svg viewBox="0 0 340 105" class="stimulus-svg">
          <text x="170" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">Panjang Awal: ${v.totalLabel || '2,5 m'}</text>
          <rect x="35" y="42" width="90" height="24" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
          <text x="80" y="58" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">Dipotong ${v.cutLabel || '75 cm'}</text>
          <rect x="128" y="42" width="177" height="24" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="216" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">Sisa = ? cm</text>
          <text x="170" y="90" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">Ingat: samakan satuan ke cm terlebih dahulu!</text>
        </svg>
      </div>
    `;
  }

  function renderFractionBars(v) {
    const bars = v.bars || [];
    const rowH = 38;
    const h = 24 + bars.length * rowH;
    let svgRows = '';
    bars.forEach((b, idx) => {
      const y = 16 + idx * rowH;
      const barW = 210, x0 = 88;
      const segW = barW / b.den;
      svgRows += `<text x="76" y="${y + 18}" text-anchor="end" font-size="12" font-weight="800" fill="#0f172a">${b.label || `${b.num}/${b.den}`}</text>`;
      for (let i = 0; i < b.den; i++) {
        const filled = i < b.num;
        svgRows += `<rect x="${x0 + i * segW}" y="${y}" width="${segW}" height="26" fill="${filled ? (b.color || '#3b82f6') : '#f1f5f9'}" stroke="#334155" stroke-width="1.4"/>`;
      }
    });
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Visualisasi Batang Pecahan'}</div>
        <svg viewBox="0 0 330 ${h}" class="stimulus-svg">${svgRows}</svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderPieChart(v) {
    const deg = v.deg || 140;
    const cx = 110, cy = 88, r = 64;
    const rad = (d) => ((d - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(0));
    const y1 = cy + r * Math.sin(rad(0));
    const x2 = cx + r * Math.cos(rad(deg));
    const y2 = cy + r * Math.sin(rad(deg));
    const largeArc = deg > 180 ? 1 : 0;
    const midX = cx + 38 * Math.cos(rad(deg / 2));
    const midY = cy + 38 * Math.sin(rad(deg / 2));

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Diagram Lingkaran'}</div>
        <svg viewBox="0 0 285 175" class="stimulus-svg" style="max-width:250px;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
          <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <text x="${midX}" y="${midY + 4}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">${deg}°</text>
          <text x="195" y="78" text-anchor="start" font-size="11.5" font-weight="800" fill="#b45309">■ ${v.label || 'Padi'}</text>
          <text x="195" y="96" text-anchor="start" font-size="11" font-weight="700" fill="#475569">Total: ${v.totalLabel || '180 ton'}</text>
        </svg>
        <div class="stimulus-caption">1 lingkaran penuh = 360°.</div>
      </div>
    `;
  }

  function renderKpkSchedule(v) {
    const items = v.items || [];
    const cols = items.map((it, i) => {
      const colors = ['#2563eb', '#16a34a', '#d97706'];
      const bg = ['#eff6ff', '#f0fdf4', '#fffbeb'];
      const c = colors[i % 3];
      return `
        <div style="flex:1;background:${bg[i%3]};border:1.5px solid ${c};border-radius:12px;padding:10px 6px;text-align:center;">
          <div style="font-size:20px;">${it.icon || '💡'}</div>
          <div style="font-size:11.5px;font-weight:800;color:#0f172a;margin-top:3px;">${it.name}</div>
          <div style="font-size:12px;font-weight:900;color:${c};margin-top:2px;">Tiap ${it.interval}</div>
        </div>
      `;
    }).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Jadwal Berulang (KPK)'}</div>
        <div style="display:flex;gap:8px;justify-content:center;">${cols}</div>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }


  function renderGlass(v) {
    // Dynamic measuring glass / liquid container
    const num = v.num ?? 3;
    const den = v.den ?? 4;
    const ratio = Math.max(0, Math.min(1, num / den));
    const cap = v.capacityLabel || '320 mL';
    const liquidName = v.liquidName || 'Susu';
    const fillColors = {
      milk:  { body: '#fef9c3', top: '#fefce8', stroke: '#ca8a04' },
      water: { body: '#bae6fd', top: '#e0f2fe', stroke: '#0284c7' },
      juice: { body: '#fed7aa', top: '#ffedd5', stroke: '#ea580c' },
      oil:   { body: '#fde047', top: '#fef08a', stroke: '#a16207' }
    };
    const pal = fillColors[v.liquid || 'milk'] || fillColors.milk;

    // Glass geometry (trapezoid tapered cup)
    const topY = 30, botY = 148, H = botY - topY; // H = 118
    const topL = 128, topR = 202; // width 74
    const botL = 138, botR = 192; // width 54
    const liqY = botY - H * ratio;
    const tFrac = (liqY - topY) / H;
    const liqL = topL + (botL - topL) * tFrac;
    const liqR = topR + (botR - topR) * tFrac;
    const liqCx = (liqL + liqR) / 2;
    const liqRx = (liqR - liqL) / 2;

    // Graduation ticks on the left of the glass
    let ticks = '';
    const steps = Math.min(den, 8);
    for (let i = 0; i <= steps; i++) {
      const r = i / steps;
      const ty = botY - H * r;
      const tf = (ty - topY) / H;
      const edgeX = topL + (botL - topL) * tf;
      const isTarget = (i === num && steps === den);
      ticks += `<line x1="${edgeX - 10}" y1="${ty}" x2="${edgeX - 2}" y2="${ty}" stroke="${isTarget ? '#2563eb' : '#64748b'}" stroke-width="${isTarget ? 2 : 1.3}"/>`;
      if (i === 0 || i === steps || isTarget || (steps % 2 === 0 && i === steps / 2)) {
        const lbl = i === 0 ? '0' : (i === steps ? `${den}/${den} (Penuh)` : `${i}/${den}`);
        ticks += `<text x="${edgeX - 14}" y="${ty + 3.5}" text-anchor="end" font-size="${isTarget ? '10.5' : '9.5'}" font-weight="${isTarget ? '800' : '700'}" fill="${isTarget ? '#1d4ed8' : '#475569'}">${lbl}</text>`;
      }
    }

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || `Volume ${liquidName} dalam Gelas`}</div>
        <svg viewBox="0 0 360 170" class="stimulus-svg">
          <!-- Liquid fill -->
          <polygon points="${liqL},${liqY} ${liqR},${liqY} ${botR},${botY} ${botL},${botY}" fill="${pal.body}" stroke="none"/>
          <ellipse cx="${liqCx}" cy="${liqY}" rx="${liqRx}" ry="6" fill="${pal.top}" stroke="${pal.stroke}" stroke-width="1.4"/>
          <ellipse cx="165" cy="${botY}" rx="27" ry="6" fill="${pal.body}" stroke="#64748b" stroke-width="1.6"/>

          <!-- Glass outline -->
          <polygon points="${topL},${topY} ${topR},${topY} ${botR},${botY} ${botL},${botY}" fill="none" stroke="#475569" stroke-width="2.2"/>
          <ellipse cx="165" cy="${topY}" rx="37" ry="7" fill="#f8fafc" fill-opacity="0.35" stroke="#475569" stroke-width="2"/>
          <!-- Glass highlight -->
          <line x1="${topL + 8}" y1="${topY + 12}" x2="${botL + 6}" y2="${botY - 12}" stroke="#ffffff" stroke-width="3" stroke-opacity="0.65" stroke-linecap="round"/>

          <!-- Graduation ticks -->
          ${ticks}

          <!-- Center fill label -->
          <text x="165" y="${Math.min(botY - 14, liqY + (botY - liqY) / 2 + 4)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e293b">${num}/${den} Bagian</text>

          <!-- Capacity info card on right -->
          <rect x="224" y="64" width="122" height="46" rx="10" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1.5"/>
          <text x="285" y="83" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Kapasitas Penuh</text>
          <text x="285" y="100" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">🥛 ${cap}</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderFractionPizza(v) {
    const num = v.num ?? 3;
    const den = v.den ?? 8;
    const cx = 105, cy = 88, r = 64;
    const fillColor = v.color || '#f59e0b';
    const crustColor = v.crustColor || '#d97706';

    let slices = '';
    for (let i = 0; i < den; i++) {
      const a1 = ((i * 360) / den - 90) * Math.PI / 180;
      const a2 = (((i + 1) * 360) / den - 90) * Math.PI / 180;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const largeArc = (360 / den) > 180 ? 1 : 0;
      const isFilled = i < num;
      slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${isFilled ? fillColor : '#f1f5f9'}" stroke="#334155" stroke-width="1.8"/>`;
    }

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Visualisasi Kue / Pizza Pecahan'}</div>
        <svg viewBox="0 0 330 175" class="stimulus-svg">
          <circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="${crustColor}" stroke-width="4" stroke-opacity="0.45"/>
          ${slices}
          <rect x="194" y="54" width="124" height="68" rx="12" fill="#fffbeb" stroke="#fde68a" stroke-width="1.5"/>
          <text x="256" y="76" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${v.itemLabel || 'Bagian Diambil'}</text>
          <text x="256" y="96" text-anchor="middle" font-size="16" font-weight="900" fill="#d97706">${num}/${den} bagian</text>
          <text x="256" y="112" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">(${num} dari ${den} potong)</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderItemCards(v) {
    const items = v.items || [];
    const cols = items.map((it, i) => {
      const palettes = [
        { bg: '#eff6ff', border: '#93c5fd', val: '#1d4ed8' },
        { bg: '#f0fdf4', border: '#86efac', val: '#15803d' },
        { bg: '#fffbeb', border: '#fcd34d', val: '#b45309' },
        { bg: '#faf5ff', border: '#d8b4fe', val: '#7e22ce' }
      ];
      const pal = palettes[i % palettes.length];
      return `
        <div style="flex:1;min-width:88px;background:${pal.bg};border:1.5px solid ${pal.border};border-radius:12px;padding:9px 7px;text-align:center;">
          <div style="font-size:22px;line-height:1.1;">${it.icon || '📦'}</div>
          <div style="font-size:11.5px;font-weight:800;color:#0f172a;margin-top:4px;">${it.name}</div>
          <div style="font-size:11.5px;font-weight:900;color:${pal.val};margin-top:2px;">${it.value}</div>
          ${it.sub ? `<div style="font-size:10px;color:#64748b;margin-top:2px;font-weight:600;">${it.sub}</div>` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Rincian Objek Soal'}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">${cols}</div>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderBoxPack(v) {
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">${v.title || 'Ilustrasi Pengemasan ke Kardus'}</div>
        <svg viewBox="0 0 350 115" class="stimulus-svg">
          <!-- Total items box -->
          <rect x="14" y="24" width="112" height="68" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>
          <text x="70" y="48" text-anchor="middle" font-size="20">${v.itemIcon || '🍞'}</text>
          <text x="70" y="68" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e3a8a">${v.totalLabel || '1.425 roti'}</text>
          <text x="70" y="83" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b">Total Barang</text>

          <!-- Arrow -->
          <line x1="134" y1="58" x2="178" y2="58" stroke="#475569" stroke-width="2.5"/>
          <polygon points="178,52 190,58 178,64" fill="#475569"/>
          <text x="160" y="48" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">Dibagi</text>

          <!-- Cardboard box -->
          <rect x="198" y="24" width="138" height="68" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="267" y="48" text-anchor="middle" font-size="20">📦</text>
          <text x="267" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#92400e">Maks. ${v.capLabel || '24 / kardus'}</text>
          <text x="267" y="83" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b45309">Butuh ? kardus</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }


  // --- PUSMENDIK TKA VISUALS (v3.14) ---
  function renderDice3D(v) {
    const topN = v.top || 4, frontN = v.front || 1, rightN = v.right || 2;
    const dotPos = (n) => {
      const c = [0.5, 0.5], tl = [0.25, 0.25], tr = [0.75, 0.25], bl = [0.25, 0.75], br = [0.75, 0.75], ml = [0.25, 0.5], mr = [0.75, 0.5];
      if (n === 1) return [c];
      if (n === 2) return [tl, br];
      if (n === 3) return [tl, c, br];
      if (n === 4) return [tl, tr, bl, br];
      if (n === 5) return [tl, tr, c, bl, br];
      return [tl, tr, ml, mr, bl, br];
    };
    const mapIso = (pts, p0, vx, vy) => pts.map(([u, w]) => [
      p0[0] + u * vx[0] + w * vy[0],
      p0[1] + u * vx[1] + w * vy[1]
    ]);
    // Isometric cube vertices
    const topPts = mapIso(dotPos(topN), [150, 26], [56, 26], [-56, 26]);
    const frontPts = mapIso(dotPos(frontN), [94, 52], [56, 26], [0, 62]);
    const rightPts = mapIso(dotPos(rightN), [150, 78], [56, -26], [0, 62]);
    const drawDots = (pts, fill) => pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${fill}" />`).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🎲 ${v.title || 'Dadu Hasil Lemparan'}</div>
        <svg viewBox="0 0 300 165" class="stimulus-svg">
          <polygon points="150,26 206,52 150,78 94,52" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round" />
          <polygon points="94,52 150,78 150,140 94,114" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round" />
          <polygon points="150,78 206,52 206,114 150,140" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round" />
          ${drawDots(topPts, '#dc2626')}
          ${drawDots(frontPts, '#0f172a')}
          ${drawDots(rightPts, '#0f172a')}
        </svg>
        <div class="stimulus-caption">${v.caption || `Atas: ${topN} titik • Depan: ${frontN} titik • Kanan: ${rightN} titik`}</div>
      </div>
    `;
  }

  function renderZooSignpost(v) {
    const signs = v.signs || [];
    const rows = signs.map((s, i) => {
      const y = 18 + i * 38;
      const isRight = s.dir === 'right';
      const fill = isRight ? '#fef3c7' : '#dbeafe';
      const stroke = isRight ? '#d97706' : '#2563eb';
      const pts = isRight
        ? `145,${y} 275,${y} 292,${y+15} 275,${y+30} 145,${y+30}`
        : `155,${y} 25,${y} 8,${y+15} 25,${y+30} 155,${y+30}`;
      const tx = isRight ? 212 : 88;
      return `
        <polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <text x="${tx}" y="${y+19}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">${s.label} (${s.dist})</text>
      `;
    }).join('');
    const h = 36 + signs.length * 38;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🪧 ${v.title || 'Papan Petunjuk Jalan'}</div>
        <svg viewBox="0 0 300 ${h}" class="stimulus-svg">
          <rect x="145" y="10" width="10" height="${h-16}" rx="4" fill="#78350f" />
          ${rows}
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderCakeGrid(v) {
    const cols = v.cols || 4, rows = v.rows || 2, choco = v.choco || 2;
    const cellW = 54, cellH = 44;
    const startX = (300 - cols * cellW) / 2, startY = 20;
    let cells = '', idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isChoco = idx < choco;
        const x = startX + c * cellW, y = startY + r * cellH;
        cells += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${isChoco ? '#78350f' : '#fde047'}" stroke="#ffffff" stroke-width="2.5" rx="4" />`;
        idx++;
      }
    }
    const h = startY + rows * cellH + 38;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🍰 ${v.title || 'Potongan Loyang Kue'}</div>
        <svg viewBox="0 0 300 ${h}" class="stimulus-svg">
          <rect x="${startX-6}" y="${startY-6}" width="${cols*cellW+12}" height="${rows*cellH+12}" rx="8" fill="#cbd5e1" stroke="#64748b" stroke-width="2" />
          ${cells}
          <rect x="65" y="${h-24}" width="14" height="14" rx="3" fill="#78350f" />
          <text x="84" y="${h-13}" font-size="11.5" font-weight="700" fill="#0f172a">Cokelat (${choco})</text>
          <rect x="165" y="${h-24}" width="14" height="14" rx="3" fill="#fde047" stroke="#ca8a04" />
          <text x="184" y="${h-13}" font-size="11.5" font-weight="700" fill="#0f172a">Kuning (${cols*rows - choco})</text>
        </svg>
      </div>
    `;
  }

  function renderLLand(v) {
    // L-shaped land with 6 labeled sides
    const s = v.sides || { bottom: '20 m', left: '14 m', top1: '8 m', stepDown: '6 m', top2: '12 m', right: '8 m' };
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📐 ${v.title || 'Denah Bidang Tanah'}</div>
        <svg viewBox="0 0 300 175" class="stimulus-svg">
          <polygon points="55,28 135,28 135,82 245,82 245,146 55,146" fill="#dcfce7" stroke="#15803d" stroke-width="2.5" stroke-linejoin="round" />
          <text x="95" y="21" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.top1}</text>
          <text x="148" y="60" font-size="12" font-weight="800" fill="#0f172a">${s.stepDown}</text>
          <text x="190" y="75" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.top2}</text>
          <text x="268" y="118" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.right}</text>
          <text x="150" y="164" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.bottom}</text>
          <text x="32" y="92" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s.left}</text>
        </svg>
      </div>
    `;
  }

  function renderParkMap(v) {
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🌳 ${v.title || 'Denah Taman Kota'}</div>
        <svg viewBox="0 0 320 185" class="stimulus-svg">
          <rect x="14" y="14" width="292" height="156" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2" />
          <!-- Area Taman -->
          <rect x="24" y="24" width="165" height="90" rx="8" fill="#bbf7d0" stroke="#15803d" stroke-width="1.5" />
          <text x="106" y="73" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">🌲 AREA TAMAN 🌲</text>
          <!-- Parkir Motor: 8m x 5m = 40 m2 (kapasitas 20 motor @ 2m2) -->
          <rect x="200" y="24" width="96" height="90" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2" />
          <text x="248" y="56" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">Parkir Motor</text>
          <text x="248" y="73" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">8 m × 5 m</text>
          <text x="248" y="90" text-anchor="middle" font-size="10" font-weight="700" fill="#78350f">(Luas 40 m²)</text>
          <!-- Parkir Mobil: panjang 28 m (14 slot @ 2m), terisi 5 mobil lalu 1 keluar -> sisa 10 -->
          <rect x="24" y="124" width="272" height="36" rx="7" fill="#dbeafe" stroke="#2563eb" stroke-width="2" />
          <text x="160" y="140" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">Parkir Mobil (Panjang 28 m • Terisi 5 Mobil)</text>
          <text x="160" y="154" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">🚗 🚗 🚗 🚗 🚗  [1 mobil baru keluar]</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderBookProgress(v) {
    const books = v.books || [
      { owner: 'Danu', color: '#2563eb', bg: '#eff6ff', title: 'Buku Biru', pages: 365, frac: '3/5', pct: 60 },
      { owner: 'Antok', color: '#16a34a', bg: '#f0fdf4', title: 'Buku Hijau', pages: 340, frac: '1/2', pct: 50 },
      { owner: 'Caca', color: '#dc2626', bg: '#fef2f2', title: 'Buku Merah', pages: 380, frac: '3/4', pct: 75 }
    ];
    const rows = books.map(b => `
      <div style="background:${b.bg};border:1.5px solid ${b.color};border-radius:11px;padding:8px 10px;margin-bottom:7px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#0f172a;">
          <span>📘 ${b.owner} — ${b.title} (${b.pages} hal.)</span>
          <span style="color:${b.color};">${b.frac} bagian</span>
        </div>
        <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-top:5px;">
          <div style="width:${b.pct}%;height:100%;background:${b.color};"></div>
        </div>
      </div>
    `).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📚 ${v.title || 'Data Buku & Bagian yang Sudah Dibaca'}</div>
        ${rows}
      </div>
    `;
  }

  function renderNutritionInfo(v) {
    const baseTable = `
      <table class="stimulus-table" style="margin-bottom:${v.consumed ? '10px' : '0'};">
        <thead><tr><th>Makanan (per 100 g)</th><th>Protein</th><th>Lemak</th></tr></thead>
        <tbody>
          <tr><td><strong>Daging sapi</strong></td><td>26 g</td><td>15 g</td></tr>
          <tr><td><strong>Telur ayam</strong></td><td>13 g</td><td>11 g</td></tr>
          <tr><td><strong>Ikan</strong></td><td>22 g</td><td>12 g</td></tr>
          <tr><td><strong>Keju</strong></td><td>25 g</td><td>33 g</td></tr>
        </tbody>
      </table>
    `;
    const extra = v.consumed ? `
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:8px 10px;font-size:12px;color:#9a3412;line-height:1.5;">
        <strong>Catatan Konsumsi Hari Ini:</strong><br>
        • Protein terkonsumsi: <strong>58 gram</strong> (Target: 70–100 g)<br>
        • Lemak terkonsumsi: <strong>48 gram</strong> (Target: 62–67 g)
      </div>
    ` : '';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🥩 ${v.title || 'Kandungan Protein & Lemak Makanan'}</div>
        ${baseTable}
        ${extra}
      </div>
    `;
  }


  function renderFlowchartOp(v) {
    const addN = v.addN || 5, multCheck = v.multCheck || 6, divN = v.divN || 3, mulEnd = v.mulEnd || 2;
    return `
      <div class="stimulus-box" style="background:#f8fafc;">
        <div class="stimulus-title">🔀 ${v.title || 'Alur Operasi Bilangan (Flowchart)'}</div>
        <svg viewBox="0 0 320 225" class="stimulus-svg" style="max-width:300px;">
          <rect x="95" y="6" width="130" height="24" rx="12" fill="#b45309"/>
          <text x="160" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Mulai → Input Bilangan</text>
          <line x1="160" y1="30" x2="160" y2="44" stroke="#475569" stroke-width="1.8"/>
          <rect x="90" y="44" width="140" height="26" rx="6" fill="#0284c7"/>
          <text x="160" y="61" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Tambahkan dengan ${addN}</text>
          <line x1="160" y1="70" x2="160" y2="82" stroke="#475569" stroke-width="1.8"/>
          <polygon points="160,82 232,107 160,132 88,107" fill="#1e3a8a"/>
          <text x="160" y="104" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">Kelipatan ${multCheck}?</text>
          <text x="160" y="116" text-anchor="middle" font-size="9" fill="#bfdbfe">(Ya / Tidak)</text>
          <!-- Left branch: Ya -->
          <line x1="88" y1="107" x2="56" y2="107" stroke="#16a34a" stroke-width="1.8"/>
          <line x1="56" y1="107" x2="56" y2="136" stroke="#16a34a" stroke-width="1.8"/>
          <text x="72" y="102" text-anchor="middle" font-size="9.5" font-weight="800" fill="#15803d">Ya</text>
          <rect x="12" y="136" width="96" height="26" rx="6" fill="#0f766e"/>
          <text x="60" y="153" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Dibagi ${divN}</text>
          <!-- Right branch: Tidak -->
          <line x1="232" y1="107" x2="264" y2="107" stroke="#dc2626" stroke-width="1.8"/>
          <line x1="264" y1="107" x2="264" y2="136" stroke="#dc2626" stroke-width="1.8"/>
          <text x="248" y="102" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">Tidak</text>
          <rect x="212" y="136" width="96" height="26" rx="6" fill="#0f766e"/>
          <text x="260" y="153" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Kurangi ${addN}</text>
          <!-- Merge -->
          <line x1="60" y1="162" x2="60" y2="180" stroke="#475569" stroke-width="1.8"/>
          <line x1="260" y1="162" x2="260" y2="180" stroke="#475569" stroke-width="1.8"/>
          <line x1="60" y1="180" x2="260" y2="180" stroke="#475569" stroke-width="1.8"/>
          <rect x="92" y="170" width="136" height="24" rx="6" fill="#2563eb"/>
          <text x="160" y="186" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">Kalikan dengan ${mulEnd}</text>
          <line x1="160" y1="194" x2="160" y2="204" stroke="#475569" stroke-width="1.8"/>
          <rect x="115" y="204" width="90" height="19" rx="9" fill="#b45309"/>
          <text x="160" y="217" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">Hasil Akhir</text>
        </svg>
      </div>
    `;
  }


  // === NEW DETIK-DETIK TKA v5.0 SVGs ===
  function renderKite(v) {
    const d1a = v.d1a || 6, d1b = v.d1b || 15, d2h = v.d2h || 8;
    const s1 = v.s1 || 10, s2 = v.s2 || 17;
    const showSides = v.showSides !== false;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🪁 ${v.title || 'Bangun Datar Layang-Layang'}</div>
        <svg viewBox="0 0 320 175" class="stimulus-svg" style="max-width:280px;">
          <polygon points="45,88 105,22 275,88 105,154" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="45" y1="88" x2="275" y2="88" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="105" y1="22" x2="105" y2="154" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
          <rect x="105" y="78" width="10" height="10" fill="none" stroke="#64748b" stroke-width="1.2"/>
          <text x="75" y="83" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">${d1a} cm</text>
          <text x="180" y="83" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">${d1b} cm</text>
          <text x="114" y="124" text-anchor="start" font-size="11" font-weight="800" fill="#dc2626">${d2h} cm</text>
          ${showSides ? `<text x="58" y="132" text-anchor="end" font-size="11.5" font-weight="800" fill="#1e3a8a">${s1} cm</text>
                         <text x="195" y="138" text-anchor="start" font-size="11.5" font-weight="800" fill="#1e3a8a">${s2} cm</text>` : ''}
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderRhombus(v) {
    const hd1 = v.hd1 || 16, hd2 = v.hd2 || 12, s = v.s || 20;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">💠 ${v.title || 'Belah Ketupat'}</div>
        <svg viewBox="0 0 300 175" class="stimulus-svg" style="max-width:265px;">
          <polygon points="150,20 260,88 150,156 40,88" fill="#f0fdf4" stroke="#15803d" stroke-width="2.4"/>
          <line x1="40" y1="88" x2="260" y2="88" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
          <line x1="150" y1="20" x2="150" y2="156" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,4"/>
          <text x="95" y="82" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0369a1">${hd1} cm</text>
          <text x="158" y="58" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${hd2} cm</text>
          <text x="216" y="134" text-anchor="start" font-size="11.5" font-weight="800" fill="#15803d">${s} cm</text>
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderParallelogram(v) {
    const a = v.a || 18, m = v.m || 12, t = v.t || 9;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">▱ ${v.title || 'Bangun Datar Jajargenjang'}</div>
        <svg viewBox="0 0 310 150" class="stimulus-svg" style="max-width:270px;">
          <polygon points="45,30 225,30 265,118 85,118" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/>
          <line x1="85" y1="30" x2="85" y2="118" stroke="#dc2626" stroke-width="1.7" stroke-dasharray="4,4"/>
          <rect x="85" y="106" width="11" height="12" fill="none" stroke="#dc2626" stroke-width="1.4"/>
          <text x="175" y="136" text-anchor="middle" font-size="12" font-weight="800" fill="#92400e">${a} cm</text>
          <text x="52" y="84" text-anchor="end" font-size="12" font-weight="800" fill="#1e3a8a">${m} cm</text>
          <text x="94" y="78" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${t} cm</text>
        </svg>
      </div>
    `;
  }

  function renderBorderSquare(v) {
    const s = v.s || 20, w = v.w || 1.5;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🏃 ${v.title || `Taman Persegi ${s} m Dikelilingi Jalur Joging ${String(w).replace('.', ',')} m`}</div>
        <svg viewBox="0 0 260 180" class="stimulus-svg" style="max-width:230px;">
          <rect x="45" y="15" width="170" height="150" fill="#fed7aa" stroke="#ea580c" stroke-width="2.2"/>
          <rect x="75" y="42" width="110" height="96" fill="#bbf7d0" stroke="#15803d" stroke-width="2.2"/>
          <text x="130" y="86" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">Area Bermain</text>
          <text x="130" y="103" text-anchor="middle" font-size="11.5" font-weight="900" fill="#166534">${s} m × ${s} m</text>
          <text x="130" y="33" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9a3412">Jalur ${String(w).replace('.', ',')} m</text>
          <text x="130" y="156" text-anchor="middle" font-size="10.5" font-weight="800" fill="#9a3412">${String(w).replace('.', ',')} m</text>
          <text x="60" y="94" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9a3412">${String(w).replace('.', ',')}</text>
          <text x="200" y="94" text-anchor="middle" font-size="9.5" font-weight="800" fill="#9a3412">${String(w).replace('.', ',')}</text>
        </svg>
      </div>
    `;
  }

  function renderThickTank(v) {
    const s = v.s || 8, thick = v.thick || 1, u = v.unit || 'dm';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🚰 ${v.title || `Bak Air Kubus (Luar ${s} ${u}, Tebal Dinding ${thick} ${u})`}</div>
        <svg viewBox="0 0 280 185" class="stimulus-svg" style="max-width:240px;">
          <!-- Outer cube -->
          <polygon points="75,55 125,25 215,25 165,55" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
          <polygon points="165,55 215,25 215,125 165,155" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
          <rect x="75" y="55" width="90" height="100" fill="#e2e8f0" stroke="#334155" stroke-width="2"/>
          <!-- Inner cavity on top -->
          <polygon points="94,50 128,31 196,31 162,50" fill="#38bdf8" stroke="#0284c7" stroke-width="1.8"/>
          <text x="120" y="172" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${s} ${u}</text>
          <text x="200" y="152" text-anchor="start" font-size="12" font-weight="800" fill="#0f172a">${s} ${u}</text>
          <text x="223" y="80" text-anchor="start" font-size="12" font-weight="800" fill="#0f172a">${s} ${u}</text>
          <text x="145" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">Tebal dinding = ${thick} ${u}</text>
        </svg>
        <div class="stimulus-caption">Ketebalan ${thick} ${u} di semua sisi samping (tanpa tutup, dasar rata).</div>
      </div>
    `;
  }

  function renderCompositeCuboid(v) {
    const p1 = v.p1 || 12, l1 = v.l1 || 8, t1 = v.t1 || 8;
    const s2 = v.s2 || 4;
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🧱 ${v.title || 'Gabungan Balok dan Kubus'}</div>
        <svg viewBox="0 0 320 170" class="stimulus-svg" style="max-width:290px;">
          <!-- Left large cuboid -->
          <polygon points="40,56 76,32 196,32 160,56" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <polygon points="160,56 196,32 196,118 160,142" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
          <rect x="40" y="56" width="120" height="86" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/>
          <!-- Right small cube -->
          <polygon points="160,96 184,80 236,80 212,96" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <polygon points="212,96 236,80 236,126 212,142" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
          <rect x="160" y="96" width="52" height="46" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.2"/>
          <text x="100" y="159" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">${p1} cm</text>
          <text x="32" y="102" text-anchor="end" font-size="11.5" font-weight="800" fill="#1e3a8a">${t1} cm</text>
          <text x="52" y="42" text-anchor="end" font-size="11" font-weight="800" fill="#1e3a8a">${l1} cm</text>
          <text x="186" y="159" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">${s2} cm</text>
          <text x="242" y="110" text-anchor="start" font-size="11" font-weight="800" fill="#15803d">${s2} cm</text>
        </svg>
      </div>
    `;
  }

  function renderDualPictogram(v) {
    const symA = v.symA || '🧍', valA = v.valA || 5;
    const symB = v.symB || '🏃', valB = v.valB || 2;
    const rows = (v.rows || []).map(r => {
      let icons = '';
      for (let i = 0; i < (r.a || 0); i++) icons += `<span class="picto-icon">${symA}</span>`;
      for (let i = 0; i < (r.b || 0); i++) icons += `<span class="picto-icon">${symB}</span>`;
      return `<tr><td class="picto-lbl">${r.label}</td><td class="picto-icons">${icons}</td></tr>`;
    }).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📊 ${v.title || 'Diagram Gambar (Piktogram 2 Simbol)'}</div>
        <table class="stimulus-table"><tbody>${rows}</tbody></table>
        <div class="stimulus-caption"><strong>Keterangan:</strong> ${symA} = ${valA} ${v.unitName || 'unit'} &nbsp;•&nbsp; ${symB} = ${valB} ${v.unitName || 'unit'}</div>
      </div>
    `;
  }

  function renderPizzaAngle(v) {
    const parts = v.parts || 12, take = v.take || 2;
    const cx = 105, cy = 86, r = 64;
    let slices = '';
    for (let i = 0; i < parts; i++) {
      const a1 = ((i * 360) / parts - 90) * Math.PI / 180;
      const a2 = (((i + 1) * 360) / parts - 90) * Math.PI / 180;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const isTaken = i < take;
      slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${isTaken ? '#f59e0b' : '#fef3c7'}" stroke="#78350f" stroke-width="1.5"/>`;
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🍕 ${v.title || `Piza Dibagi ${parts} Potong Sama Besar`}</div>
        <svg viewBox="0 0 320 170" class="stimulus-svg">
          <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="#b45309" stroke-width="3.5"/>
          ${slices}
          <rect x="190" y="54" width="120" height="62" rx="11" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
          <text x="250" y="77" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">Bagian Diambil</text>
          <text x="250" y="99" text-anchor="middle" font-size="14" font-weight="900" fill="#d97706">${take} dari ${parts} potong</text>
        </svg>
      </div>
    `;
  }

  function renderCubeStackIso(v) {
    // Draws a clean 3D isometric stack of unit cubes given list of [x, y, z] coordinates
    const cubes = v.cubes || [[0,0,0],[1,0,0],[2,0,0],[0,1,0],[0,0,1]];
    // Sort back-to-front for painter's algorithm
    const sorted = [...cubes].sort((a, b) => (a[0] + a[1] - b[0] - b[1]) || (a[2] - b[2]));
    const S = 22;
    const dx = S * 0.866, dy = S * 0.5;
    const ox = 140, oy = 115;
    let polys = '';
    sorted.forEach(([x, y, z]) => {
      const cx = ox + (x - y) * dx;
      const cy = oy + (x + y) * dy - z * S;
      const top = `${cx},${cy - S} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`;
      const left = `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + S} ${cx - dx},${cy + dy}`;
      const right = `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + S}`;
      polys += `
        <polygon points="${top}" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.5"/>
        <polygon points="${left}" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.5"/>
        <polygon points="${right}" fill="#94a3b8" stroke="#1e293b" stroke-width="1.5"/>
      `;
    });
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🧊 ${v.title || 'Susunan Kubus Satuan'}</div>
        <svg viewBox="0 0 280 165" class="stimulus-svg" style="max-width:240px;">${polys}</svg>
        <div class="stimulus-caption">Setiap kubus di atas selalu ditopang kubus di bawahnya.</div>
      </div>
    `;
  }

  // ============================================================================
  // BERSUSUN RENDERER ENGINE (PENJUMLAHAN, PENGURANGAN, PERKALIAN & POROGAPIT)
  // ============================================================================
  const BersusunRenderer = (function() {
    const padL = (s, w) => String(s).padStart(w, ' ');
    const PLACE_NAMES = ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan', 'Puluh ribuan', 'Ratus ribuan', 'Jutaan'];

    function renderAddSub(a, b, op, title) {
      a = Math.round(Number(a));
      b = Math.round(Number(b));
      if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) return '';
      if (op === '-' && a < b) return '';
      const res = op === '+' ? (a + b) : (a - b);
      const sA = String(a), sB = String(b), sR = String(res);
      const w = Math.max(sA.length, sB.length, sR.length) + 1;
      const line = '─'.repeat(w);
      const sym = op === '+' ? '+' : '−';
      const pre = `${padL(sA, w)}\n${padL(sB, w)}\n${line} ${sym}\n${padL(sR, w)}`;

      // Place-value step breakdown (like Detik-Detik p.156)
      const notes = [];
      let carry = 0, borrow = 0;
      const maxLen = Math.max(sA.length, sB.length);
      for (let i = 0; i < maxLen; i++) {
        const da = i < sA.length ? Number(sA[sA.length - 1 - i]) : 0;
        const db = i < sB.length ? Number(sB[sB.length - 1 - i]) : 0;
        const pName = PLACE_NAMES[i] || `Digit ke-${i + 1}`;
        if (op === '+') {
          const sum = da + db + carry;
          const dOut = sum % 10;
          const nextC = Math.floor(sum / 10);
          const carryTxt = carry ? ` + ${carry} (simpanan)` : '';
          const nextTxt = nextC ? ` → tulis ${dOut}, simpan ${nextC}` : '';
          notes.push(`<div><strong>${pName}:</strong> ${da} + ${db}${carryTxt} = ${sum}${nextTxt}</div>`);
          carry = nextC;
        } else {
          let curA = da - borrow;
          let nextB = 0;
          let borrowNote = borrow ? ` (setelah dipinjam 1)` : '';
          if (curA < db) {
            curA += 10;
            nextB = 1;
            notes.push(`<div><strong>${pName}:</strong> ${curA} − ${db} = ${curA - db} <em>(pinjam 1 dari depan)</em></div>`);
          } else {
            notes.push(`<div><strong>${pName}:</strong> ${curA} − ${db} = ${curA - db}${borrowNote}</div>`);
          }
          borrow = nextB;
        }
      }
      if (op === '+' && carry > 0) {
        notes.push(`<div><strong>${PLACE_NAMES[maxLen] || 'Depan'}:</strong> turun simpanan ${carry}</div>`);
      }

      return `
        <div class="bersusun-card">
          <div class="bersusun-title">📝 ${title || (op === '+' ? 'Penjumlahan Bersusun Pendek' : 'Pengurangan Bersusun Pendek')}</div>
          <div class="bersusun-flex">
            <pre class="bersusun-pre">${pre}</pre>
            <div class="bersusun-notes">${notes.join('')}</div>
          </div>
          <div class="bersusun-jadi">Jadi, ${a.toLocaleString('id-ID')} ${sym} ${b.toLocaleString('id-ID')} = ${res.toLocaleString('id-ID')}</div>
        </div>
      `;
    }

    function renderMul(a, b, title) {
      a = Math.round(Number(a));
      b = Math.round(Number(b));
      if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) return '';
      const res = a * b;
      const sA = String(a), sB = String(b), sR = String(res);
      const w = Math.max(sA.length, sB.length, sR.length) + 1;
      const line = '─'.repeat(w);
      let rows = [];
      rows.push(padL(sA, w));
      rows.push(padL(sB, w));
      rows.push(`${line} ×`);

      const partials = [];
      if (sB.length === 1 && sA.length > 1) {
        // Like 24 × 5 on page 156: split multiplicand by place value
        for (let i = 0; i < sA.length; i++) {
          const digit = Number(sA[sA.length - 1 - i]);
          const placeVal = digit * (10 ** i);
          if (placeVal === 0) continue;
          const prod = placeVal * b;
          partials.push({ val: prod, note: `${placeVal} × ${b}` });
        }
      } else if (sB.length > 1) {
        // Like 12 × 25 on page 156: split multiplier by place value
        for (let i = 0; i < sB.length; i++) {
          const digit = Number(sB[sB.length - 1 - i]);
          const placeVal = digit * (10 ** i);
          if (placeVal === 0) continue;
          const prod = a * placeVal;
          partials.push({ val: prod, note: `${a} × ${placeVal}` });
        }
      }

      if (partials.length > 1) {
        partials.forEach(p => {
          rows.push(`${padL(p.val, w)}  ← ${p.note}`);
        });
        rows.push(`${line} +`);
        rows.push(padL(sR, w));
      } else {
        rows.push(`${padL(sR, w)}  ← ${a} × ${b}`);
      }

      return `
        <div class="bersusun-card">
          <div class="bersusun-title">✖️ ${title || 'Perkalian Bersusun'}</div>
          <pre class="bersusun-pre">${rows.join('\n')}</pre>
          <div class="bersusun-jadi">Jadi, ${a.toLocaleString('id-ID')} × ${b.toLocaleString('id-ID')} = ${res.toLocaleString('id-ID')}</div>
        </div>
      `;
    }

    function renderPorogapit(dividend, divisor, title) {
      dividend = Math.round(Number(dividend));
      divisor = Math.round(Number(divisor));
      if (!Number.isFinite(dividend) || !Number.isFinite(divisor) || divisor <= 0 || dividend < divisor) return '';
      const sD = String(dividend);
      const sDiv = String(divisor);
      const pref = `${sDiv})`;
      const prefLen = pref.length;

      let quotientStr = '';
      let cur = 0;
      let started = false;
      const steps = [];

      for (let i = 0; i < sD.length; i++) {
        cur = cur * 10 + Number(sD[i]);
        if (!started && cur < divisor && i < sD.length - 1) continue;
        started = true;
        const qDigit = Math.floor(cur / divisor);
        const prod = qDigit * divisor;
        const rem = cur - prod;
        quotientStr += String(qDigit);
        const nextDigit = (i + 1 < sD.length) ? sD[i + 1] : null;
        steps.push({
          endIdx: i,
          cur, qDigit, prod, rem,
          nextDigit,
          nextCur: nextDigit !== null ? (rem * 10 + Number(nextDigit)) : rem
        });
        cur = rem;
      }

      const lines = [];
      const padPref = ' '.repeat(prefLen);
      lines.push(`${padPref}${padL(quotientStr, sD.length)}  ← Hasil bagi`);
      lines.push(`${padPref}${'_'.repeat(sD.length)}`);
      lines.push(`${pref}${sD}`);

      const notes = [];
      steps.forEach((st, idx) => {
        const rightCol = st.endIdx + 1;
        const sProd = String(st.prod);
        const prodPad = padPref + padL(sProd, rightCol);
        lines.push(`${prodPad}  −`);
        const dashLen = Math.max(sProd.length, String(st.cur).length);
        lines.push(`${padPref}${' '.repeat(Math.max(0, rightCol - dashLen))}${'─'.repeat(dashLen)}`);

        if (st.nextDigit !== null) {
          const nextRightCol = st.endIdx + 2;
          lines.push(`${padPref}${padL(String(st.nextCur), nextRightCol)}`);
          notes.push(`<div><strong>Langkah ${idx + 1}:</strong> ${st.cur} : ${divisor} = <strong>${st.qDigit}</strong> (sisa ${st.rem}). ${st.qDigit} × ${divisor} = ${st.prod}. ${st.cur} − ${st.prod} = ${st.rem}, turunkan ${st.nextDigit} → ${st.nextCur}.</div>`);
        } else {
          lines.push(`${padPref}${padL(String(st.rem), rightCol)}`);
          notes.push(`<div><strong>Langkah ${idx + 1}:</strong> ${st.cur} : ${divisor} = <strong>${st.qDigit}</strong>${st.rem ? ` (sisa ${st.rem})` : ' (habis dibagi / selesai)'}.</div>`);
        }
      });

      const finalRemTxt = cur > 0 ? ` sisa ${cur}` : '';
      return `
        <div class="bersusun-card">
          <div class="bersusun-title">➗ ${title || 'Pembagian Bersusun (Porogapit)'}</div>
          <div class="bersusun-flex">
            <pre class="bersusun-pre">${lines.join('\n')}</pre>
            <div class="bersusun-notes">${notes.join('')}</div>
          </div>
          <div class="bersusun-jadi">Jadi, ${dividend.toLocaleString('id-ID')} : ${divisor.toLocaleString('id-ID')} = ${Number(quotientStr).toLocaleString('id-ID')}${finalRemTxt}</div>
        </div>
      `;
    }

    function renderEqChain(title, lhs, rhsSteps, formatMathFn) {
      const fmt = formatMathFn || (x => x);
      const rows = (rhsSteps || []).map((rhs, i) => {
        const isLast = i === rhsSteps.length - 1;
        return `<div class="eq-line"><span class="eq-lhs">${i === 0 ? fmt(lhs) : '&nbsp;'.repeat(Math.min(10, Math.max(4, Math.round(lhs.length * 0.45))))}</span><span class="${isLast ? 'eq-final' : 'eq-rhs'}">= ${fmt(rhs)}</span></div>`;
      }).join('');
      return `
        <div class="bersusun-card">
          <div class="bersusun-title">🧮 ${title || 'Langkah Hitung Bersusun'}</div>
          <div class="eq-chain">${rows}</div>
        </div>
      `;
    }

    function parseIdInt(str) {
      const clean = String(str || '').replace(/\./g, '');
      if (!/^\d+$/.test(clean)) return null;
      const v = Number(clean);
      return Number.isSafeInteger(v) ? v : null;
    }

    function autoDetectCalcs(text) {
      const blocks = [];
      const seen = new Set();
      const s = String(text || '');

      const isInvalidBoundary = (matchIdx, matchLen) => {
        const prev = matchIdx > 0 ? s[matchIdx - 1] : '';
        const next = matchIdx + matchLen < s.length ? s[matchIdx + matchLen] : '';
        // Hindari potongan desimal (0,75), bilangan negatif (-12), atau pecahan (3/4)
        if (prev === ',' || prev === '-' || prev === '−' || prev === '/' || prev === '.') return true;
        if (next === ',' || next === '/' || next === '.') return true;
        return false;
      };

      // 1. Division (porogapit) for multi-digit dividend
      // Jika memakai titik dua (:), wajib ada spasi sebelum ':' agar teks seperti "ke 12: 3/4" tidak dianggap pembagian
      const divRe = /\b(\d{1,3}(?:\.\d{3})+|\d{2,6})(?:\s*÷\s*|\s+:\s*)(\d{1,3})\b/g;
      let m;
      while ((m = divRe.exec(s)) !== null && blocks.length < 2) {
        if (isInvalidBoundary(m.index, m[0].length)) continue;
        const a = parseIdInt(m[1]), b = parseIdInt(m[2]);
        if (a && b && b >= 2 && a >= b * 2 && a <= 999999) {
          const key = `div:${a}:${b}`;
          if (!seen.has(key)) { seen.add(key); blocks.push({ kind: 'div', a, b }); }
        }
      }

      // 2. Multiplication for meaningful multi-digit numbers
      const mulRe = /\b(\d{1,3}(?:\.\d{3})+|\d{2,5})\s*[×x]\s*(\d{1,3}(?:\.\d{3})+|\d{1,4})\b/g;
      while ((m = mulRe.exec(s)) !== null && blocks.length < 2) {
        if (isInvalidBoundary(m.index, m[0].length)) continue;
        const a = parseIdInt(m[1]), b = parseIdInt(m[2]);
        if (a && b && a >= 10 && b >= 2 && a * b <= 9999999 && !(b === 10 || b === 100 || b === 1000)) {
          const key = `mul:${a}:${b}`;
          if (!seen.has(key)) { seen.add(key); blocks.push({ kind: 'mul', a, b }); }
        }
      }

      // 3. Addition / Subtraction for >= 3-digit numbers
      const addSubRe = /\b(\d{1,3}(?:\.\d{3})+|\d{3,6})\s*([+\-−])\s*(\d{1,3}(?:\.\d{3})+|\d{2,6})\b/g;
      while ((m = addSubRe.exec(s)) !== null && blocks.length < 2) {
        if (isInvalidBoundary(m.index, m[0].length)) continue;
        const a = parseIdInt(m[1]), b = parseIdInt(m[3]);
        const op = m[2] === '+' ? '+' : '-';
        if (a && b && a <= 9999999 && b <= 9999999 && (op === '+' || a >= b)) {
          const key = `${op}:${a}:${b}`;
          if (!seen.has(key)) { seen.add(key); blocks.push({ kind: op === '+' ? 'add' : 'sub', a, b }); }
        }
      }

      return blocks;
    }

    function renderCalcBlock(blk, formatMathFn) {
      if (!blk) return '';
      if (blk.kind === 'add') return renderAddSub(blk.a, blk.b, '+', blk.title);
      if (blk.kind === 'sub') return renderAddSub(blk.a, blk.b, '-', blk.title);
      if (blk.kind === 'mul') return renderMul(blk.a, blk.b, blk.title);
      if (blk.kind === 'div') return renderPorogapit(blk.a, blk.b, blk.title);
      if (blk.kind === 'eq') return renderEqChain(blk.title, blk.lhs, blk.steps, formatMathFn);
      return '';
    }

    function splitIntoSteps(explanation) {
      const raw = String(explanation || '').trim();
      if (!raw) return [];
      // Split by newlines or sentence-ending period followed by space & uppercase/number
      const byNewline = raw.split(/\n+/).map(x => x.trim()).filter(Boolean);
      if (byNewline.length > 1) return byNewline;
      const parts = raw.split(/\.\s+(?=[A-Z0-9(√])/).map(x => x.trim()).filter(Boolean);
      return parts.map((p, i) => (i < parts.length - 1 && !/[.?!]$/.test(p)) ? p + '.' : p);
    }

    function formatExplanation(q, formatMathFn) {
      const fmt = formatMathFn || (x => x);
      const steps = Array.isArray(q.explanationSteps) && q.explanationSteps.length
        ? q.explanationSteps
        : splitIntoSteps(q.explanation);

      const stepsHtml = steps.length
        ? `<div class="exp-steps-wrap">${steps.map((st, i) => `
            <div class="exp-step-item">
              <span class="exp-step-num">${i + 1}</span>
              <div class="exp-step-body">${fmt(st)}</div>
            </div>
          `).join('')}</div>`
        : '';

      const blocks = (Array.isArray(q.calcBlocks) && q.calcBlocks.length)
        ? q.calcBlocks
        : autoDetectCalcs(q.explanation);

      const calcHtml = blocks.length
        ? `<div class="bersusun-stack">${blocks.map(b => renderCalcBlock(b, fmt)).join('')}</div>`
        : '';

      return stepsHtml + calcHtml;
    }

    return {
      renderAddSub,
      renderMul,
      renderPorogapit,
      renderEqChain,
      formatExplanation
    };
  })();
  window.BersusunRenderer = BersusunRenderer;


  // === ENGINE v5.1 VISUALS (SUBBAB A–F BILANGAN RASIONAL) ===
  function renderNumberLine01(v) {
    const divs = v.divs || 20;
    const pts = v.points || [];
    const x0 = 24, x1 = 316, y = 46;
    const span = x1 - x0;
    let ticks = '';
    for (let i = 0; i <= divs; i++) {
      const x = x0 + (span * i) / divs;
      const major = (i === 0 || i === divs || i === divs / 2);
      ticks += `<line x1="${x.toFixed(1)}" y1="${y - (major ? 10 : 5)}" x2="${x.toFixed(1)}" y2="${y + (major ? 10 : 5)}" stroke="${major ? '#0f172a' : '#64748b'}" stroke-width="${major ? 2 : 1.3}"/>`;
    }
    let dots = '';
    pts.forEach(p => {
      const px = x0 + span * p.pos;
      dots += `
        <circle cx="${px.toFixed(1)}" cy="${y}" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>
        <text x="${px.toFixed(1)}" y="${y - 16}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#dc2626">${p.name}</text>
        <text x="${px.toFixed(1)}" y="${y + 26}" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">${p.label}</text>
      `;
    });
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📏 ${v.title || 'Garis Bilangan 0 sampai 1'}</div>
        <svg viewBox="0 0 340 92" class="stimulus-svg">
          <line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#1e293b" stroke-width="2.2"/>
          ${ticks}
          <text x="${x0}" y="${y + 24}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">0</text>
          <text x="${x1}" y="${y + 24}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">1</text>
          ${dots}
        </svg>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderGardenGrid(v) {
    const cols = v.cols || 5, rows = v.rows || 4;
    const cells = v.cells || []; // array of color strings of length cols*rows
    const legend = v.legend || [];
    const cw = Math.min(44, Math.floor(260 / cols));
    const ch = Math.min(36, Math.floor(144 / rows));
    const gw = cols * cw, gh = rows * ch;
    const ox = Math.floor((300 - gw) / 2), oy = 12;
    let rects = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fill = cells[r * cols + c] || '#ffffff';
        rects += `<rect x="${ox + c * cw}" y="${oy + r * ch}" width="${cw}" height="${ch}" fill="${fill}" stroke="#1e293b" stroke-width="1.5"/>`;
      }
    }
    const legHtml = legend.map(it =>
      `<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#334155;"><span style="width:12px;height:12px;border-radius:3px;background:${it.color};border:1px solid #334155;display:inline-block;"></span>${it.label}</span>`
    ).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🟦 ${v.title || 'Denah Petak'}</div>
        <svg viewBox="0 0 300 ${gh + 24}" class="stimulus-svg" style="max-width:290px;">${rects}</svg>
        ${legHtml ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:6px;">${legHtml}</div>` : ''}
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderChocoGrid(v) {
    const cols = v.cols || 5, rows = v.rows || 4, eaten = v.eaten || 9;
    const cw = 42, ch = 32;
    const gw = cols * cw, gh = rows * ch;
    const ox = Math.floor((300 - gw) / 2), oy = 12;
    let rects = '', idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEaten = idx < eaten;
        const x = ox + c * cw, y = oy + r * ch;
        if (isEaten) {
          rects += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#ffffff" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>`;
        } else {
          rects += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#78350f" stroke="#451a03" stroke-width="1.5"/>`;
          rects += `<rect x="${x + 5}" y="${y + 5}" width="${cw - 10}" height="${ch - 10}" fill="#92400e" rx="2"/>`;
        }
        idx++;
      }
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🍫 ${v.title || `Cokelat Batang (${cols * rows} Kotak Sama Besar)`}</div>
        <svg viewBox="0 0 300 ${gh + 22}" class="stimulus-svg" style="max-width:270px;">${rects}</svg>
        <div style="display:flex;justify-content:center;gap:14px;margin-top:6px;font-size:11px;font-weight:700;color:#334155;">
          <span>⬜ Garis putus-putus = sudah dimakan</span>
          <span>🟫 Cokelat = belum dimakan</span>
        </div>
      </div>
    `;
  }

  function renderTankScale(v) {
    const level = v.level ?? 6; // out of 10
    const cap = v.cap || 1200;
    const x0 = 52, y0 = 20, w = 92, h = 120;
    const fillH = (h * level) / 10;
    let ticks = '';
    for (let i = 0; i <= 10; i++) {
      const ty = y0 + h - (h * i) / 10;
      const major = (i === 0 || i === 5 || i === 10);
      ticks += `<line x1="${x0 + w}" y1="${ty}" x2="${x0 + w + (major ? 12 : 6)}" y2="${ty}" stroke="#334155" stroke-width="${major ? 1.8 : 1.2}"/>`;
      if (major) {
        const lbl = i === 0 ? '0' : (i === 5 ? '0,5' : '1');
        ticks += `<text x="${x0 + w + 16}" y="${ty + 4}" font-size="10.5" font-weight="800" fill="#0f172a">${lbl}</text>`;
      }
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">💧 ${v.title || 'Tandon Air Berskala (10 Bagian Sama Tinggi)'}</div>
        <svg viewBox="0 0 330 156" class="stimulus-svg">
          <rect x="${x0}" y="${y0 + h - fillH}" width="${w}" height="${fillH}" rx="4" fill="#38bdf8"/>
          <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="10" fill="none" stroke="#334155" stroke-width="2.4"/>
          ${ticks}
          <rect x="192" y="50" width="122" height="58" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
          <text x="253" y="73" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400e">Kapasitas Penuh:</text>
          <text x="253" y="94" text-anchor="middle" font-size="13.5" font-weight="900" fill="#78350f">${cap.toLocaleString('id-ID')} liter</text>
        </svg>
      </div>
    `;
  }

  function renderRulerFrac(v) {
    // mode: 'meter1' (0..1m divided into 20 parts) or 'mixed' (0..3m divided into 4 parts per meter)
    if (v.mode === 'mixed') {
      const maxM = v.maxM || 3, perM = v.perM || 4, marks = v.marks || 11;
      const totalTicks = maxM * perM;
      const x0 = 24, span = 292, y = 66;
      const barW = (span * marks) / totalTicks;
      let ticks = '';
      for (let i = 0; i <= totalTicks; i++) {
        const x = x0 + (span * i) / totalTicks;
        const isWhole = (i % perM === 0);
        ticks += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${x.toFixed(1)}" y2="${y + (isWhole ? 16 : 9)}" stroke="#0f172a" stroke-width="${isWhole ? 2 : 1.2}"/>`;
        if (isWhole) {
          ticks += `<text x="${x.toFixed(1)}" y="${y + 30}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${i / perM} m</text>`;
        }
      }
      return `
        <div class="stimulus-box">
          <div class="stimulus-title">📐 ${v.title || `Pita Ukur (Setiap 1 m Dibagi ${perM} Bagian Sama Panjang)`}</div>
          <svg viewBox="0 0 340 108" class="stimulus-svg">
            <rect x="${x0}" y="28" width="${barW.toFixed(1)}" height="24" rx="4" fill="#c084fc" stroke="#7e22ce" stroke-width="1.8"/>
            <text x="${(x0 + barW / 2).toFixed(1)}" y="44" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">${v.objLabel || 'kain batik'}</text>
            <line x1="${(x0 + barW).toFixed(1)}" y1="24" x2="${(x0 + barW).toFixed(1)}" y2="${y + 18}" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4,3"/>
            <rect x="${x0}" y="${y}" width="${span}" height="18" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6"/>
            ${ticks}
          </svg>
        </div>
      `;
    }
    const total = v.total || 20, filled = v.filled || 7;
    const x0 = 24, span = 292, y = 64;
    const barW = (span * filled) / total;
    let ticks = '';
    for (let i = 0; i <= total; i++) {
      const x = x0 + (span * i) / total;
      const major = (i % 5 === 0);
      ticks += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${x.toFixed(1)}" y2="${y + (major ? 16 : 9)}" stroke="#0f172a" stroke-width="${major ? 1.9 : 1.1}"/>`;
      if (major) {
        ticks += `<text x="${x.toFixed(1)}" y="${y + 30}" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${i * (100 / total)} cm</text>`;
      }
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📏 ${v.title || `Pita Ukur 1 Meter = 100 cm (${total} Bagian Sama Panjang)`}</div>
        <svg viewBox="0 0 340 106" class="stimulus-svg">
          <rect x="${x0}" y="28" width="${barW.toFixed(1)}" height="24" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="1.8"/>
          <text x="${(x0 + Math.max(barW / 2, 32)).toFixed(1)}" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">${v.objLabel || 'potongan kain'}</text>
          <rect x="${x0}" y="${y}" width="${span}" height="18" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.6"/>
          ${ticks}
        </svg>
      </div>
    `;
  }

  function renderSimplifyChain(v) {
    const steps = v.steps || []; // [{n, d, divNext}]
    const boxes = steps.map((st, idx) => {
      const arrow = st.divNext
        ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 2px;">
             <span style="font-size:11px;font-weight:900;color:#dc2626;">: ${st.divNext}</span>
             <span style="font-size:16px;font-weight:900;color:#dc2626;line-height:0.9;">→</span>
           </div>`
        : '';
      return `
        <div style="background:#eff6ff;border:2px solid #2563eb;border-radius:10px;padding:7px 10px;text-align:center;min-width:52px;">
          <div style="font-size:14px;font-weight:900;border-bottom:2px solid #0f172a;padding-bottom:2px;">${st.n}</div>
          <div style="font-size:14px;font-weight:900;padding-top:2px;">${st.d}</div>
        </div>${arrow}
      `;
    }).join('');
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">📝 ${v.title || 'Catatan Penyederhanaan Bertahap'}</div>
        <div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px;">${boxes}</div>
        ${v.caption ? `<div class="stimulus-caption">${v.caption}</div>` : ''}
      </div>
    `;
  }

  function renderTriangleRoute(v) {
    const ab = v.ab || '2 1/2 km', bc = v.bc || '1 3/4 km', ac = v.ac || '3 1/4 km';
    const nA = v.nA || 'Rumah', nB = v.nB || 'Pasar', nC = v.nC || 'Kantor';
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🗺️ ${v.title || 'Infografis Rute Perjalanan'}</div>
        <svg viewBox="0 0 330 148" class="stimulus-svg">
          <line x1="60" y1="108" x2="165" y2="30" stroke="#475569" stroke-width="3"/>
          <line x1="165" y1="30" x2="270" y2="108" stroke="#475569" stroke-width="3"/>
          <line x1="60" y1="108" x2="270" y2="108" stroke="#dc2626" stroke-width="3" stroke-dasharray="7,5"/>
          <rect x="125" y="14" width="80" height="28" rx="8" fill="#fed7aa" stroke="#ea580c" stroke-width="1.8"/>
          <text x="165" y="32" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7c2d12">${nB}</text>
          <rect x="16" y="94" width="76" height="28" rx="8" fill="#fecaca" stroke="#dc2626" stroke-width="1.8"/>
          <text x="54" y="112" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7f1d1d">${nA}</text>
          <rect x="238" y="94" width="76" height="28" rx="8" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8"/>
          <text x="276" y="112" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0c4a6e">${nC}</text>
          <text x="90" y="64" text-anchor="end" font-size="11.5" font-weight="800" fill="#b91c1c">${ab}</text>
          <text x="240" y="64" text-anchor="start" font-size="11.5" font-weight="800" fill="#b91c1c">${bc}</text>
          <text x="165" y="128" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">${ac} (jalan pintas)</text>
        </svg>
      </div>
    `;
  }

  function renderComicCompare(v) {
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">💬 ${v.title || 'Pendapat Dua Siswa'}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:10px;text-align:center;">
            <div style="font-size:24px;">👦</div>
            <div style="font-weight:900;font-size:12px;color:#1e3a8a;margin-bottom:5px;">${v.name1 || 'Andi'}</div>
            <div style="background:#fff;border:1px solid #bfdbfe;border-radius:9px;padding:7px;font-size:11.8px;line-height:1.45;color:#0f172a;font-weight:600;">“${v.say1}”</div>
          </div>
          <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:10px;text-align:center;">
            <div style="font-size:24px;">🧑</div>
            <div style="font-weight:900;font-size:12px;color:#166534;margin-bottom:5px;">${v.name2 || 'Bima'}</div>
            <div style="background:#fff;border:1px solid #bbf7d0;border-radius:9px;padding:7px;font-size:11.8px;line-height:1.45;color:#0f172a;font-weight:600;">“${v.say2}”</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTreeGridExpand(v) {
    const r = v.rows || 14, c = v.cols || 16, addR = v.addRows || 2, addC = v.addCols || 2;
    let dots = '';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 6; j++) {
        dots += `<circle cx="${28 + j * 22}" cy="${28 + i * 22}" r="7" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>`;
      }
    }
    return `
      <div class="stimulus-box">
        <div class="stimulus-title">🌳 ${v.title || 'Denah Kebun & Rencana Perluasan'}</div>
        <svg viewBox="0 0 330 132" class="stimulus-svg">
          <rect x="14" y="14" width="144" height="94" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.8"/>
          ${dots}
          <text x="86" y="124" text-anchor="middle" font-size="10.5" font-weight="800" fill="#15803d">Setiap baris: ${c} pohon</text>
          <text x="166" y="65" text-anchor="start" font-size="10.5" font-weight="800" fill="#dc2626">${r} baris</text>
          <rect x="212" y="24" width="110" height="74" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/>
          <text x="267" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">Rencana Baru:</text>
          <text x="267" y="61" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">+${addR} baris, dan</text>
          <text x="267" y="77" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">+${addC} pohon/baris</text>
        </svg>
      </div>
    `;
  }

  function renderWorkBox(v) {
    // Shows student's written work (e.g., borrowing subtraction with red top digits or mixed fraction steps)
    if (v.mode === 'borrow_sub') {
      const topRed = v.topRed || '5  9  9 13';
      const a = v.a || '6  0  0  3';
      const b = v.b || '2  7  5  8';
      const res = v.res || '3  2  4  5';
      return `
        <div class="stimulus-box" style="background:#fffef7;">
          <div class="stimulus-title">📓 ${v.title || 'Pekerjaan Siswa (Pengurangan Bersusun)'}</div>
          <pre class="bersusun-pre" style="max-width:230px;margin:0 auto;text-align:right;background:#ffffff;border:1.5px solid #cbd5e1;"><span style="color:#dc2626;font-size:11.5px;">  ${topRed}</span>\n  ${a}\n− ${b}\n─────────────\n  ${res}</pre>
          <div class="stimulus-caption">Angka merah kecil di atas adalah angka hasil meminjam.</div>
        </div>
      `;
    }
    const lines = (v.lines || []).map(l => `<div style="margin:4px 0;font-weight:800;font-size:14px;color:#0f172a;">${l}</div>`).join('');
    return `
      <div class="stimulus-box" style="background:#fffef7;">
        <div class="stimulus-title">📓 ${v.title || 'Catatan Pekerjaan Siswa'}</div>
        <div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:10px 14px;max-width:260px;margin:0 auto;text-align:left;">${lines}</div>
      </div>
    `;
  }

  window.VisualRenderer = {
    render(v) {
      if (!v) return '';
      if (v.type === 'bar_chart') return renderBarChart(v);
      if (v.type === 'line_chart') return renderLineChart(v);
      if (v.type === 'pictogram') return renderPictogram(v);
      if (v.type === 'freq_table') return renderFreqTable(v);
      if (v.type === 'garden') return renderGarden(v);
      if (v.type === 'wall_paint') return renderWallPaint(v);
      if (v.type === 'clock') return renderClock(v);
      if (v.type === 'cuboid') return renderCuboid(v);
      if (v.type === 'cube_on_cuboid') return renderCubeOnCuboid(v);
      if (v.type === 'trapezoid') return renderTrapezoid(v);
      if (v.type === 'circle') return renderCircle(v);
      if (v.type === 'cylinder') return renderCylinder(v);
      if (v.type === 'cone') return renderCone(v);
      if (v.type === 'image') return renderImage(v);
      if (v.type === 'route') return renderRoute(v);
      if (v.type === 'compare_shapes') return renderCompareShapes(v);
      if (v.type === 'rope_cut') return renderRopeCut(v);
      if (v.type === 'fraction_bars') return renderFractionBars(v);
      if (v.type === 'pie_chart') return renderPieChart(v);
      if (v.type === 'kpk_schedule') return renderKpkSchedule(v);
      if (v.type === 'glass') return renderGlass(v);
      if (v.type === 'fraction_pizza') return renderFractionPizza(v);
      if (v.type === 'item_cards') return renderItemCards(v);
      if (v.type === 'box_pack') return renderBoxPack(v);
      if (v.type === 'dice_3d') return renderDice3D(v);
      if (v.type === 'zoo_signpost') return renderZooSignpost(v);
      if (v.type === 'cake_grid') return renderCakeGrid(v);
      if (v.type === 'l_land') return renderLLand(v);
      if (v.type === 'park_map') return renderParkMap(v);
      if (v.type === 'book_progress') return renderBookProgress(v);
      if (v.type === 'nutrition_info') return renderNutritionInfo(v);
      if (v.type === 'flowchart_op') return renderFlowchartOp(v);
      if (v.type === 'kite') return renderKite(v);
      if (v.type === 'rhombus') return renderRhombus(v);
      if (v.type === 'parallelogram') return renderParallelogram(v);
      if (v.type === 'border_square') return renderBorderSquare(v);
      if (v.type === 'thick_tank') return renderThickTank(v);
      if (v.type === 'composite_cuboid') return renderCompositeCuboid(v);
      if (v.type === 'dual_pictogram') return renderDualPictogram(v);
      if (v.type === 'pizza_angle') return renderPizzaAngle(v);
      if (v.type === 'cube_stack_iso') return renderCubeStackIso(v);
      if (v.type === 'number_line_01') return renderNumberLine01(v);
      if (v.type === 'garden_grid') return renderGardenGrid(v);
      if (v.type === 'choco_grid') return renderChocoGrid(v);
      if (v.type === 'tank_scale') return renderTankScale(v);
      if (v.type === 'ruler_frac') return renderRulerFrac(v);
      if (v.type === 'simplify_chain') return renderSimplifyChain(v);
      if (v.type === 'triangle_route') return renderTriangleRoute(v);
      if (v.type === 'comic_compare') return renderComicCompare(v);
      if (v.type === 'tree_grid_expand') return renderTreeGridExpand(v);
      if (v.type === 'work_box') return renderWorkBox(v);
      return '';
    }
  };
})();
