(function() {
  const SEEN_FP_KEY = 'mathmaster6_v5_seen_fp';
  const RECENT_TPL_KEY = 'mathmaster6_v5_recent_tpl';
  const MAX_SEEN = 600;
  const COOLDOWN_LEN = 15;

  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fmtNum = (n) => Number.isInteger(n) ? n.toLocaleString('id-ID') : n.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const fmtRp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID') + ',00';
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  const lcm = (a, b) => (a * b) / gcd(a, b);

  const NAMES = ['Rani', 'Budi', 'Siti', 'Dimas', 'Alya', 'Rizki', 'Nadia', 'Fajar', 'Lia', 'Bagas', 'Citra', 'Hendra'];

  function loadSet(key) {
    try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); }
  }
  function loadArr(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  }
  function recordSeen(fp) {
    if (!fp) return;
    const arr = loadArr(SEEN_FP_KEY).filter(x => x !== fp);
    arr.push(fp);
    if (arr.length > MAX_SEEN) arr.splice(0, arr.length - MAX_SEEN);
    try { localStorage.setItem(SEEN_FP_KEY, JSON.stringify(arr)); } catch {}
  }
  function recordTemplate(tplId) {
    if (!tplId) return;
    const arr = loadArr(RECENT_TPL_KEY).filter(x => x !== tplId);
    arr.push(tplId);
    if (arr.length > COOLDOWN_LEN) arr.splice(0, arr.length - COOLDOWN_LEN);
    try { localStorage.setItem(RECENT_TPL_KEY, JSON.stringify(arr)); } catch {}
  }

  function makePgOptions(correctVal, unit = '', customDistractors = null) {
    const vals = new Set([correctVal]);
    if (customDistractors) {
      for (const d of customDistractors) {
        if (vals.size < 4 && d !== correctVal && !Number.isNaN(d)) vals.add(d);
      }
    }
    let guard = 0;
    while (vals.size < 4 && guard < 100) {
      guard++;
      let step = Math.max(1, Math.round(Math.abs(correctVal) * 0.15));
      if (step > 50) step = Math.round(step / 10) * 10;
      const offset = rand(-3, 3) * step || (rand(1, 5) * (Math.random() < 0.5 ? 1 : -1));
      let cand = Number.isInteger(correctVal) ? correctVal + offset : Number((correctVal + offset * 0.5).toFixed(2));
      if (correctVal > 0 && cand <= 0) cand = correctVal + Math.abs(offset) + rand(1, 5);
      vals.add(cand);
    }
    const arr = shuffle(Array.from(vals));
    return {
      options: arr.map(v => fmtNum(v) + (unit ? ' ' + unit : '')),
      answerIndex: arr.indexOf(correctVal)
    };
  }

  // ============================================================================
  // TEMPLATE REGISTRY — MULTI-SKIN & QUESTION INVERSION (ENGINE v4)
  // ============================================================================
  const TEMPLATES = [
    // --- 1. BILANGAN: PROMO HEMAT BEREMPAT / DISKON (MULTI-SKIN) ---
    {
      id: 'BIL_PROMO_MULTI', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'atk', place: 'Toko Buku Pelita', a: 'buku gambar', b: 'penghapus', iA: '📓', iB: '🧽', pA: pick([6000, 8000, 10000]), pB: pick([2500, 3000, 4000]) },
          { key: 'kantin', place: 'Kantin Sehat', a: 'roti bakar', b: 'jus jeruk', iA: '🥪', iB: '🧃', pA: pick([7000, 9000, 10000]), pB: pick([4000, 5000]) },
          { key: 'buah', place: 'Kios Buah Segar', a: 'bungkus apel', b: 'bungkus pisang', iA: '🍎', iB: '🍌', pA: pick([12000, 15000]), pB: pick([8000, 9000]) },
          { key: 'lukis', place: 'Toko Seni Ceria', a: 'kuas lukis', b: 'cat air mini', iA: '🖌️', iB: '🎨', pA: pick([8000, 12000]), pB: pick([5000, 6000]) }
        ];
        const sk = pick(skins);
        const normal = 2 * sk.pA + 2 * sk.pB;
        const ans = normal - sk.pB;
        const opts = shuffle([fmtRp(ans), fmtRp(normal), fmtRp(normal - sk.pA), fmtRp(ans + 2000)]);
        return {
          templateId: 'BIL_PROMO_MULTI', fingerprint: `BIL_PROMO|${sk.key}|${sk.pA}|${sk.pB}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          visual: { type: 'item_cards', title: `Promo Hemat Berempat — ${sk.place}`, items: [{ icon: sk.iA, name: `2 ${sk.a}`, value: `@${fmtRp(sk.pA)}` }, { icon: sk.iB, name: `2 ${sk.b}`, value: `@${fmtRp(sk.pB)}` }] },
          question: `${pick(NAMES)} membeli 2 ${sk.a} dan 2 ${sk.b} di ${sk.place}. Promo "Hemat Berempat": setiap beli 4 barang campur, gratis 1 barang termurah. Berapa total yang harus dibayar?`,
          options: opts, answerIndex: opts.indexOf(fmtRp(ans)),
          explanation: `Harga normal = (2×${fmtRp(sk.pA)}) + (2×${fmtRp(sk.pB)}) = ${fmtRp(normal)}. Potongan 1 barang termurah (${sk.b}) = ${fmtRp(sk.pB)}. Total bayar = ${fmtRp(ans)}.`
        };
      }
    },

    // --- 2. BILANGAN: ESTIMASI BELANJA (MCMA MULTI-SKIN) ---
    {
      id: 'BIL_ESTIMASI_MCMA', topic: 'bilangan', tkaFocus: true, types: ['mcma'],
      build(level) {
        const skins = [
          { key: 'susu', item: 'kotak susu UHT', price: pick([4900, 5800, 6900]), qty: pick([8, 10, 12]) },
          { key: 'beras', item: 'kg beras pulen', price: pick([12800, 13900, 14800]), qty: pick([5, 6, 10]) },
          { key: 'buku', item: 'pack buku tulis', price: pick([19500, 24500, 29500]), qty: pick([4, 5, 6]) },
          { key: 'jeruk', item: 'kg jeruk manis', price: pick([15800, 17900, 19800]), qty: pick([4, 5, 8]) }
        ];
        const sk = pick(skins);
        const exact = sk.price * sk.qty;
        const rPrice = Math.round(sk.price / 1000) * 1000;
        const hi = Math.ceil((exact + 5000) / 5000) * 5000;
        const lo = Math.floor((exact - 5000) / 5000) * 5000;
        const raw = [
          { text: `Total harga kurang dari ${fmtRp(hi)}.`, ok: true },
          { text: `Total harga lebih dari ${fmtRp(lo)}.`, ok: true },
          { text: `Dapat ditaksir dengan ${sk.qty} × ${fmtRp(rPrice)} = ${fmtRp(sk.qty * rPrice)}.`, ok: true },
          { text: `Total harga kurang dari ${fmtRp(Math.max(5000, lo - 15000))}.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_ESTIMASI_MCMA', fingerprint: `BIL_EST|${sk.key}|${sk.price}|${sk.qty}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Harga 1 ${sk.item} adalah ${fmtRp(sk.price)}. Jika ${pick(NAMES)} membeli ${sk.qty} ${sk.item}, pilih SEMUA pernyataan taksiran total harga yang tepat!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Harga eksak = ${sk.qty} × ${fmtRp(sk.price)} = ${fmtRp(exact)}, sehingga berada di antara ${fmtRp(lo)} dan ${fmtRp(hi)} serta dekat dengan taksiran ${fmtRp(sk.qty * rPrice)}.`
        };
      }
    },

    // --- 3. BILANGAN: FPB PEMBAGIAN PAKET (MCMA / PG MULTI-SKIN) ---
    {
      id: 'BIL_FPB_PAKET', topic: 'bilangan', tkaFocus: true, types: ['mcma', 'pg'],
      build(level, qType) {
        const skins = [
          { key: 'atk', title: 'Bantuan Alat Tulis', a: 'buku tulis', b: 'pensil', iA: '📓', iB: '✏️' },
          { key: 'buah', title: 'Parcel Buah Sehat', a: 'buah apel', b: 'buah jeruk', iA: '🍎', iB: '🍊' },
          { key: 'snack', title: 'Bingkisan Ulang Tahun', a: 'biskuit', b: 'susu kotak', iA: '🍪', iB: '🧃' },
          { key: 'bibit', title: 'Paket Penghijauan', a: 'bibit cabai', b: 'bibit tomat', iA: '🌶️', iB: '🍅' }
        ];
        const sk = pick(skins);
        const g = pick([6, 8, 9, 12, 15]);
        const pairs = [[2, 3], [3, 4], [3, 5], [4, 5]];
        const [m1, m2] = pick(pairs);
        const a = g * m1, b = g * m2;
        const realG = gcd(a, b);
        const perA = a / realG, perB = b / realG;

        if (qType === 'pg') {
          const askPer = Math.random() < 0.5;
          const ans = askPer ? perA : realG;
          const opt = makePgOptions(ans, askPer ? sk.a : 'paket', askPer ? [perB, realG, perA + 2] : [realG * 2, perA + perB, realG + 4]);
          return {
            templateId: 'BIL_FPB_PAKET', fingerprint: `BIL_FPB_PG|${sk.key}|${a}|${b}|${askPer}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
            visual: { type: 'item_cards', title: sk.title, items: [{ icon: sk.iA, name: sk.a, value: `${a}` }, { icon: sk.iB, name: sk.b, value: `${b}` }] },
            question: `Panitia menyiapkan ${a} ${sk.a} dan ${b} ${sk.b} untuk dikemas ke dalam paket sebanyak-banyaknya dengan isi sama banyak tanpa sisa. ${askPer ? `Berapa banyak ${sk.a} pada setiap paket?` : 'Berapa paling banyak paket yang dapat dibuat?'}`,
            ...opt,
            explanation: `FPB(${a}, ${b}) = ${realG} paket. Tiap paket berisi ${a}:${realG} = ${perA} ${sk.a} dan ${b}:${realG} = ${perB} ${sk.b}.`
          };
        }
        const raw = [
          { text: `Jumlah paket paling banyak yang dapat dibuat adalah ${realG} paket.`, ok: true },
          { text: `Setiap paket berisi ${perA} ${sk.a}.`, ok: true },
          { text: `Setiap paket berisi ${perB + 2} ${sk.b}.`, ok: false },
          { text: `Selisih jumlah ${sk.a} dan ${sk.b} di tiap paket adalah ${Math.abs(perA - perB)}.`, ok: true }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_FPB_PAKET', fingerprint: `BIL_FPB_MCMA|${sk.key}|${a}|${b}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          visual: { type: 'item_cards', title: sk.title, items: [{ icon: sk.iA, name: sk.a, value: `${a}` }, { icon: sk.iB, name: sk.b, value: `${b}` }] },
          question: `Panitia membagikan ${a} ${sk.a} dan ${b} ${sk.b} ke dalam paket sama banyak, sebanyak-banyaknya, tanpa sisa. Pilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `FPB(${a}, ${b}) = ${realG} paket. Tiap paket berisi ${perA} ${sk.a} dan ${perB} ${sk.b} (selisih ${Math.abs(perA - perB)}).`
        };
      }
    },

    // --- 4. BILANGAN: KPK JADWAL BERULANG (PG MULTI-SKIN) ---
    {
      id: 'BIL_KPK_JADWAL', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'lampu', title: 'Jadwal Kedipan Lampu Taman', unit: 'detik', iA: '💡', iB: '🔦', nA: 'Lampu Merah', nB: 'Lampu Biru', verb: 'berkedip bersamaan' },
          { key: 'les', title: 'Jadwal Latihan Renang', unit: 'hari', iA: '🏊', iB: '🏊‍♀️', nA: 'Rani', nB: 'Budi', verb: 'berlatih bersama' },
          { key: 'siram', title: 'Jadwal Penyiraman Tanaman', unit: 'hari', iA: '🌿', iB: '🌺', nA: 'Anggrek', nB: 'Mawar', verb: 'disiram bersamaan' },
          { key: 'bus', title: 'Jadwal Keberangkatan Bus', unit: 'menit', iA: '🚌', iB: '🚐', nA: 'Bus A', nB: 'Bus B', verb: 'berangkat bersamaan' }
        ];
        const sk = pick(skins);
        const [a, b] = pick([[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15]]);
        const k = lcm(a, b);
        const opt = makePgOptions(k, sk.unit, [a * b, k + a, Math.max(4, k - b)]);
        return {
          templateId: 'BIL_KPK_JADWAL', fingerprint: `BIL_KPK|${sk.key}|${a}|${b}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
          visual: { type: 'kpk_schedule', title: sk.title, items: [{ icon: sk.iA, name: sk.nA, interval: `${a} ${sk.unit}` }, { icon: sk.iB, name: sk.nB, interval: `${b} ${sk.unit}` }] },
          question: `${sk.nA} beraktivitas setiap ${a} ${sk.unit} sekali, sedangkan ${sk.nB} setiap ${b} ${sk.unit} sekali. Jika hari/saat ini keduanya ${sk.verb}, berapa ${sk.unit} lagi keduanya akan ${sk.verb} kembali?`,
          ...opt,
          explanation: `Kata kunci "bersamaan kembali" menggunakan KPK. KPK(${a}, ${b}) = ${k} ${sk.unit}.`
        };
      }
    },

    // --- 5. BILANGAN: TAKARAN GELAS PECAHAN (CATEGORY MULTI-SKIN) ---
    {
      id: 'BIL_GELAS_CAT', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const liqs = [
          { key: 'milk', n: 'Susu Segar' },
          { key: 'water', n: 'Air Mineral' },
          { key: 'juice', n: 'Jus Mangga' },
          { key: 'oil', n: 'Minyak Goreng' }
        ];
        const lq = pick(liqs);
        const den = pick([4, 5, 8]);
        const num = rand(1, den - 1);
        const unitMl = pick([40, 50, 60, 80, 100]);
        const cap = den * unitMl;
        const filled = num * unitMl;
        const empty = cap - filled;
        const addAmt = empty + pick([30, -20, 50]);
        const overflow = (filled + addAmt) > cap;
        return {
          templateId: 'BIL_GELAS_CAT', fingerprint: `BIL_GELAS|${lq.key}|${num}|${den}|${cap}|${addAmt}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
          visual: { type: 'glass', liquid: lq.key, liquidName: lq.n, title: `Takaran ${lq.n} (Kapasitas ${cap} mL)`, num, den, capacityLabel: `${cap} mL` },
          question: `Perhatikan takaran ${lq.n.toLowerCase()} di atas. Tentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Volume ${lq.n.toLowerCase()} saat ini adalah ${filled} mL.`, answer: true },
            { text: `Sisa ruang kosong di dalam gelas adalah ${empty} mL.`, answer: true },
            { text: `Jika dituangkan lagi ${addAmt} mL, ${lq.n.toLowerCase()} akan tumpah meluap.`, answer: overflow }
          ],
          explanation: `Terisi = ${num}/${den} × ${cap} = ${filled} mL. Kosong = ${cap} − ${filled} = ${empty} mL. Ditambah ${addAmt} mL = ${filled + addAmt} mL (${overflow ? 'meluap' : 'tidak meluap'}).`
        };
      }
    },

    // --- 6. GEOMETRI: BALOK & LITER AIR (MCMA / PG MULTI-SKIN) ---
    {
      id: 'GEO_BALOK_LITER', topic: 'geometri', tkaFocus: true, types: ['mcma', 'pg'],
      build(level, qType) {
        const skins = [
          { key: 'bak', name: 'bak mandi' },
          { key: 'akuarium', name: 'akuarium kaca' },
          { key: 'tandon', name: 'tandon air kotak' },
          { key: 'kolam', name: 'kolam ikan hias' }
        ];
        const sk = pick(skins);
        const p = pick([50, 60, 80, 100]);
        const l = pick([40, 50]);
        const t = pick([40, 50, 60]);
        const vCm3 = p * l * t;
        const vLiter = vCm3 / 1000;
        const half = vLiter / 2;

        if (qType === 'pg') {
          const frac = pick([{ lbl: 'penuh', mul: 1 }, { lbl: 'setengahnya (1/2)', mul: 0.5 }, { lbl: 'tiga perempatnya (3/4)', mul: 0.75 }]);
          const ans = vLiter * frac.mul;
          const opt = makePgOptions(ans, 'liter', [vLiter, ans + 20, Math.max(10, ans - 20)]);
          return {
            templateId: 'GEO_BALOK_LITER', fingerprint: `GEO_BALOK_PG|${sk.key}|${p}|${l}|${t}|${frac.mul}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
            visual: { type: 'cuboid', title: `${sk.name.toUpperCase()} (${p}×${l}×${t} cm)`, p, l, t, unit: 'cm' },
            question: `Sebuah ${sk.name} berbentuk balok berukuran ${p} cm × ${l} cm × ${t} cm diisi air hingga ${frac.lbl}. Berapa liter air di dalamnya?`,
            ...opt,
            explanation: `V penuh = ${p}×${l}×${t} = ${fmtNum(vCm3)} cm³ = ${fmtNum(vLiter)} liter. Terisi ${frac.lbl} = ${fmtNum(ans)} liter.`
          };
        }
        const raw = [
          { text: `Volume penuh ${sk.name} adalah ${fmtNum(vCm3)} cm³.`, ok: true },
          { text: `Jika diisi penuh, air yang ditampung adalah ${fmtNum(vLiter)} liter.`, ok: true },
          { text: `Jika diisi setengahnya, air di dalamnya adalah ${fmtNum(half + 20)} liter.`, ok: false },
          { text: `Volume penuh setara dengan ${fmtNum(vLiter * 10)} liter.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'GEO_BALOK_LITER', fingerprint: `GEO_BALOK_MCMA|${sk.key}|${p}|${l}|${t}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'mcma',
          visual: { type: 'cuboid', title: `${sk.name.toUpperCase()}`, p, l, t, unit: 'cm' },
          question: `Sebuah ${sk.name} berbentuk balok berukuran ${p} cm × ${l} cm × ${t} cm. Pilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `V = ${p}×${l}×${t} = ${fmtNum(vCm3)} cm³ = ${fmtNum(vLiter)} liter. Setengahnya = ${fmtNum(half)} liter.`
        };
      }
    },

    // --- 7. GEOMETRI: SUDUT JARUM JAM (PG — TEPAT & SETENGAH JAM) ---
    {
      id: 'GEO_SUDUT_JAM', topic: 'geometri', tkaFocus: true, types: ['pg'],
      build(level) {
        const isHalf = Math.random() < 0.45;
        const jam = isHalf ? pick([1, 2, 3, 4, 8, 9, 10]) : pick([2, 3, 4, 5, 7, 8]);
        const min = isHalf ? 30 : 0;
        const rawDeg = Math.abs((jam * 30 + min * 0.5) - (min * 6));
        const ans = Math.min(rawDeg, 360 - rawDeg);
        const opt = makePgOptions(ans, '°', [ans + 15, Math.max(15, ans - 15), ans + 30]);
        const timeStr = `${String(jam).padStart(2, '0')}.${String(min).padStart(2, '0')}`;
        return {
          templateId: 'GEO_SUDUT_JAM', fingerprint: `GEO_JAM|${timeStr}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || (isHalf ? 'L2' : 'L1'), type: 'pg',
          visual: { type: 'clock', title: `Jarum Jam Pukul ${timeStr}`, hour: jam, minute: min },
          question: `Besar sudut terkecil yang dibentuk oleh jarum pendek dan jarum panjang pada pukul ${timeStr} adalah ....`,
          ...opt,
          explanation: `Posisi jarum pendek = (${jam}×30°) + (${min}×0,5°) = ${jam*30 + min*0.5}°. Jarum panjang = ${min*6}°. Selisih terkecil = ${ans}°.`
        };
      }
    },

    // --- 8. GEOMETRI: PERJALANAN & BERPAPASAN (PG MULTI-SKIN) ---
    {
      id: 'GEO_KECEPATAN_RUTE', topic: 'geometri', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'bus', veh: 'Bus Pariwisata', a: 'Kota A', b: 'Kota B', v: pick([50, 60, 70, 80]) },
          { key: 'motor', veh: 'Sepeda Motor', a: 'Rumah', b: 'Pasar Induk', v: pick([40, 50, 60]) },
          { key: 'kereta', veh: 'Kereta Api Lokal', a: 'Stasiun Pagi', b: 'Stasiun Senja', v: pick([60, 80, 90]) }
        ];
        const sk = pick(skins);
        const w = pick([1.5, 2, 2.5, 3]);
        const jarak = sk.v * w;
        const invertAskTime = Math.random() < 0.45;
        if (invertAskTime) {
          const opt = makePgOptions(w, 'jam', [w + 0.5, Math.max(0.5, w - 0.5), w + 1]);
          return {
            templateId: 'GEO_KECEPATAN_RUTE', fingerprint: `GEO_RUTE_T|${sk.key}|${sk.v}|${jarak}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
            visual: { type: 'route', mode: 'single', title: `Perjalanan ${sk.veh}`, speed: `${sk.v} km/jam`, duration: '? jam', start: sk.a, end: sk.b },
            question: `${sk.veh} menempuh jarak ${jarak} km dari ${sk.a} ke ${sk.b} dengan kecepatan rata-rata ${sk.v} km/jam. Berapa jam waktu tempuhnya?`,
            ...opt,
            explanation: `Waktu = Jarak ÷ Kecepatan = ${jarak} ÷ ${sk.v} = ${fmtNum(w)} jam.`
          };
        }
        const opt = makePgOptions(jarak, 'km', [jarak + 20, Math.max(20, jarak - 20), sk.v * 2]);
        return {
          templateId: 'GEO_KECEPATAN_RUTE', fingerprint: `GEO_RUTE_S|${sk.key}|${sk.v}|${w}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
          visual: { type: 'route', mode: 'single', title: `Perjalanan ${sk.veh}`, speed: `${sk.v} km/jam`, duration: `${fmtNum(w)} jam`, start: sk.a, end: sk.b },
          question: `${sk.veh} melaju dari ${sk.a} ke ${sk.b} dengan kecepatan ${sk.v} km/jam selama ${fmtNum(w)} jam. Berapa km jarak yang ditempuh?`,
          ...opt,
          explanation: `Jarak = Kecepatan × Waktu = ${sk.v} × ${fmtNum(w)} = ${fmtNum(jarak)} km.`
        };
      }
    },

    // --- 9. GEOMETRI: SISA POTONGAN PITA/ROTAN + KONVERSI SATUAN (PG) ---
    {
      id: 'GEO_POTONG_SISA', topic: 'geometri', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'rotan', item: 'batang rotan', piece: 'stik prakarya' },
          { key: 'pita', item: 'gulungan pita merah', piece: 'pita kado' },
          { key: 'tali', item: 'tali pramuka', piece: 'potongan tali pendek' }
        ];
        const sk = pick(skins);
        const potong = pick([15, 20, 25, 30]);
        const banyak = rand(8, 18);
        const sisa = rand(4, potong - 4);
        const total = banyak * potong + sisa;
        const opt = makePgOptions(sisa, 'cm', [sisa + 2, sisa + 5, Math.max(1, sisa - 2)]);
        return {
          templateId: 'GEO_POTONG_SISA', fingerprint: `GEO_SISA|${sk.key}|${total}|${potong}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `${pick(NAMES)} memiliki ${sk.item} sepanjang ${total} cm dan memotongnya menjadi ${sk.piece} masing-masing ${potong} cm sebanyak mungkin. Berapa cm panjang sisa yang tidak terpakai?`,
          ...opt,
          explanation: `${total} ÷ ${potong} = ${banyak} potong (${banyak * potong} cm). Sisa = ${total} − ${banyak * potong} = ${sisa} cm.`
        };
      }
    },

    // --- 10. GEOMETRI: PERBANDINGAN PERSEGI VS PERSEGI PANJANG (CATEGORY) ---
    {
      id: 'GEO_COMPARE_CAT', topic: 'geometri', tkaFocus: true, types: ['category'],
      build(level) {
        const s = pick([8, 10, 12, 14, 16]);
        const delta = pick([2, 3]);
        const p = s + delta, l = s - delta;
        const kSq = 4 * s, lSq = s * s, lRect = p * l;
        const diff = lSq - lRect;
        return {
          templateId: 'GEO_COMPARE_CAT', fingerprint: `GEO_CMP|${s}|${delta}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'category',
          visual: { type: 'compare_shapes', title: `Persegi (${s} cm) vs Persegi Panjang (${p}×${l} cm)`, s, p, l, unit: 'cm' },
          question: `Bandingkan persegi bersisi ${s} cm dengan persegi panjang berukuran ${p} cm × ${l} cm. Tentukan Benar atau Salah!`,
          statements: [
            { text: `Keliling kedua bangun datar tersebut sama, yaitu ${kSq} cm.`, answer: true },
            { text: `Luas persegi (${lSq} cm²) lebih besar daripada luas persegi panjang (${lRect} cm²).`, answer: true },
            { text: `Selisih luas kedua bangun adalah ${diff + 6} cm².`, answer: false }
          ],
          explanation: `K persegi = 4×${s} = ${kSq} cm; K persegi panjang = 2×(${p}+${l}) = ${kSq} cm. Selisih luas = ${lSq} − ${lRect} = ${diff} cm².`
        };
      }
    },

    // --- 11. DATA: DIAGRAM BATANG DINAMIS (MULTI-SKIN PG/MCMA/CATEGORY) ---
    {
      id: 'DATA_BATANG_MULTI', topic: 'data', tkaFocus: true, types: ['pg', 'mcma', 'category'],
      build(level, qType) {
        const skins = [
          { key: 'buku', title: 'Penjualan Buku Tulis (Buah)', unit: 'buah', labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'] },
          { key: 'perpus', title: 'Pengunjung Perpustakaan (Siswa)', unit: 'siswa', labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'] },
          { key: 'panen', title: 'Hasil Panen Mangga (kg)', unit: 'kg', labels: ['Pekan 1', 'Pekan 2', 'Pekan 3', 'Pekan 4', 'Pekan 5'] },
          { key: 'ekskul', title: 'Peserta Ekstrakurikuler (Siswa)', unit: 'siswa', labels: ['Pramuka', 'Futsal', 'Tari', 'Lukis', 'Robotik'] }
        ];
        const sk = pick(skins);
        const vals = sk.labels.map(() => rand(2, 10) * 10);
        const total = vals.reduce((a, b) => a + b, 0);
        const maxV = Math.max(...vals), minV = Math.min(...vals);
        const vis = { type: 'bar_chart', title: sk.title, maxVal: Math.ceil(maxV / 20) * 20, data: sk.labels.map((l, i) => ({ label: l, value: vals[i] })) };

        if (qType === 'mcma') {
          const raw = [
            { text: `Total seluruh data adalah ${total} ${sk.unit}.`, ok: true },
            { text: `Selisih nilai tertinggi dan terendah adalah ${maxV - minV} ${sk.unit}.`, ok: true },
            { text: `Gabungan ${sk.labels[0]} dan ${sk.labels[1]} adalah ${vals[0] + vals[1] + 10} ${sk.unit}.`, ok: false },
            { text: `Nilai pada ${sk.labels[4]} adalah ${vals[4]} ${sk.unit}.`, ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'DATA_BATANG_MULTI', fingerprint: `DATA_BAR_MCMA|${sk.key}|${vals.join('-')}`,
            topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L2', type: 'mcma', visual: vis,
            question: 'Perhatikan diagram batang di atas. Pilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Total = ${vals.join('+')} = ${total}. Selisih = ${maxV} − ${minV} = ${maxV - minV}.`
          };
        }
        if (qType === 'category') {
          const first3 = vals[0] + vals[1] + vals[2], last2 = vals[3] + vals[4];
          return {
            templateId: 'DATA_BATANG_MULTI', fingerprint: `DATA_BAR_CAT|${sk.key}|${vals.join('-')}`,
            topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L3', type: 'category', visual: vis,
            question: 'Tentukan Benar atau Salah setiap kesimpulan dari diagram batang di atas!',
            statements: [
              { text: `Jumlah 3 kategori pertama (${first3}) lebih banyak dari 2 kategori terakhir (${last2}).`, answer: first3 > last2 },
              { text: `Total seluruh data melebihi ${total - 20} ${sk.unit}.`, answer: true },
              { text: `Nilai ${sk.labels[2]} sama dengan ${sk.labels[3]}.`, answer: vals[2] === vals[3] }
            ],
            explanation: `3 kategori awal = ${first3}, 2 akhir = ${last2}. Total = ${total}.`
          };
        }
        const ans = maxV - minV;
        const opt = makePgOptions(ans, sk.unit, [ans + 10, Math.max(10, ans - 10), maxV]);
        return {
          templateId: 'DATA_BATANG_MULTI', fingerprint: `DATA_BAR_PG|${sk.key}|${vals.join('-')}`,
          topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L1', type: 'pg', visual: vis,
          question: `Berdasarkan diagram batang di atas, berapa selisih nilai tertinggi dan terendah?`,
          ...opt,
          explanation: `Tertinggi = ${maxV} ${sk.unit}, terendah = ${minV} ${sk.unit}. Selisih = ${ans} ${sk.unit}.`
        };
      }
    },

    // --- 12. DATA: PIKTOGRAM DENGAN SETENGAH SIMBOL (PG MULTI-SKIN) ---
    {
      id: 'DATA_PIKTOGRAM_HALF', topic: 'data', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'apel', title: 'Piktogram Panen Apel', sym: '🍎', unitName: 'kg', uVal: pick([10, 20]) },
          { key: 'buku', title: 'Piktogram Buku Dipinjam', sym: '📚', unitName: 'buku', uVal: pick([4, 10]) },
          { key: 'botol', title: 'Piktogram Botol Daur Ulang', sym: '♻️', unitName: 'botol', uVal: pick([10, 20]) }
        ];
        const sk = pick(skins);
        const counts = [rand(2, 4) + 0.5, rand(2, 5), rand(1, 3) + 0.5, rand(2, 4)];
        const labels = ['Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'];
        const totals = counts.map(c => c * sk.uVal);
        const sumAll = totals.reduce((a, b) => a + b, 0);
        const opt = makePgOptions(sumAll, sk.unitName, [sumAll + sk.uVal, sumAll - sk.uVal / 2, sumAll + sk.uVal / 2]);
        return {
          templateId: 'DATA_PIKTOGRAM_HALF', fingerprint: `DATA_PIC|${sk.key}|${sk.uVal}|${counts.join('-')}`,
          topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L2', type: 'pg',
          visual: { type: 'pictogram', title: sk.title, symbol: sk.sym, unitValue: sk.uVal, unitName: sk.unitName, rows: labels.map((l, i) => ({ label: l, count: counts[i] })) },
          question: `Perhatikan piktogram di atas (ingat: ½ simbol = ${sk.uVal / 2} ${sk.unitName}). Berapa jumlah keseluruhan dari keempat kelas?`,
          ...opt,
          explanation: `Total simbol = ${counts.join(' + ')} = ${counts.reduce((a,b)=>a+b,0)} simbol × ${sk.uVal} = ${sumAll} ${sk.unitName}.`
        };
      }
    },

    // --- 13. DATA: TARGET RATA-RATA / MEAN INVERSION (PG MULTI-SKIN) ---
    {
      id: 'DATA_TARGET_MEAN', topic: 'data', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'ulangan', ctx: 'ulangan matematika', unit: '' },
          { key: 'basket', ctx: 'pertandingan basket', unit: 'poin' },
          { key: 'panen', ctx: 'hari panen tomat', unit: 'kg' }
        ];
        const sk = pick(skins);
        const target = pick([70, 75, 80, 85]);
        const v1 = target - pick([5, 10]), v2 = target + pick([5, 10]), v3 = target - 5, v4 = target - pick([5, 10]);
        const sum4 = v1 + v2 + v3 + v4;
        const need = target * 5 - sum4;
        const opt = makePgOptions(need, sk.unit, [need - 5, need + 5, target]);
        return {
          templateId: 'DATA_TARGET_MEAN', fingerprint: `DATA_MEAN|${sk.key}|${target}|${sum4}`,
          topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L3', type: 'pg',
          question: `Dalam 4 ${sk.ctx}, ${pick(NAMES)} memperoleh hasil: ${v1}, ${v2}, ${v3}, dan ${v4}. Berapa hasil yang harus dicapai pada kesempatan ke-5 agar rata-ratanya tepat ${target}${sk.unit ? ' ' + sk.unit : ''}?`,
          ...opt,
          explanation: `Target total 5 data = 5 × ${target} = ${target * 5}. Jumlah 4 data = ${sum4}. Data ke-5 = ${target * 5} − ${sum4} = ${need}.`
        };
      }
    },

    // --- 14. PENGAYAAN: LINGKARAN & TABUNG ---
    {
      id: 'PENG_LINGKARAN_TABUNG', topic: 'pengayaan', tkaFocus: false, types: ['pg', 'mcma', 'category'],
      build(level, qType) {
        const r = pick([7, 14, 21]);
        const d = r * 2;
        const kel = (2 * 22 * r) / 7;
        const luas = (22 * r * r) / 7;
        if (qType === 'mcma') {
          const t = pick([10, 15, 20]);
          const vol = luas * t;
          const raw = [
            { text: `Diameter alas tabung adalah ${d} cm.`, ok: true },
            { text: `Luas alas lingkaran tabung adalah ${fmtNum(luas)} cm².`, ok: true },
            { text: `Volume tabung adalah ${fmtNum(vol)} cm³.`, ok: true },
            { text: `Keliling alas tabung adalah ${fmtNum(kel + 22)} cm.`, ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'PENG_LINGKARAN_TABUNG', fingerprint: `PENG_MCMA|${r}|${t}`,
            topic: 'pengayaan', topicName: 'Pengayaan Kurikulum', tkaFocus: false, level: level || 'L2', type: 'mcma',
            visual: { type: 'cylinder', title: `Tabung (r = ${r} cm, t = ${t} cm)`, r, t, unit: 'cm' },
            question: `Sebuah tabung memiliki jari-jari alas ${r} cm dan tinggi ${t} cm (π = [[22||7]]).\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Diameter = 2×${r} = ${d} cm. Keliling = [[22||7]]×${d} = ${fmtNum(kel)} cm. Luas alas = [[22||7]]×${r}×${r} = ${fmtNum(luas)} cm². Volume = ${fmtNum(luas)}×${t} = ${fmtNum(vol)} cm³.`
          };
        }
        if (qType === 'category') {
          return {
            templateId: 'PENG_LINGKARAN_TABUNG', fingerprint: `PENG_CAT|${r}`,
            topic: 'pengayaan', topicName: 'Pengayaan Kurikulum', tkaFocus: false, level: level || 'L2', type: 'category',
            visual: { type: 'circle', mode: 'full', title: `Lingkaran (r = ${r} cm)`, r, unit: 'cm' },
            question: `Sebuah lingkaran memiliki jari-jari ${r} cm (π = [[22||7]]).\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Diameter lingkaran tersebut adalah ${d} cm.`, answer: true },
              { text: `Keliling lingkaran tersebut adalah ${fmtNum(kel)} cm.`, answer: true },
              { text: `Luas lingkaran tersebut adalah ${fmtNum(luas / 2)} cm².`, answer: false }
            ],
            explanation: `d = 2×${r} = ${d} cm. Keliling = [[22||7]]×${d} = ${fmtNum(kel)} cm. Luas = [[22||7]]×${r}×${r} = ${fmtNum(luas)} cm² (bukan ${fmtNum(luas / 2)} cm²).`
          };
        }
        if (level === 'L1') {
          const ans = (22 * r * r) / 7;
          const opt = makePgOptions(ans, 'cm²', [ans / 2, ans + 154, (2 * 22 * r) / 7]);
          return {
            templateId: 'PENG_LINGKARAN_TABUNG', fingerprint: `PENG_CIR|${r}`,
            topic: 'pengayaan', topicName: 'Pengayaan Kurikulum', tkaFocus: false, level: 'L1', type: 'pg',
            visual: { type: 'circle', mode: 'full', title: `Lingkaran (r = ${r} cm)`, r, unit: 'cm' },
            question: `Sebuah lingkaran memiliki jari-jari ${r} cm. Luas lingkaran tersebut adalah ... (π = 22/7)`,
            ...opt,
            explanation: `L = 22/7 × ${r} × ${r} = ${fmtNum(ans)} cm².`
          };
        }
        const t = rand(10, 20);
        const ans = (22 * r * r * t) / 7;
        const opt = makePgOptions(ans, 'cm³', [ans / 2, ans + 308, Math.round(ans / 3)]);
        return {
          templateId: 'PENG_LINGKARAN_TABUNG', fingerprint: `PENG_CYL|${r}|${t}`,
          topic: 'pengayaan', topicName: 'Pengayaan Kurikulum', tkaFocus: false, level: 'L2', type: 'pg',
          visual: { type: 'cylinder', title: `Tabung (r = ${r} cm, t = ${t} cm)`, r, t, unit: 'cm' },
          question: `Volume tabung dengan jari-jari ${r} cm dan tinggi ${t} cm adalah ... (π = 22/7)`,
          ...opt,
          explanation: `V = 22/7 × ${r} × ${r} × ${t} = ${fmtNum(ans)} cm³.`
        };
      }
    }

    // 15. BILANGAN: FLOWCHART OPERASI BILANGAN (PGK KATEGORI)
    ,{
      id: 'BIL_FLOWCHART_CAT', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const addN = pick([3, 5, 7]);
        const multCheck = pick([4, 6]);
        const divN = multCheck === 6 ? 3 : 2;
        const mulEnd = 2;
        return {
          templateId: 'BIL_FLOWCHART_CAT', fingerprint: `MM6_FLOW|${addN}|${multCheck}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
          visual: { type: 'flowchart_op', title: 'Alur Program Operasi Bilangan', addN, multCheck, divN, mulEnd },
          question: `Sebuah program mengikuti alur operasi bilangan bulat di atas. Tentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Jika bilangan yang dimasukkan adalah bilangan ganjil, maka hasil akhirnya juga pasti bilangan ganjil.`, answer: false },
            { text: `Hasil akhir adalah 0 jika bilangan yang dimasukkan adalah 0.`, answer: true },
            { text: `Jika bilangan yang dimasukkan adalah bilangan genap, maka hasil akhirnya merupakan bilangan kelipatan ${mulEnd}.`, answer: true }
          ],
          explanation: `Di langkah terakhir, hasil selalu dikalikan ${mulEnd} sehingga hasilnya PASTI genap/kelipatan ${mulEnd} (Pernyataan 1 Salah, Pernyataan 3 Benar). Untuk masukan 0: 0 + ${addN} = ${addN} (bukan kelipatan ${multCheck}) → ${addN} − ${addN} = 0 → 0 × ${mulEnd} = 0 (Pernyataan 2 Benar).`
        };
      }
    },

    // 16. BILANGAN: FAKTOR PEMBAGI TANPA SISA (PGK MCMA)
    {
      id: 'BIL_FAKTOR_MCMA', topic: 'bilangan', tkaFocus: true, types: ['mcma'],
      build(level) {
        const cases = [
          { total: 150, ok: [25, 30], bad: [20, 40], item: 'karung beras' },
          { total: 120, ok: [24, 30], bad: [18, 25], item: 'paket sembako' },
          { total: 180, ok: [30, 45], bad: [25, 40], item: 'kotak susu' },
          { total: 240, ok: [30, 48], bad: [35, 50], item: 'buku tulis' }
        ];
        const c = pick(cases);
        const raw = [
          { text: `${c.ok[0]} keluarga`, ok: true },
          { text: `${c.ok[1]} keluarga`, ok: true },
          { text: `${c.bad[0]} keluarga`, ok: false },
          { text: `${c.bad[1]} keluarga`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_FAKTOR_MCMA', fingerprint: `MM6_FAKTOR|${c.total}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Pemerintah desa menyediakan ${c.total} ${c.item} bantuan. Seluruhnya harus dibagikan habis tanpa sisa, dan setiap keluarga menerima jumlah utuh yang sama (lebih dari 1).\nPilih SEMUA banyak keluarga yang mungkin menerima bantuan!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Banyak keluarga harus membagi habis ${c.total}: ${c.total} : ${c.ok[0]} = ${c.total / c.ok[0]} dan ${c.total} : ${c.ok[1]} = ${c.total / c.ok[1]} (habis tanpa sisa). Sedangkan ${c.bad[0]} dan ${c.bad[1]} menyisakan pecahan.`
        };
      }
    },

    // 17. BILANGAN: PEMODELAN EKSPRESI KALIMAT MATEMATIKA (PG)
    {
      id: 'BIL_EKSPRESI_PG', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        const skins = [
          { key: 'keripik', bahan: 'kentang', produk: 'bungkus keripik', wadah: 'kardus' },
          { key: 'kopi', bahan: 'biji kopi', produk: 'kemasan kopi', wadah: 'kotak' },
          { key: 'gula', bahan: 'gula aren', produk: 'pak gula', wadah: 'keranjang' }
        ];
        const sk = pick(skins);
        const total = pick([80, 100, 120]), sisa = pick([4, 6, 8]);
        const perKg = pick([5, 6, 8]), perBox = pick([10, 12, 15]);
        const ans = `(${total} − ${sisa}) × ${perKg} : ${perBox}`;
        const opts = shuffle([
          ans,
          `(${total} − ${sisa}) : ${perKg} × ${perBox}`,
          `(${total} + ${sisa}) × ${perKg} : ${perBox}`,
          `${total} − (${sisa} × ${perKg}) : ${perBox}`
        ]);
        return {
          templateId: 'BIL_EKSPRESI_PG', fingerprint: `MM6_EXPR|${sk.key}|${total}|${sisa}|${perKg}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `Sebuah usaha rumahan memiliki 1 karung ${sk.bahan} seberat ${total} kg. Sebagian diolah hingga tersisa ${sisa} kg. Setiap 1 kg ${sk.bahan} menghasilkan ${perKg} ${sk.produk}, dan setiap ${sk.wadah} memuat ${perBox} ${sk.produk}.\nPerhitungan yang tepat untuk menentukan banyak ${sk.wadah} yang dibutuhkan adalah ....`,
          options: opts, answerIndex: opts.indexOf(ans),
          explanation: `Berat yang diolah = (${total} − ${sisa}) kg, banyak ${sk.produk} = (${total} − ${sisa}) × ${perKg}, lalu dibagi kapasitas ${sk.wadah} (${perBox}) → ${ans}.`
        };
      }
    },

    // 18. GEOMETRI: KEWAJARAN UKURAN SEHARI-HARI (PGK MCMA)
    {
      id: 'GEO_WAJAR_UKURAN_MCMA', topic: 'geometri', tkaFocus: true, types: ['mcma'],
      build(level) {
        const goods = [
          'Tinggi tiang bendera di sekolah sekitar 8 meter.',
          'Lebar buku tulis siswa sekitar 20 sentimeter.',
          'Panjang pensil baru sekitar 17 sentimeter.',
          'Tinggi pintu ruang kelas sekitar 2 meter.',
          'Massa satu buah apel segar sekitar 150 gram.'
        ];
        const bads = [
          'Jarak rumah ke sekolah adalah 30 milimeter.',
          'Massa sebuah tas sekolah siswa SD adalah 250 kilogram.',
          'Tinggi meja belajar di kelas adalah 15 kilometer.',
          'Volume segelas air minum adalah 250 liter.'
        ];
        const gPick = shuffle(goods).slice(0, 2);
        const bPick = shuffle(bads).slice(0, 2);
        const sh = shuffle([
          { text: gPick[0], ok: true },
          { text: gPick[1], ok: true },
          { text: bPick[0], ok: false },
          { text: bPick[1], ok: false }
        ]);
        return {
          templateId: 'GEO_WAJAR_UKURAN_MCMA', fingerprint: `MM6_WAJAR|${gPick[0].slice(0,12)}|${bPick[0].slice(0,12)}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'mcma',
          question: 'Manakah hasil pengukuran benda sehari-hari berikut yang MASUK AKAL?\nPilih SEMUA jawaban yang benar!',
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Ukuran yang masuk akal adalah: "${gPick[0]}" dan "${gPick[1]}". Dua pernyataan lain memakai satuan yang jauh terlalu kecil atau terlalu besar.`
        };
      }
    },

    // 19. GEOMETRI: OPTIMASI BATAS BERAT KEMASAN (PGK KATEGORI)
    {
      id: 'GEO_OPTIMASI_BERAT_CAT', topic: 'geometri', tkaFocus: true, types: ['category'],
      build(level) {
        const cases = [
          { maxKg: 10, w1: 800, w2: 1200, w3: 1500, maxN: 12, bad1: 13, bad2: 8 },
          { maxKg: 8, w1: 600, w2: 1000, w3: 1400, maxN: 12, bad1: 13, bad2: 9 },
          { maxKg: 12, w1: 900, w2: 1200, w3: 1500, maxN: 13, bad1: 14, bad2: 10 }
        ];
        const c = pick(cases);
        const maxG = c.maxKg * 1000;
        const maxBest = Math.floor((maxG - c.w2) / c.w1) + 1;
        return {
          templateId: 'GEO_OPTIMASI_BERAT_CAT', fingerprint: `MM6_OPTW|${c.maxKg}|${c.w1}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'category',
          question: `Kerajinan keset memiliki 3 jenis berat: Jenis 1 (${c.w1} g), Jenis 2 (${c.w2} g), dan Jenis 3 (${c.w3} g). Satu kardus harus berisi tepat 2 jenis keset berbeda (minimal 1 dari tiap jenis terpilih) dengan total berat tidak melebihi ${c.maxKg} kg.\nTentukan Benar atau Salah pernyataan mengenai jumlah MAKSIMUM keset dalam 1 kardus!`,
          statements: [
            { text: `Jumlah maksimum keset yang dapat dimasukkan adalah ${maxBest} buah.`, answer: true },
            { text: `Kardus dapat memuat hingga ${maxBest + 1} buah keset tanpa melebihi ${c.maxKg} kg.`, answer: false },
            { text: `Jumlah maksimum yang bisa dicapai hanya ${maxBest - 4} buah keset.`, answer: false }
          ],
          explanation: `${c.maxKg} kg = ${fmtNum(maxG)} g. Agar jumlah maksimum, pilih 2 jenis paling ringan (${c.w1} g dan ${c.w2} g): 1 buah Jenis 2 (${c.w2} g) + ${maxBest - 1} buah Jenis 1 (${(maxBest - 1) * c.w1} g) = ${fmtNum(c.w2 + (maxBest - 1) * c.w1)} g ≤ ${fmtNum(maxG)} g. Total maksimum = ${maxBest} buah.`
        };
      }
    },

    // 20. GEOMETRI: RENTANG SUDUT DINAMIS (PGK MCMA)
    {
      id: 'GEO_RENTANG_SUDUT_MCMA', topic: 'geometri', tkaFocus: true, types: ['mcma'],
      build(level) {
        const a = pick([25, 30, 35, 40]);
        const dbl = a * 2;
        const ok1 = a + rand(8, 16), ok2 = dbl - rand(5, 12);
        const badLow = a - rand(4, 10), badHigh = dbl + rand(5, 15);
        const sh = shuffle([
          { text: `${ok1}°`, ok: true },
          { text: `${ok2}°`, ok: true },
          { text: `${badLow}°`, ok: false },
          { text: `${badHigh}°`, ok: false }
        ]);
        return {
          templateId: 'GEO_RENTANG_SUDUT_MCMA', fingerprint: `MM6_ANG_R|${a}|${ok1}|${ok2}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Sudut bukaan gunting pada posisi A adalah ${a}°. Rani membuka gunting lebih lebar ke posisi B sehingga besar sudut B lebih dari ${a}°, tetapi kurang dari dua kali sudut semula.\nPilih SEMUA besar sudut yang mungkin pada posisi B!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Dua kali sudut semula = 2 × ${a}° = ${dbl}°. Maka sudut B harus berada di antara ${a}° dan ${dbl}°, yaitu ${ok1}° dan ${ok2}°.`
        };
      }
    }

    // =========================================================================
    // ENGINE v5.0 — DETIK-DETIK TKA SD/MI (TRYOUT 1–3 & PREDIKSI 1–3)
    // Dilengkapi Pembahasan Langkah & Cara Bersusun / Porogapit Otomatis
    // =========================================================================

    // 21. BILANGAN: OPERASI HITUNG CAMPURAN KUKABATAKU (PG & MCMA)
    ,{
      id: 'BIL_KUKABATAKU_V5', topic: 'bilangan', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          const base = pick([960, 1053, 1200]);
          const [b, diff] = pick([[240, 12], [240, 20], [324, 18], [360, 12], [360, 18], [360, 20]]);
          const c1 = pick([80, 84, 90]), c2 = c1 - diff;
          const d = pick([10, 12, 15]);
          if (b % diff === 0) {
            const ans1 = base + (b / diff) * d;
            const wrong2 = base + 50;
            const ok3a = pick([48, 60, 72]), ok3b = pick([12, 15, 18]);
            const ans3 = ok3a * ok3b - 120;
            const raw = [
              { text: `${fmtNum(base)} + ${b} : (${c1} − ${c2}) × ${d} = ${fmtNum(ans1)}`, ok: true },
              { text: `${ok3a} × ${ok3b} − 120 = ${fmtNum(ans3)}`, ok: true },
              { text: `(${ok3a} + ${ok3b}) × 10 − 50 = ${fmtNum((ok3a + ok3b) * 10 + 50)}`, ok: false }
            ];
            const sh = shuffle(raw);
            return {
              templateId: 'BIL_KUKABATAKU_V5', fingerprint: `V5_KUKA_MCMA|${base}|${b}|${ok3a}`,
              topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
              question: 'Manakah operasi hitung campuran berikut yang memiliki jawaban BENAR?\nPilih SEMUA jawaban yang benar!',
              options: sh.map(x => x.text),
              answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
              explanation: `Kerjakan tanda kurung dulu, lalu kali/bagi dari kiri, kemudian tambah/kurang.`,
              explanationSteps: [
                `Cek pernyataan 1: kerjakan (${c1} − ${c2}) = ${diff}, lalu ${b} : ${diff} = ${b / diff}, dikali ${d} = ${(b / diff) * d}, ditambah ${fmtNum(base)} = ${fmtNum(ans1)} (Benar).`,
                `Cek pernyataan 2: ${ok3a} × ${ok3b} = ${fmtNum(ok3a * ok3b)}, dikurangi 120 = ${fmtNum(ans3)} (Benar).`,
                `Cek pernyataan 3: (${ok3a} + ${ok3b}) × 10 − 50 = ${fmtNum((ok3a + ok3b) * 10)} − 50 = ${fmtNum((ok3a + ok3b) * 10 - 50)} (Salah).`
              ],
              calcBlocks: [
                { kind: 'div', a: b, b: diff, title: `Porogapit ${b} : ${diff}` },
                { kind: 'mul', a: ok3a, b: ok3b, title: `Perkalian Bersusun ${ok3a} × ${ok3b}` }
              ]
            };
          }
        }
        const c = pick([6, 8, 9, 12, 15]);
        const q = rand(3, 8);
        const b = c * q;
        const a = b + rand(15, 45);
        const d = rand(12, 24), e = pick([4, 5, 6, 8]);
        const prod = d * e;
        const subRes = a - q;
        const ans = subRes + prod;
        const trapLeft = Math.round(((a - b) / c + d) * e);
        const opt = makePgOptions(ans, '', [trapLeft, ans + 10, Math.max(10, ans - 12)]);
        return {
          templateId: 'BIL_KUKABATAKU_V5', fingerprint: `V5_KUKA_PG|${a}|${b}|${c}|${d}|${e}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'pg',
          question: `Hasil dari ${a} − ${b} : ${c} + ${d} × ${e} adalah ....`,
          ...opt,
          explanation: `${a} − ${b} : ${c} + ${d} × ${e} = ${a} − ${q} + ${prod} = ${subRes} + ${prod} = ${ans}.`,
          explanationSteps: [
            `Kerjakan pembagian (${b} : ${c} = ${q}) dan perkalian (${d} × ${e} = ${prod}) terlebih dahulu.`,
            `Lanjutkan pengurangan dan penjumlahan dari sebelah kiri: ${a} − ${q} = ${subRes}, lalu ${subRes} + ${prod} = ${ans}.`
          ],
          calcBlocks: [
            { kind: 'eq', title: 'Operasi Hitung Campuran Bersusun', lhs: `${a} − ${b} : ${c} + ${d} × ${e}`, steps: [`${a} − ${q} + ${prod}`, `${subRes} + ${prod}`, `${ans}`] },
            { kind: 'mul', a: d, b: e, title: `Perkalian Bersusun ${d} × ${e}` }
          ]
        };
      }
    },

    // 22. BILANGAN: MODAL, PENJUALAN & KEUNTUNGAN / BELANJA KEMBALIAN (MCMA / CATEGORY)
    {
      id: 'BIL_MODAL_UNTUNG_V5', topic: 'bilangan', tkaFocus: true, types: ['mcma', 'category'],
      build(level, qType) {
        if (qType === 'category') {
          const p1 = pick([1450, 1500, 1750]), q1 = pick([3, 4]);
          const p2 = pick([7500, 8500, 9000]), q2 = 1;
          const p3 = pick([5250, 6250, 6500]), q3 = 2;
          const t1 = p1 * q1, t2 = p2 * q2, t3 = p3 * q3;
          const without2 = t1 + t3;
          const total = t1 + t2 + t3;
          const pay = Math.ceil((total + 3000) / 10000) * 10000;
          const change = pay - total;
          return {
            templateId: 'BIL_MODAL_UNTUNG_V5', fingerprint: `V5_BELANJA|${p1}|${p2}|${p3}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
            question: `Ibu berbelanja ${q1} ikat bayam (${fmtRp(p1)}/ikat), ${q2} kg cabai (${fmtRp(p2)}/kg), dan ${q3} kg bawang merah (${fmtRp(p3)}/kg). Ibu membayar menggunakan uang ${fmtRp(pay)}.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Harga belanjaan tanpa cabai adalah ${fmtRp(without2)}.`, answer: true },
              { text: `Total seluruh belanjaan adalah ${fmtRp(total)}.`, answer: true },
              { text: `Uang kembalian yang diterima Ibu adalah ${fmtRp(change + 1000)}.`, answer: false }
            ],
            explanation: `Bayam = ${q1}×${fmtRp(p1)} = ${fmtRp(t1)}, bawang = ${q3}×${fmtRp(p3)} = ${fmtRp(t3)}, cabai = ${fmtRp(t2)}. Total = ${fmtRp(total)}. Kembalian = ${fmtRp(change)}.`,
            explanationSteps: [
              `Bayam: ${q1} × ${fmtRp(p1)} = ${fmtRp(t1)}; Bawang: ${q3} × ${fmtRp(p3)} = ${fmtRp(t3)}.`,
              `Tanpa cabai = ${fmtRp(t1)} + ${fmtRp(t3)} = ${fmtRp(without2)} (Pernyataan 1 Benar).`,
              `Total belanja = ${fmtRp(without2)} + ${fmtRp(t2)} = ${fmtRp(total)} (Pernyataan 2 Benar).`,
              `Kembalian = ${fmtRp(pay)} − ${fmtRp(total)} = ${fmtRp(change)} (Pernyataan 3 Salah).`
            ],
            calcBlocks: [
              { kind: 'add', a: without2, b: t2, title: 'Total Seluruh Belanjaan' },
              { kind: 'sub', a: pay, b: total, title: 'Hitung Uang Kembalian' }
            ]
          };
        }
        const qty = pick([12, 15, 18, 20]);
        const price = pick([1250, 1500, 1750, 2250]);
        const sales = qty * price;
        const modal = Math.round(sales * 0.45 / 100) * 100;
        const profit = sales - modal;
        const raw = [
          { text: `Hasil penjualan seluruh pensil adalah ${fmtRp(sales)}.`, ok: true },
          { text: `Keuntungan toko dari penjualan pensil adalah ${fmtRp(profit)}.`, ok: true },
          { text: `Keuntungan toko kurang dari ${fmtRp(Math.max(1000, profit - 2500))}.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_MODAL_UNTUNG_V5', fingerprint: `V5_MODAL|${qty}|${price}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Sebuah toko alat tulis menjual ${qty} pensil dengan harga ${fmtRp(price)} per pensil. Dari hasil penjualan tersebut, sebanyak ${fmtRp(modal)} digunakan untuk modal dan sisanya merupakan keuntungan toko.\nPilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Penjualan = ${qty} × ${fmtRp(price)} = ${fmtRp(sales)}. Keuntungan = ${fmtRp(sales)} − ${fmtRp(modal)} = ${fmtRp(profit)}.`,
          explanationSteps: [
            `Total hasil penjualan = ${qty} × ${fmtRp(price)} = ${fmtRp(sales)}.`,
            `Keuntungan toko = ${fmtRp(sales)} − ${fmtRp(modal)} = ${fmtRp(profit)}.`
          ],
          calcBlocks: [
            { kind: 'mul', a: price, b: qty, title: `Perkalian Bersusun (${price} × ${qty})` },
            { kind: 'sub', a: sales, b: modal, title: `Hitung Keuntungan (${sales} − ${modal})` }
          ]
        };
      }
    },

    // 23. BILANGAN: VARIABEL P, Q, R & OPERASI BERSUSUN (CATEGORY / MCMA)
    {
      id: 'BIL_VARIABEL_PQR_V5', topic: 'bilangan', tkaFocus: true, types: ['category', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          const b = rand(125, 245), c = pick([45, 55, 65]);
          const bc = b * c;
          const a = bc + rand(120, 350);
          const diffAB = a - b;
          const rem = a - bc;
          const raw = [
            { text: `Nilai b adalah ${b}.`, ok: true },
            { text: `Nilai b × c adalah ${fmtNum(bc + 90)}.`, ok: false },
            { text: `Nilai a − b × c adalah ${fmtNum(rem)}.`, ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_VARIABEL_PQR_V5', fingerprint: `V5_VAR_MCMA|${a}|${b}|${c}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
            question: `Diketahui a = ${fmtNum(a)}, a − b = ${fmtNum(diffAB)}, dan c = ${c}.\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `b = ${fmtNum(a)} − ${fmtNum(diffAB)} = ${b}. b × c = ${b} × ${c} = ${fmtNum(bc)}. a − b × c = ${fmtNum(a)} − ${fmtNum(bc)} = ${fmtNum(rem)}.`,
            explanationSteps: [
              `Cari nilai b: b = ${fmtNum(a)} − ${fmtNum(diffAB)} = ${b}.`,
              `Hitung b × c = ${b} × ${c} = ${fmtNum(bc)}.`,
              `Hitung a − (b × c) = ${fmtNum(a)} − ${fmtNum(bc)} = ${fmtNum(rem)}.`
            ],
            calcBlocks: [
              { kind: 'sub', a, b: diffAB, title: 'Mencari Nilai b' },
              { kind: 'mul', a: b, b: c, title: 'Menghitung b × c' },
              { kind: 'sub', a, b: bc, title: 'Menghitung a − (b × c)' }
            ]
          };
        }
        const p = rand(1800, 2900), q = rand(3200, 4600), k = rand(1800, 2500);
        const r = q - k;
        const sumPQ = p + q;
        const ans = sumPQ - r;
        return {
          templateId: 'BIL_VARIABEL_PQR_V5', fingerprint: `V5_VAR_CAT|${p}|${q}|${k}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
          question: `Diketahui p = ${fmtNum(p)}, q = ${fmtNum(q)}, dan r = q − ${fmtNum(k)}.\nTentukan Benar atau Salah untuk setiap pernyataan berikut!`,
          statements: [
            { text: `Nilai r adalah ${fmtNum(r)}.`, answer: true },
            { text: `Nilai p + q − r adalah ${fmtNum(ans)}.`, answer: true },
            { text: `Nilai (p + q) − r tidak sama dengan p + (q − r).`, answer: false }
          ],
          explanation: `r = ${fmtNum(q)} − ${fmtNum(k)} = ${fmtNum(r)}. p + q − r = ${fmtNum(sumPQ)} − ${fmtNum(r)} = ${fmtNum(ans)}. Sifat pengelompokan (p+q)−r = p+(q−r) selalu SAMA.`,
          explanationSteps: [
            `Hitung r = ${fmtNum(q)} − ${fmtNum(k)} = ${fmtNum(r)} (Pernyataan 1 Benar).`,
            `Hitung p + q = ${fmtNum(p)} + ${fmtNum(q)} = ${fmtNum(sumPQ)}, lalu ${fmtNum(sumPQ)} − ${fmtNum(r)} = ${fmtNum(ans)} (Pernyataan 2 Benar).`,
            `Pada penjumlahan dan pengurangan, (p + q) − r selalu SAMA dengan p + (q − r) (Pernyataan 3 Salah).`
          ],
          calcBlocks: [
            { kind: 'sub', a: q, b: k, title: 'Mencari Nilai r' },
            { kind: 'add', a: p, b: q, title: 'Menghitung p + q' },
            { kind: 'sub', a: sumPQ, b: r, title: 'Menghitung (p + q) − r' }
          ]
        };
      }
    },

    // 24. BILANGAN: STOK MASUK, TERJUAL & RUSAK (MCMA / CATEGORY BERSUSUN)
    {
      id: 'BIL_STOK_MASUK_KELUAR_V5', topic: 'bilangan', tkaFocus: true, types: ['mcma', 'category'],
      build(level, qType) {
        const skins = [
          { key: 'telur', obj: 'butir telur', v1: 'sisa kemarin', v2: 'bertelur hari ini', v3: 'terjual', v4: 'rusak saat disimpan' },
          { key: 'roti', obj: 'buah roti', v1: 'stok pagi', v2: 'produksi siang', v3: 'terjual', v4: 'cacat kemasan' },
          { key: 'jeruk', obj: 'kg jeruk', v1: 'stok awal', v2: 'kiriman baru', v3: 'terjual', v4: 'busuk disortir' }
        ];
        const sk = pick(skins);
        const s0 = rand(350, 750), add = rand(1200, 2200), sold = rand(800, 1300), dmg = rand(65, 165);
        const beforeSell = s0 + add;
        const afterSell = beforeSell - sold;
        const good = afterSell - dmg;
        if (qType === 'category') {
          return {
            templateId: 'BIL_STOK_MASUK_KELUAR_V5', fingerprint: `V5_STOK_CAT|${sk.key}|${s0}|${add}|${sold}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
            question: `Seorang pedagang memiliki ${fmtNum(s0)} ${sk.obj} (${sk.v1}). Hari ini bertambah ${fmtNum(add)} ${sk.obj} (${sk.v2}) dan ${fmtNum(sold)} ${sk.obj} telah ${sk.v3}. Dari sisanya, terdapat ${dmg} ${sk.obj} yang ${sk.v4}.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Banyak ${sk.obj} sebelum terjual adalah ${fmtNum(beforeSell + 10)}.`, answer: false },
              { text: `Sisa ${sk.obj} setelah terjual adalah ${fmtNum(afterSell)}.`, answer: true },
              { text: `Banyak ${sk.obj} yang masih baik adalah ${fmtNum(good)}.`, answer: true }
            ],
            explanation: `Sebelum terjual = ${fmtNum(s0)} + ${fmtNum(add)} = ${fmtNum(beforeSell)}. Setelah terjual = ${fmtNum(afterSell)}. Masih baik = ${fmtNum(afterSell)} − ${dmg} = ${fmtNum(good)}.`,
            explanationSteps: [
              `Total sebelum terjual = ${fmtNum(s0)} + ${fmtNum(add)} = ${fmtNum(beforeSell)} (Pernyataan 1 Salah).`,
              `Sisa setelah terjual = ${fmtNum(beforeSell)} − ${fmtNum(sold)} = ${fmtNum(afterSell)} (Pernyataan 2 Benar).`,
              `Kondisi baik = ${fmtNum(afterSell)} − ${dmg} = ${fmtNum(good)} (Pernyataan 3 Benar).`
            ],
            calcBlocks: [
              { kind: 'add', a: s0, b: add, title: 'Jumlah Sebelum Terjual' },
              { kind: 'sub', a: beforeSell, b: sold, title: 'Sisa Setelah Terjual' },
              { kind: 'sub', a: afterSell, b: dmg, title: 'Sisa Kondisi Baik' }
            ]
          };
        }
        const raw = [
          { text: `Total persediaan sebelum penjualan adalah ${fmtNum(beforeSell)} ${sk.obj}.`, ok: true },
          { text: `Persediaan setelah penjualan adalah ${fmtNum(afterSell)} ${sk.obj}.`, ok: true },
          { text: `Sisa kondisi baik setelah disortir adalah ${fmtNum(good + 50)} ${sk.obj}.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_STOK_MASUK_KELUAR_V5', fingerprint: `V5_STOK_MCMA|${sk.key}|${s0}|${add}|${sold}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Seorang pedagang memiliki ${fmtNum(s0)} ${sk.obj} (${sk.v1}), menerima tambahan ${fmtNum(add)} ${sk.obj}, menjual ${fmtNum(sold)} ${sk.obj}, lalu menyortir ${dmg} ${sk.obj} yang ${sk.v4}.\nPilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Total awal = ${fmtNum(beforeSell)}, sisa setelah terjual = ${fmtNum(afterSell)}, sisa kondisi baik = ${fmtNum(good)}.`,
          calcBlocks: [
            { kind: 'add', a: s0, b: add, title: 'Total Persediaan' },
            { kind: 'sub', a: beforeSell, b: sold, title: 'Sisa Setelah Penjualan' }
          ]
        };
      }
    },

    // 25. BILANGAN: PENYEDERHANAAN PECAHAN KE CAMPURAN / DESIMAL (PG)
    {
      id: 'BIL_SEDERHANA_PECAHAN_V5', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        const cases = [
          { num: 56, den: 36, g: 4, sNum: 14, sDen: 9, ans: '1 [[5||9]]', bad: ['1 [[1||2]]', '1 [[4||9]]', '1 [[2||3]]'] },
          { num: 156, den: 60, g: 12, sNum: 13, sDen: 5, ans: '2 [[3||5]]', bad: ['2 [[4||15]]', '2 [[2||5]]', '2 [[1||5]]'] },
          { num: 72, den: 108, g: 36, sNum: 2, sDen: 3, ans: '[[2||3]]', bad: ['[[2||5]]', '[[3||4]]', '[[3||5]]'] },
          { num: 84, den: 48, g: 12, sNum: 7, sDen: 4, ans: '1 [[3||4]]', bad: ['1 [[1||2]]', '1 [[2||3]]', '1 [[5||6]]'] },
          { num: 135, den: 60, g: 15, sNum: 9, sDen: 4, ans: '2 [[1||4]]', bad: ['2 [[1||5]]', '2 [[3||4]]', '2 [[1||2]]'] }
        ];
        const c = pick(cases);
        const opts = shuffle([c.ans, ...c.bad]);
        return {
          templateId: 'BIL_SEDERHANA_PECAHAN_V5', fingerprint: `V5_SIMP|${c.num}|${c.den}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'pg',
          question: `Bentuk pecahan paling sederhana dari [[${c.num}||${c.den}]] adalah ....`,
          options: opts, answerIndex: opts.indexOf(c.ans),
          explanation: `FPB(${c.num}, ${c.den}) = ${c.g}. Bagi pembilang dan penyebut dengan ${c.g} → [[${c.sNum}||${c.sDen}]] = ${c.ans}.`,
          explanationSteps: [
            `Cari FPB dari ${c.num} dan ${c.den}, yaitu ${c.g}.`,
            `Bagi pembilang dan penyebut dengan ${c.g}: [[${c.num} : ${c.g}||${c.den} : ${c.g}]] = [[${c.sNum}||${c.sDen}]].`,
            c.sNum > c.sDen ? `Ubah ke pecahan campuran: ${c.sNum} : ${c.sDen} = ${Math.floor(c.sNum / c.sDen)} sisa ${c.sNum % c.sDen} → ${c.ans}.` : `Bentuk paling sederhana adalah ${c.ans}.`
          ],
          calcBlocks: c.num >= c.g ? [{ kind: 'div', a: c.num, b: c.g, title: `Bagi Pembilang dengan FPB (${c.num} : ${c.g})` }] : []
        };
      }
    },

    // 26. BILANGAN: URUTAN & PERBANDINGAN 5 PECAHAN CAMPUR (PG & MCMA)
    {
      id: 'BIL_URUT_5_PECAHAN_V5', topic: 'bilangan', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        const sets = [
          {
            key: 'tangki', ctx: 'volume air pada 5 tangki',
            items: [
              { name: 'Tangki A', lbl: '[[3||8]]', val: 0.375 },
              { name: 'Tangki D', lbl: '[[11||30]]', val: 0.367 },
              { name: 'Tangki B', lbl: '[[13||40]]', val: 0.325 },
              { name: 'Tangki C', lbl: '32,2%', val: 0.322 },
              { name: 'Tangki E', lbl: '0,315', val: 0.315 }
            ]
          },
          {
            key: 'beras', ctx: 'berat beras yang dibeli 5 warga',
            items: [
              { name: 'Budi', lbl: '3 [[2||3]] kg', val: 3.667 },
              { name: 'Andi', lbl: '3,6 kg', val: 3.600 },
              { name: 'Citra', lbl: '355%', val: 3.550 },
              { name: 'Dedi', lbl: '[[20||6]] kg', val: 3.333 },
              { name: 'Evi', lbl: '[[13||4]] kg', val: 3.250 }
            ]
          }
        ];
        const s = pick(sets);
        const sortedDesc = s.items; // already sorted largest -> smallest
        if (qType === 'mcma') {
          const raw = [
            { text: `${sortedDesc[0].name} memiliki nilai paling besar (${sortedDesc[0].lbl}).`, ok: true },
            { text: `${sortedDesc[2].name} lebih besar daripada ${sortedDesc[3].name}.`, ok: true },
            { text: `${sortedDesc[4].name} memiliki nilai paling besar.`, ok: false }
          ];
          const sh = shuffle(raw);
          const listTxt = shuffle(sortedDesc).map(x => `${x.name} = ${x.lbl}`).join(', ');
          return {
            templateId: 'BIL_URUT_5_PECAHAN_V5', fingerprint: `V5_URUT_MCMA|${s.key}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
            question: `Diketahui data ${s.ctx}: ${listTxt}.\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Ubah semua ke desimal 3 angka di belakang koma: ${sortedDesc.map(x => `${x.name} (${String(x.val).replace('.', ',')})`).join(' > ')}.`,
            explanationSteps: [
              `Ubah setiap bentuk ke desimal agar mudah dibandingkan:`,
              ...sortedDesc.map(x => `${x.name}: ${x.lbl} ≈ ${String(x.val).replace('.', ',')}`),
              `Urutan dari terbesar: ${sortedDesc.map(x => x.name).join(' > ')}.`
            ]
          };
        }
        const asc = [...sortedDesc].reverse();
        const ansStr = asc.map(x => x.lbl).join('; ');
        const w1 = [asc[1], asc[0], asc[2], asc[3], asc[4]].map(x => x.lbl).join('; ');
        const w2 = [asc[0], asc[2], asc[1], asc[3], asc[4]].map(x => x.lbl).join('; ');
        const w3 = sortedDesc.map(x => x.lbl).join('; ');
        const opts = shuffle([ansStr, w1, w2, w3]);
        return {
          templateId: 'BIL_URUT_5_PECAHAN_V5', fingerprint: `V5_URUT_PG|${s.key}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `Urutan pecahan berikut mulai dari yang TERKECIL hingga terbesar adalah ....`,
          options: opts, answerIndex: opts.indexOf(ansStr),
          explanation: `Ubah semua ke desimal: ${asc.map(x => `${x.lbl} (${String(x.val).replace('.', ',')})`).join(' < ')}.`,
          explanationSteps: [
            `Ubah semua bentuk ke desimal: ${asc.map(x => `${x.lbl} ≈ ${String(x.val).replace('.', ',')}`).join(', ')}.`,
            `Urutkan dari nilai terkecil: ${ansStr}.`
          ]
        };
      }
    },

    // 27. BILANGAN: ALOKASI GAJI & HITUNG MUNDUR PECAHAN/PERSEN (CATEGORY)
    {
      id: 'BIL_ALOKASI_GAJI_MUNDUR_V5', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const isBackward = Math.random() < 0.5;
        if (isBackward) {
          // Tryout 3 No. 6 style: hitung mundur dari tabungan ke gaji ayah
          const gajiAyah = pick([4000000, 5000000, 6000000]);
          const diterimaIbu = (3 * gajiAyah) / 5;
          const pctPakai = 60;
          const pctTabung = 40;
          const pakai = (diterimaIbu * pctPakai) / 100;
          const tabung = diterimaIbu - pakai;
          return {
            templateId: 'BIL_ALOKASI_GAJI_MUNDUR_V5', fingerprint: `V5_GAJI_REV|${gajiAyah}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            question: `Setiap bulan, Ibu menerima uang sebanyak [[3||5]] dari gaji Ayah. Dari uang yang diterima tersebut, sebanyak ${pctPakai}% digunakan untuk keperluan sehari-hari dan sisanya ditabung. Uang yang ditabung Ibu sebesar ${fmtRp(tabung)}.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Uang yang diterima Ibu setiap bulan sebesar ${fmtRp(diterimaIbu)}.`, answer: true },
              { text: `Gaji Ayah sebesar ${fmtRp(gajiAyah - 500000)}.`, answer: false },
              { text: `Uang yang digunakan untuk kebutuhan sehari-hari sebesar ${fmtRp(pakai)}.`, answer: true }
            ],
            explanation: `Tabungan = 100% − ${pctPakai}% = ${pctTabung}% = ${fmtRp(tabung)} → uang Ibu = ${fmtRp(diterimaIbu)}, dipakai = ${fmtRp(pakai)}, gaji Ayah = [[5||3]] × ${fmtRp(diterimaIbu)} = ${fmtRp(gajiAyah)}.`,
            explanationSteps: [
              `Persen tabungan = 100% − ${pctPakai}% = ${pctTabung}% = ${fmtRp(tabung)}.`,
              `Uang diterima Ibu (100%) = [[100||${pctTabung}]] × ${fmtRp(tabung)} = ${fmtRp(diterimaIbu)} (Pernyataan 1 Benar).`,
              `Kebutuhan sehari-hari = ${fmtRp(diterimaIbu)} − ${fmtRp(tabung)} = ${fmtRp(pakai)} (Pernyataan 3 Benar).`,
              `Gaji Ayah = [[5||3]] × ${fmtRp(diterimaIbu)} = ${fmtRp(gajiAyah)} (Pernyataan 2 Salah).`
            ]
          };
        }
        // Tryout 1 No. 6 style: alokasi gaji bulanan
        const gaji = pick([4000000, 5000000, 6000000, 8000000]);
        const sedekah = gaji * 0.05;
        const pend = gaji * 0.25;
        const harian = gaji * 0.40;
        const tabung = gaji * 0.30;
        const pendHarian = pend + harian;
        return {
          templateId: 'BIL_ALOKASI_GAJI_MUNDUR_V5', fingerprint: `V5_GAJI_FWD|${gaji}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
          question: `Pak Harno menerima gaji bulanan sebesar ${fmtRp(gaji)}. Sebanyak 0,05 bagian disedekahkan, [[1||4]] bagian untuk biaya pendidikan, 40% untuk kebutuhan sehari-hari, dan sisanya ditabung.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Gaji Pak Harno yang ditabung adalah [[3||10]] bagian.`, answer: true },
            { text: `Bagian gaji untuk pendidikan dan kebutuhan sehari-hari sebesar ${fmtRp(pendHarian)}.`, answer: true },
            { text: `Bagian gaji yang ditabung sebesar ${fmtRp(tabung + 250000)}.`, answer: false }
          ],
          explanation: `Sedekah 5% + pendidikan 25% + harian 40% = 70%. Sisa tabungan = 30% = [[3||10]] bagian = ${fmtRp(tabung)}. Pendidikan + harian = 65% = ${fmtRp(pendHarian)}.`,
          explanationSteps: [
            `Ubah semua ke persen: 0,05 = 5%, [[1||4]] = 25%, kebutuhan harian = 40%.`,
            `Sisa ditabung = 100% − (5% + 25% + 40%) = 30% = [[3||10]] bagian (Pernyataan 1 Benar).`,
            `Pendidikan + harian = 65% × ${fmtRp(gaji)} = ${fmtRp(pendHarian)} (Pernyataan 2 Benar).`,
            `Nominal tabungan = 30% × ${fmtRp(gaji)} = ${fmtRp(tabung)} (Pernyataan 3 Salah).`
          ]
        };
      }
    },

    // 28. BILANGAN: PERBANDINGAN BERTINGKAT HARGA 3 BARANG (CATEGORY)
    {
      id: 'BIL_HARGA_BERTINGKAT_V5', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const tp = pick([20000, 25000, 30000]);
        const duaTp = tp * 2;
        const buku = (2 * tp) / 5;
        const bolpoin = (3 * buku) / 10;
        const beliBuku = 4, beliBolpoin = pick([5, 6, 7]);
        const total = tp + beliBuku * buku + beliBolpoin * bolpoin;
        return {
          templateId: 'BIL_HARGA_BERTINGKAT_V5', fingerprint: `V5_BERTINGKAT|${tp}|${beliBolpoin}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
          question: `Harga 1 bolpoin adalah [[3||10]] harga buku tulis, dan harga 1 buku tulis adalah [[2||5]] harga tempat pensil. Diketahui harga 2 tempat pensil adalah ${fmtRp(duaTp)}. Raisa membeli 1 tempat pensil, ${beliBuku} buku tulis, dan beberapa bolpoin dengan total belanja ${fmtRp(total)}.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Harga 1 buku tulis adalah ${fmtRp(buku + 5000)}.`, answer: false },
            { text: `Harga 1 bolpoin adalah ${fmtRp(bolpoin)}.`, answer: true },
            { text: `Banyak bolpoin yang dibeli Raisa adalah ${beliBolpoin} buah.`, answer: true }
          ],
          explanation: `1 tempat pensil = ${fmtRp(tp)}, 1 buku = [[2||5]]×${fmtRp(tp)} = ${fmtRp(buku)}, 1 bolpoin = [[3||10]]×${fmtRp(buku)} = ${fmtRp(bolpoin)}. Sisa uang untuk bolpoin = ${fmtRp(total - tp - beliBuku * buku)} : ${fmtRp(bolpoin)} = ${beliBolpoin} buah.`,
          explanationSteps: [
            `Harga 1 tempat pensil = ${fmtRp(duaTp)} : 2 = ${fmtRp(tp)}.`,
            `Harga 1 buku tulis = [[2||5]] × ${fmtRp(tp)} = ${fmtRp(buku)} (Pernyataan 1 Salah).`,
            `Harga 1 bolpoin = [[3||10]] × ${fmtRp(buku)} = ${fmtRp(bolpoin)} (Pernyataan 2 Benar).`,
            `Uang untuk bolpoin = ${fmtRp(total)} − (${fmtRp(tp)} + ${beliBuku}×${fmtRp(buku)}) = ${fmtRp(beliBolpoin * bolpoin)} → ${beliBolpoin} buah (Pernyataan 3 Benar).`
          ],
          calcBlocks: [
            { kind: 'sub', a: total, b: tp + beliBuku * buku, title: 'Sisa Biaya untuk Bolpoin' },
            { kind: 'div', a: beliBolpoin * bolpoin, b: bolpoin, title: 'Porogapit Banyak Bolpoin' }
          ]
        };
      }
    },

    // 29. BILANGAN: KPK TANGGAL LINTAS BULAN & KATEGORI YA/TIDAK (MCMA / CATEGORY)
    {
      id: 'BIL_KPK_TANGGAL_V5', topic: 'bilangan', tkaFocus: true, types: ['category', 'mcma'],
      build(level, qType) {
        if (qType === 'category') {
          // Prediksi 3 No. 8 style (Ya / Tidak)
          const a = 5, b = 8, c = 10;
          const k3 = 40; // KPK(5, 8, 10)
          const kAC = 10; // KPK(5, 10)
          return {
            templateId: 'BIL_KPK_TANGGAL_V5', fingerprint: 'V5_KPK_YT_5_8_10',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            trueLabel: 'Ya', falseLabel: 'Tidak',
            question: 'Sebuah toko dikunjungi penjual roti tiap 5 hari, penjual telur tiap 8 hari, dan penjual gas tiap 10 hari. Pada 2 Agustus 2025 ketiga penjual berkunjung bersama-sama.\nTentukan Ya atau Tidak untuk setiap pertanyaan berikut!',
            statements: [
              { text: 'Apakah pada bulan Agustus penjual telur berkunjung ke toko sebanyak 4 kali?', answer: true },
              { text: 'Apakah pada 12 Agustus penjual roti dan penjual gas mengunjungi toko bersama-sama?', answer: true },
              { text: 'Apakah ketiga penjual tersebut mengunjungi toko bersama-sama tiap 30 hari?', answer: false }
            ],
            explanation: `Penjual telur (tiap 8 hari): 2, 10, 18, 26 Agustus = 4 kali (Ya). KPK(5,10) = 10 hari → 2 + 10 = 12 Agustus (Ya). KPK(5,8,10) = 40 hari, bukan 30 hari (Tidak).`,
            explanationSteps: [
              `Jadwal penjual telur di Agustus (31 hari): tgl 2, 10, 18, dan 26 Agustus → total 4 kali (Ya).`,
              `Penjual roti (5) & gas (10): KPK(5, 10) = 10 hari → 2 + 10 = 12 Agustus (Ya).`,
              `Ketiga penjual: KPK(5, 8, 10) = 40 hari, bukan 30 hari (Tidak).`
            ]
          };
        }
        const pairs = [
          { a: 4, b: 5, k: 20, start: 1, d1: '21 Agustus 2025', d2: '10 September 2025', bad: '9 September 2025' },
          { a: 3, b: 4, k: 12, start: 2, d1: '14 Agustus 2025', d2: '26 Agustus 2025', bad: '12 Agustus 2025' },
          { a: 3, b: 5, c: 6, k: 30, start: 1, d1: '31 Agustus 2025', d2: '30 September 2025', bad: '30 Agustus 2025' }
        ];
        const p = pick(pairs);
        const desc = p.c ? `tiap ${p.a} hari, ${p.b} hari, dan ${p.c} hari` : `tiap ${p.a} hari dan ${p.b} hari`;
        const raw = [
          { text: `Pada ${p.d1}.`, ok: true },
          { text: `Pada ${p.d2}.`, ok: true },
          { text: `Pada ${p.bad}.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_KPK_TANGGAL_V5', fingerprint: `V5_KPK_TGL|${p.k}|${p.start}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          question: `Jadwal kunjungan pemasok barang berlangsung ${desc}. Pada ${p.start} Agustus 2025 mereka berkunjung bersama-sama (Agustus memiliki 31 hari).\nKapan mereka akan berkunjung bersama-sama lagi? Pilih SEMUA jawaban yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `KPK = ${p.k} hari. Mulai ${p.start} Agustus + ${p.k} hari = ${p.d1}, ditambah ${p.k} hari lagi = ${p.d2}.`,
          explanationSteps: [
            `Cari KPK jadwal: KPK = ${p.k} hari.`,
            `Pertemuan berikutnya: ${p.start} Agustus + ${p.k} hari = ${p.d1}.`,
            `Pertemuan selanjutnya (+${p.k} hari, ingat Agustus ada 31 hari) = ${p.d2}.`
          ]
        };
      }
    },

    // 30. GEOMETRI: SIFAT BANGUN DATAR (PG & MCMA)
    {
      id: 'GEO_SIFAT_BANGUN_DATAR_V5', topic: 'geometri', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          const raw = [
            { text: 'Persegi', ok: true },
            { text: 'Belah ketupat', ok: true },
            { text: 'Layang-layang', ok: false },
            { text: 'Persegi panjang', ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'GEO_SIFAT_BANGUN_DATAR_V5', fingerprint: 'V5_SIFAT_MCMA_1',
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'mcma',
            question: 'Perhatikan sifat-sifat bangun datar berikut:\n(i) Mempunyai empat sisi sama panjang.\n(ii) Kedua diagonalnya berpotongan tegak lurus.\nBangun datar mana saja yang memiliki KEDUA sifat tersebut? Pilih SEMUA jawaban yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Hanya Persegi dan Belah Ketupat yang memiliki empat sisi sama panjang sekaligus diagonal saling tegak lurus.'
          };
        }
        const shapes = [
          { key: 'jajar', name: 'Jajargenjang', props: ['Mempunyai empat sisi.', 'Sisi yang berhadapan sejajar dan sama panjang.', 'Sudut yang berhadapan sama besar.', 'Kedua diagonal tidak sama panjang dan tidak tegak lurus.'], wrongs: ['Persegi', 'Belah ketupat', 'Layang-layang'] },
          { key: 'layang', name: 'Layang-layang', props: ['Mempunyai dua pasang sisi berdekatan sama panjang.', 'Kedua diagonalnya saling berpotongan tegak lurus.', 'Memiliki tepat satu simetri lipat.', 'Memiliki sepasang sudut berhadapan sama besar.'], wrongs: ['Persegi panjang', 'Jajargenjang', 'Trapesium siku-siku'] },
          { key: 'trapsama', name: 'Trapesium sama kaki', props: ['Mempunyai tepat sepasang sisi sejajar.', 'Mempunyai dua pasang sudut berdekatan sama besar.', 'Memiliki tepat satu simetri lipat.', 'Kedua diagonalnya sama panjang.'], wrongs: ['Jajargenjang', 'Belah ketupat', 'Persegi'] },
          { key: 'pp', name: 'Persegi panjang', props: ['Mempunyai dua pasang sisi sejajar dan sama panjang.', 'Keempat sudutnya siku-siku (90°).', 'Mempunyai dua diagonal sama panjang (tidak tegak lurus).', 'Mempunyai dua simetri lipat.'], wrongs: ['Belah ketupat', 'Layang-layang', 'Trapesium'] }
        ];
        const sh = pick(shapes);
        const opts = shuffle([sh.name, ...sh.wrongs]);
        return {
          templateId: 'GEO_SIFAT_BANGUN_DATAR_V5', fingerprint: `V5_SIFAT_PG|${sh.key}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'pg',
          question: `Sebuah bangun datar memiliki sifat-sifat berikut:\n${sh.props.map((p, i) => `(${i+1}) ${p}`).join('\n')}\nBangun datar tersebut adalah ....`,
          options: opts, answerIndex: opts.indexOf(sh.name),
          explanation: `Gabungan keempat sifat tersebut adalah ciri khas bangun datar ${sh.name}.`
        };
      }
    },

    // 31. GEOMETRI: KONVERSI SATUAN CAMPURAN (PANJANG / VOLUME / BERAT / WAKTU)
    {
      id: 'GEO_KONVERSI_CAMPURAN_V5', topic: 'geometri', tkaFocus: true, types: ['pg', 'category'],
      build(level, qType) {
        const mode = qType === 'category'
          ? 'volume'
          : (qType === 'pg' ? pick(['panjang', 'berat', 'waktu']) : pick(['panjang', 'volume', 'berat', 'waktu']));
        if (mode === 'panjang') {
          const m = pick([2.5, 3.2, 4.5]), cm = pick([18, 25, 40]), mm = pick([600, 800, 900]);
          const v1 = Math.round(m * 100), v3 = mm / 10;
          const step1 = v1 - cm, ans = step1 + v3;
          const opt = makePgOptions(ans, 'cm', [v1 - cm - v3, ans + 100, Math.max(20, ans - 70)]);
          return {
            templateId: 'GEO_KONVERSI_CAMPURAN_V5', fingerprint: `V5_KONV_P|${m}|${cm}|${mm}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
            question: `Hasil dari ${String(m).replace('.', ',')} m − ${cm} cm + ${mm} mm adalah ....`,
            ...opt,
            explanation: `Ubah semua ke cm: ${v1} cm − ${cm} cm + ${v3} cm = ${ans} cm.`,
            explanationSteps: [
              `Samakan semua satuan ke cm: ${String(m).replace('.', ',')} m = ${v1} cm; ${mm} mm = ${v3} cm.`,
              `Hitung dari kiri: ${v1} − ${cm} = ${step1}, lalu ${step1} + ${v3} = ${ans} cm.`
            ],
            calcBlocks: [
              { kind: 'sub', a: v1, b: cm, title: 'Langkah 1: Pengurangan Bersusun' },
              { kind: 'add', a: step1, b: v3, title: 'Langkah 2: Penjumlahan Bersusun' }
            ]
          };
        }
        if (mode === 'volume') {
          const daL = pick([2.4, 2.6, 3.5]), cm3 = pick([12000, 15000, 18000]);
          const awalL = Math.round(daL * 10), sisaL = cm3 / 1000, pakaiL = awalL - sisaL;
          return {
            templateId: 'GEO_KONVERSI_CAMPURAN_V5', fingerprint: `V5_KONV_V|${daL}|${cm3}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'category',
            question: `Semula tangki mobil berisi bensin ${String(daL).replace('.', ',')} daL. Setelah perjalanan, bensin di tangki tersisa ${fmtNum(cm3)} cm³.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Volume bensin semula adalah ${awalL} liter.`, answer: true },
              { text: `Volume bensin yang masih tersisa adalah ${sisaL} liter.`, answer: true },
              { text: `Volume bensin yang digunakan dalam perjalanan adalah ${pakaiL - 2} liter.`, answer: false }
            ],
            explanation: `1 daL = 10 liter → ${awalL} liter. 1.000 cm³ = 1 liter → ${sisaL} liter. Terpakai = ${awalL} − ${sisaL} = ${pakaiL} liter.`,
            explanationSteps: [
              `Volume semula = ${String(daL).replace('.', ',')} daL × 10 = ${awalL} liter (Pernyataan 1 Benar).`,
              `Volume tersisa = ${fmtNum(cm3)} cm³ : 1.000 = ${sisaL} liter (Pernyataan 2 Benar).`,
              `Volume terpakai = ${awalL} − ${sisaL} = ${pakaiL} liter (Pernyataan 3 Salah).`
            ],
            calcBlocks: [{ kind: 'sub', a: awalL, b: sisaL, title: 'Volume Bensin Terpakai (Liter)' }]
          };
        }
        if (mode === 'berat') {
          const kw = pick([1.4, 1.8, 2.5]), dag = pick([4000, 6000, 8000]), hg = pick([150, 250, 350]);
          const v1 = Math.round(kw * 100), v2 = dag / 100, v3 = hg / 10;
          const step1 = v1 - v2, ans = step1 + v3;
          const opt = makePgOptions(ans, 'kg', [v1 + v2 - v3, ans + 20, Math.max(10, ans - 25)]);
          return {
            templateId: 'GEO_KONVERSI_CAMPURAN_V5', fingerprint: `V5_KONV_B|${kw}|${dag}|${hg}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
            question: `Hasil dari ${String(kw).replace('.', ',')} kuintal − ${fmtNum(dag)} dag + ${hg} hg adalah ....`,
            ...opt,
            explanation: `Ubah ke kg: ${v1} kg − ${v2} kg + ${v3} kg = ${ans} kg.`,
            explanationSteps: [
              `Konversi ke kg: 1 kuintal = 100 kg (${v1} kg); 100 dag = 1 kg (${v2} kg); 10 hg = 1 kg (${v3} kg).`,
              `Hitung dari kiri: ${v1} − ${v2} = ${step1}, lalu ${step1} + ${v3} = ${ans} kg.`
            ],
            calcBlocks: [
              { kind: 'sub', a: v1, b: v2, title: 'Langkah 1: Pengurangan Bersusun' },
              { kind: 'add', a: step1, b: v3, title: 'Langkah 2: Penjumlahan Bersusun' }
            ]
          };
        }
        // Waktu: abad, windu, bulan -> tahun (Prediksi 1 No. 15)
        const abadNum = pick([1.25, 1.5]), winduNum = pick([2.5, 3]), bln = pick([60, 120]);
        const th1 = Math.round(abadNum * 100), th2 = Math.round(winduNum * 8), th3 = bln / 12;
        const ans = th1 - th2 - th3;
        const abadLbl = abadNum === 1.25 ? '1 [[1||4]]' : '1 [[1||2]]';
        const winduLbl = winduNum === 2.5 ? '2 [[1||2]]' : '3';
        const opt = makePgOptions(ans, 'tahun', [ans - 5, ans + 5, ans + 10]);
        return {
          templateId: 'GEO_KONVERSI_CAMPURAN_V5', fingerprint: `V5_KONV_W|${th1}|${th2}|${th3}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `Hasil dari ${abadLbl} abad − ${winduLbl} windu − ${bln} bulan adalah ....`,
          ...opt,
          explanation: `1 abad = 100 tahun (${th1}), 1 windu = 8 tahun (${th2}), 12 bulan = 1 tahun (${th3}). Hasil = ${th1} − ${th2} − ${th3} = ${ans} tahun.`,
          explanationSteps: [
            `Ubah semua ke tahun: ${abadLbl} abad = ${th1} tahun; ${winduLbl} windu = ${th2} tahun; ${bln} bulan = ${th3} tahun.`,
            `Hitung bersusun: ${th1} − ${th2} = ${th1 - th2}, lalu ${th1 - th2} − ${th3} = ${ans} tahun.`
          ],
          calcBlocks: [
            { kind: 'sub', a: th1, b: th2, title: 'Langkah 1' },
            { kind: 'sub', a: th1 - th2, b: th3, title: 'Langkah 2' }
          ]
        };
      }
    },

    // 32. GEOMETRI: WAKTU MENYUSUL & TABEL PERBANDINGAN WAKTU TIBA (PG / MCMA)
    {
      id: 'GEO_MENYUSUL_WAKTU_TIBA_V5', topic: 'geometri', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          // Prediksi 1 No. 16 style: 3 karyawan berangkat sama, bandingkan waktu tiba
          const rows = [
            ['Pak Vito', '45 km/jam', '18 km'],  // 18/45 = 0.4 jam = 24 menit
            ['Pak Haris', '58 km/jam', '29 km'], // 29/58 = 0.5 jam = 30 menit
            ['Pak Dodi', '60 km/jam', '20 km']   // 20/60 = 1/3 jam = 20 menit
          ];
          const raw = [
            { text: 'Pak Vito akan tiba lebih dahulu daripada Pak Dodi.', ok: false },
            { text: 'Pak Vito akan tiba lebih dahulu daripada Pak Haris.', ok: true },
            { text: 'Pak Dodi akan tiba lebih dahulu daripada Pak Haris.', ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'GEO_MENYUSUL_WAKTU_TIBA_V5', fingerprint: 'V5_TIBA_3ORANG',
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'mcma',
            visual: { type: 'freq_table', title: 'Data Kecepatan & Jarak ke Kantor', headers: ['Nama', 'Kecepatan', 'Jarak'], rows },
            question: 'Jika ketiganya berangkat pada waktu yang sama, bagaimana perbandingan waktu tiba mereka di kantor?\nPilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Waktu = Jarak : Kecepatan. Pak Dodi = 20/60 jam = 20 menit (tercepat); Pak Vito = 18/45 jam = 24 menit; Pak Haris = 29/58 jam = 30 menit.',
            explanationSteps: [
              'Pak Vito: [[18||45]] jam = [[2||5]] × 60 = 24 menit.',
              'Pak Haris: [[29||58]] jam = [[1||2]] × 60 = 30 menit.',
              'Pak Dodi: [[20||60]] jam = [[1||3]] × 60 = 20 menit (paling cepat tiba).',
              'Urutan tiba: Pak Dodi (20 m) → Pak Vito (24 m) → Pak Haris (30 m).'
            ]
          };
        }
        // Prediksi 2 No. 16 style: waktu menyusul
        const cases = [
          { v1: 40, v2: 55, gap: 5, ans: 20 },
          { v1: 45, v2: 60, gap: 10, ans: 40 },
          { v1: 50, v2: 70, gap: 15, ans: 45 },
          { v1: 36, v2: 60, gap: 12, ans: 30 }
        ];
        const c = pick(cases);
        const dv = c.v2 - c.v1;
        const opt = makePgOptions(c.ans, 'menit', [c.ans - 5, c.ans + 10, c.ans + 15]);
        return {
          templateId: 'GEO_MENYUSUL_WAKTU_TIBA_V5', fingerprint: `V5_SUSUL|${c.v1}|${c.v2}|${c.gap}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'pg',
          question: `Pak Bayu mengendarai sepeda motor dengan kecepatan rata-rata ${c.v1} km/jam. Pak Nova berada di belakang Pak Bayu sejauh ${c.gap} km dan mengendarai mobil dengan kecepatan ${c.v2} km/jam di jalan yang sama. Berapa menit waktu yang diperlukan Pak Nova untuk menyusul Pak Bayu?`,
          ...opt,
          explanation: `Selisih kecepatan = ${c.v2} − ${c.v1} = ${dv} km/jam. Waktu menyusul = [[${c.gap}||${dv}]] × 60 menit = ${c.ans} menit.`,
          explanationSteps: [
            `Hitung selisih kecepatan: ${c.v2} − ${c.v1} = ${dv} km/jam.`,
            `Waktu menyusul = [[Jarak selisih||Selisih kecepatan]] = [[${c.gap}||${dv}]] jam.`,
            `Ubah ke menit: [[${c.gap}||${dv}]] × 60 = ${c.ans} menit.`
          ]
        };
      }
    },

    // 33. GEOMETRI: LAYANG-LAYANG, BELAH KETUPAT, JAJARGENJANG & POHON TAMAN (PG / MCMA / CATEGORY)
    {
      id: 'GEO_LAYANG_BELAH_JAJAR_V5', topic: 'geometri', tkaFocus: true, types: ['pg', 'category', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          const s1 = pick([10, 12, 13]), s2 = pick([17, 20, 25]);
          const d1 = pick([16, 20, 24]), d2 = pick([12, 14, 18]);
          const kel = 2 * (s1 + s2);
          const luas = (d1 * d2) / 2;
          const raw = [
            { text: `Keliling layang-layang tersebut adalah ${kel} cm.`, ok: true },
            { text: `Luas layang-layang tersebut adalah ${luas} cm².`, ok: true },
            { text: `Diagonal-diagonal layang-layang saling berpotongan tegak lurus.`, ok: true },
            { text: `Keliling layang-layang tersebut adalah ${s1 + s2} cm.`, ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'GEO_LAYANG_BELAH_JAJAR_V5', fingerprint: `V5_KITE_MCMA|${s1}|${s2}|${d1}|${d2}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'mcma',
            question: `Sebuah layang-layang memiliki dua pasang sisi luar masing-masing ${s1} cm dan ${s2} cm, serta panjang kedua diagonalnya ${d1} cm dan ${d2} cm.\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Keliling = 2 × (${s1} + ${s2}) = ${kel} cm. Luas = [[1||2]] × ${d1} × ${d2} = ${luas} cm². Kedua diagonal layang-layang berpotongan tegak lurus.`,
            calcBlocks: [{ kind: 'mul', a: d1 / 2, b: d2, title: `Luas Layang-Layang (${d1 / 2} × ${d2})` }]
          };
        }
        if (qType === 'category') {
          const isPohon = Math.random() < 0.5;
          if (isPohon) {
            // Prediksi 2 No. 19: Taman persegi ditanami pohon di sekelilingnya
            const s = pick([45, 60, 75]), jarak = pick([3, 5]);
            const luas = s * s, kel = 4 * s, pohon = kel / jarak;
            return {
              templateId: 'GEO_LAYANG_BELAH_JAJAR_V5', fingerprint: `V5_POHON|${s}|${jarak}`,
              topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'category',
              question: `Sebuah taman berbentuk persegi dengan panjang sisi ${s} meter. Di sekeliling taman akan ditanami pohon pinus dengan jarak antarpohon ${jarak} meter.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
              statements: [
                { text: `Luas taman adalah ${fmtNum(luas)} m².`, answer: true },
                { text: `Keliling taman adalah ${kel} meter.`, answer: true },
                { text: `Banyak pohon pinus yang dibutuhkan adalah ${Math.round(pohon / 4)} batang.`, answer: false }
              ],
              explanation: `Luas = ${s}×${s} = ${fmtNum(luas)} m². Keliling = 4×${s} = ${kel} m. Banyak pohon = ${kel} : ${jarak} = ${pohon} batang.`,
              calcBlocks: [
                { kind: 'mul', a: s, b: s, title: `Luas Taman (${s} × ${s})` },
                { kind: 'div', a: kel, b: jarak, title: `Porogapit Banyak Pohon (${kel} : ${jarak})` }
              ]
            };
          }
          // Prediksi 3 No. 18: Belah ketupat dengan setengah diagonal
          const hd1 = pick([12, 16]), hd2 = pick([9, 12]), s = hd1 === 16 ? 20 : 15;
          const d1 = hd1 * 2, d2 = hd2 * 2, luas = (d1 * d2) / 2;
          return {
            templateId: 'GEO_LAYANG_BELAH_JAJAR_V5', fingerprint: `V5_RHOMB|${hd1}|${hd2}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'category',
            visual: { type: 'rhombus', title: 'Kertas Belah Ketupat', hd1, hd2, s },
            question: `Perhatikan ukuran kertas berbentuk belah ketupat di atas (angka di dalam adalah SETENGAH diagonal).\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Luas kertas belah ketupat adalah ${luas} cm².`, answer: true },
              { text: `Sepertiga dari luas kertas adalah ${Math.round(luas / 3) - 6} cm².`, answer: false },
              { text: `Seperempat dari luas kertas adalah ${luas / 4} cm².`, answer: true }
            ],
            explanation: `d1 = 2×${hd1} = ${d1} cm, d2 = 2×${hd2} = ${d2} cm. Luas = [[1||2]] × ${d1} × ${d2} = ${luas} cm². Sepertiga = ${luas / 3} cm², seperempat = ${luas / 4} cm².`,
            calcBlocks: [{ kind: 'mul', a: d1 / 2, b: d2, title: `Luas Belah Ketupat (${d1/2} × ${d2})` }]
          };
        }
        // Tryout 1 No. 17: Keliling Layang-Layang (jebakan diagonal)
        const s1 = pick([10, 12, 13]), s2 = pick([17, 20, 25]);
        const kel = 2 * (s1 + s2);
        const opt = makePgOptions(kel, 'cm', [s1 + s2, s1 * s2, kel + 12]);
        return {
          templateId: 'GEO_LAYANG_BELAH_JAJAR_V5', fingerprint: `V5_KITE|${s1}|${s2}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'pg',
          visual: { type: 'kite', title: 'Keliling Layang-Layang', d1a: 6, d1b: 15, d2h: 8, s1, s2, showSides: true },
          question: 'Berapa keliling layang-layang pada gambar di atas?',
          ...opt,
          explanation: `Keliling hanya menjumlahkan sisi luar (abaikan garis putus-putus diagonal): K = 2 × (${s1} + ${s2}) = ${kel} cm.`,
          explanationSteps: [
            `Keliling adalah jumlah seluruh sisi luar: 2 sisi pendek (${s1} cm) dan 2 sisi panjang (${s2} cm).`,
            `K = ${s1} + ${s1} + ${s2} + ${s2} = 2 × ${s1 + s2} = ${kel} cm.`
          ]
        };
      }
    },

    // 34. GEOMETRI: TAMAN PERSEGI DIKELILINGI AREA JOGING (CATEGORY SVG)
    {
      id: 'GEO_AREA_JOGING_V5', topic: 'geometri', tkaFocus: true, types: ['category'],
      build(level) {
        const s = pick([16, 20, 24]), w = pick([1.5, 2]);
        const sOut = s + 2 * w;
        const lIn = s * s, lOut = sOut * sOut, lJog = lOut - lIn;
        return {
          templateId: 'GEO_AREA_JOGING_V5', fingerprint: `V5_JOG|${s}|${w}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'category',
          visual: { type: 'border_square', s, w },
          question: `Sebuah taman kota memiliki area bermain berbentuk persegi bersisi ${s} meter yang dikelilingi jalur joging selebar ${String(w).replace('.', ',')} meter di semua sisinya.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Luas area bermain adalah ${lIn} m².`, answer: true },
            { text: `Luas area joging adalah ${lJog} m².`, answer: true },
            { text: `Selisih luas area bermain dan area joging adalah ${Math.abs(lIn - lJog) + 15} m².`, answer: false }
          ],
          explanation: `Sisi luar = ${s} + 2×${String(w).replace('.', ',')} = ${sOut} m. Luas luar = ${lOut} m², luas bermain = ${lIn} m², luas joging = ${lOut} − ${lIn} = ${lJog} m².`,
          explanationSteps: [
            `Luas area bermain = ${s} × ${s} = ${lIn} m² (Pernyataan 1 Benar).`,
            `Panjang sisi luar (termasuk jalur kiri & kanan) = ${s} + ${String(w).replace('.', ',')} + ${String(w).replace('.', ',')} = ${sOut} m.`,
            `Luas keseluruhan = ${sOut} × ${sOut} = ${lOut} m².`,
            `Luas jalur joging = ${lOut} − ${lIn} = ${lJog} m² (Pernyataan 2 Benar). Selisih = ${Math.abs(lIn - lJog)} m² (Pernyataan 3 Salah).`
          ],
          calcBlocks: [
            { kind: 'mul', a: sOut, b: sOut, title: `Luas Keseluruhan (${sOut} × ${sOut})` },
            { kind: 'sub', a: lOut, b: lIn, title: 'Luas Jalur Joging' }
          ]
        };
      }
    },

    // 35. GEOMETRI: BAK BERKETEBALAN DINDING, KUBUS SKALA & BALOK SETARA YA/TIDAK (CATEGORY / MCMA)
    {
      id: 'GEO_BAK_TEBAL_KUBUS_V5', topic: 'geometri', tkaFocus: true, types: ['category', 'mcma'],
      build(level, qType) {
        const sub = qType === 'mcma'
          ? 'comp_cuboid'
          : (qType === 'category' ? pick(['thick', 'same_vol', 'scale_cube']) : pick(['thick', 'same_vol', 'scale_cube', 'comp_cuboid']));
        if (sub === 'thick') {
          // Tryout 1 No. 21: Bak air dengan ketebalan dinding
          const s = pick([8, 10]), t = 1;
          const inS = s - 2 * t; // panjang & lebar dalam
          const fullVol = inS * inS * s; // dasar rata -> tinggi tetap s (seperti Tryout 1 No.21: 6x6x8 = 288 liter!)
          const halfVol = fullVol / 2;
          const hPart = s - 2;
          const partVol = inS * inS * hPart;
          return {
            templateId: 'GEO_BAK_TEBAL_KUBUS_V5', fingerprint: `V5_THICK|${s}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'category',
            visual: { type: 'thick_tank', s, thick: t, unit: 'dm' },
            question: `Bak air tanpa tutup berukuran luar ${s} dm × ${s} dm × ${s} dm dengan ketebalan dinding samping ${t} dm (dasar rata).\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Volume air yang diperlukan untuk mengisi bak hingga penuh adalah ${fullVol} liter.`, answer: true },
              { text: `Jika bak terisi air setengahnya, volume air di dalam bak adalah ${halfVol} liter.`, answer: true },
              { text: `Jika bak terisi air setinggi ${hPart} dm, volume air di dalam bak adalah ${partVol} liter.`, answer: true }
            ],
            explanation: `Ukuran dalam = (${s}−2) × (${s}−2) × ${s} = ${inS} × ${inS} × ${s} = ${fullVol} dm³ = ${fullVol} liter. Setengahnya = ${halfVol} liter. Setinggi ${hPart} dm = ${inS}×${inS}×${hPart} = ${partVol} liter.`,
            calcBlocks: [{ kind: 'mul', a: inS * inS, b: s, title: `Volume Penuh (${inS*inS} × ${s})` }]
          };
        }
        if (sub === 'same_vol') {
          // Tryout 2 No. 20: Cek 3 balok (Ya / Tidak)
          const target = 1800;
          return {
            templateId: 'GEO_BAK_TEBAL_KUBUS_V5', fingerprint: 'V5_SAMEVOL_1800',
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'category',
            trueLabel: 'Ya', falseLabel: 'Tidak',
            question: `Banu mempunyai kotak mainan berbentuk balok dengan volume ${fmtNum(target)} cm³.\nTentukan Ya atau Tidak apakah ukuran balok berikut mungkin merupakan kotak mainan Banu!`,
            statements: [
              { text: 'Balok berukuran panjang 15 cm, lebar 10 cm, dan tinggi 12 cm.', answer: true },
              { text: 'Balok berukuran panjang 18 cm, lebar 10 cm, dan tinggi 6 cm.', answer: false },
              { text: 'Balok berukuran panjang 18 cm, lebar 10 cm, dan tinggi 10 cm.', answer: true }
            ],
            explanation: 'Cek volume (p × l × t): 15×10×12 = 1.800 (Ya); 18×10×6 = 1.080 (Tidak); 18×10×10 = 1.800 (Ya).',
            calcBlocks: [{ kind: 'mul', a: 150, b: 12, title: 'Cek Balok 1 (150 × 12)' }]
          };
        }
        if (sub === 'scale_cube') {
          // Tryout 3 No. 21: Rusuk kubus diperbesar/diperkecil 3x
          const s = pick([6, 9]);
          const v = s * s * s;
          const vBig = (s * 3) ** 3;
          const vSmall = (s / 3) ** 3;
          return {
            templateId: 'GEO_BAK_TEBAL_KUBUS_V5', fingerprint: `V5_SCALECUBE|${s}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L3', type: 'category',
            question: `Sebuah kubus memiliki panjang rusuk ${s} cm.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
            statements: [
              { text: `Volume kubus tersebut adalah ${fmtNum(v)} cm³.`, answer: true },
              { text: `Jika panjang rusuk diperbesar 3 kali lipat, volume kubus menjadi ${fmtNum(vBig - 400)} cm³.`, answer: false },
              { text: `Jika panjang rusuk diperkecil menjadi sepertiga kalinya, volume kubus menjadi ${vSmall} cm³.`, answer: true }
            ],
            explanation: `V = ${s}³ = ${fmtNum(v)} cm³. Rusuk ×3 → volume ×27 = ${fmtNum(vBig)} cm³. Rusuk :3 → (${s/3})³ = ${vSmall} cm³.`,
            calcBlocks: [{ kind: 'mul', a: s * s, b: s, title: `Volume Kubus (${s*s} × ${s})` }]
          };
        }
        // Tryout 1 No. 20: Gabungan balok + kubus samping (MCMA)
        const p1 = pick([12, 14]), l1 = 8, t1 = 8, s2 = 4;
        const v1 = p1 * l1 * t1, v2 = s2 * s2 * s2;
        const raw = [
          { text: `Volume balok adalah ${fmtNum(v1)} cm³ dan volume kubus ${v2} cm³.`, ok: true },
          { text: `Selisih volume balok dan kubus adalah ${fmtNum(v1 - v2)} cm³.`, ok: true },
          { text: `Volume gabungan balok dan kubus adalah ${fmtNum(v1 + v2)} cm³.`, ok: true },
          { text: `Volume balok sama dengan 10 kali volume kubus.`, ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'GEO_BAK_TEBAL_KUBUS_V5', fingerprint: `V5_COMPCUB|${p1}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L2', type: 'mcma',
          visual: { type: 'composite_cuboid', p1, l1, t1, s2 },
          question: 'Perhatikan gabungan bangun ruang balok dan kubus di atas.\nPilih SEMUA pernyataan yang benar!',
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `V balok = ${p1}×${l1}×${t1} = ${v1} cm³, V kubus = ${s2}³ = ${v2} cm³. Selisih = ${v1 - v2} cm³, gabungan = ${v1 + v2} cm³.`,
          calcBlocks: [
            { kind: 'add', a: v1, b: v2, title: 'Volume Gabungan' },
            { kind: 'sub', a: v1, b: v2, title: 'Selisih Volume' }
          ]
        };
      }
    },

    // 36. GEOMETRI: SUDUT PUSAT POTONGAN PIZA & HITUNG KUBUS 3D (PG)
    {
      id: 'GEO_SUDUT_PIZA_KUBUS_V5', topic: 'geometri', tkaFocus: true, types: ['pg'],
      build(level) {
        if (Math.random() < 0.55) {
          // Prediksi 3 No. 22: Sudut pusat potongan piza
          const parts = pick([8, 9, 10, 12]);
          const take = pick([2, 3]);
          const ans = (360 / parts) * take;
          const opt = makePgOptions(ans, '°', [360 / parts, ans + 30, Math.max(15, ans - 15)]);
          return {
            templateId: 'GEO_SUDUT_PIZA_KUBUS_V5', fingerprint: `V5_PIZA|${parts}|${take}`,
            topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'pg',
            visual: { type: 'pizza_angle', parts, take },
            question: `Sebuah piza utuh berbentuk lingkaran dipotong menjadi ${parts} bagian sama besar. Jika ${take} potong piza yang bersebelahan diambil, berapa besar sudut pusat yang terbentuk?`,
            ...opt,
            explanation: `1 lingkaran penuh = 360°. Sudut 1 potong = 360° : ${parts} = ${360 / parts}°. Untuk ${take} potong = ${take} × ${360 / parts}° = ${ans}°.`,
            calcBlocks: [{ kind: 'div', a: 360, b: parts, title: `Sudut 1 Potong (360 : ${parts})` }]
          };
        }
        // Tryout 2 No. 10: Hitung banyak kubus satuan 3D
        const stacks = [
          { key: 'st7', cubes: [[0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1]], ans: 7 },
          { key: 'st8', cubes: [[0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,0,2]], ans: 8 },
          { key: 'st6', cubes: [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[0,1,1]], ans: 6 }
        ];
        const st = pick(stacks);
        const opt = makePgOptions(st.ans, 'kubus', [st.ans - 1, st.ans + 1, st.ans + 2]);
        return {
          templateId: 'GEO_SUDUT_PIZA_KUBUS_V5', fingerprint: `V5_CSTACK|${st.key}`,
          topic: 'geometri', topicName: 'Geometri & Pengukuran', tkaFocus: true, level: level || 'L1', type: 'pg',
          visual: { type: 'cube_stack_iso', cubes: st.cubes },
          question: 'Berapa banyak kubus satuan yang menyusun bangun pada gambar di atas?',
          ...opt,
          explanation: `Hitung per lapisan dari bawah ke atas: total ada ${st.ans} kubus satuan.`
        };
      }
    },

    // 37. DATA: PIKTOGRAM 2 SIMBOL BERBEDA, STOK AWAL VS TERJUAL & CATATAN HARIAN (PG / MCMA / CATEGORY)
    {
      id: 'DATA_PIKTO2_STOK_V5', topic: 'data', tkaFocus: true, types: ['pg', 'mcma', 'category'],
      build(level, qType) {
        if (qType === 'pg') {
          const valA = 10, valB = 6;
          const a1 = pick([2, 3, 4]), b1 = pick([1, 2, 3]);
          const a2 = pick([3, 4]), b2 = pick([0, 2]);
          const a3 = pick([2, 3]), b3 = pick([2, 3]);
          const t1 = a1 * valA + b1 * valB;
          const t2 = a2 * valA + b2 * valB;
          const t3 = a3 * valA + b3 * valB;
          const total = t1 + t2 + t3;
          const rows = [
            { label: 'Rak A', a: a1, b: b1 },
            { label: 'Rak B', a: a2, b: b2 },
            { label: 'Rak C', a: a3, b: b3 }
          ];
          const opt = makePgOptions(total, 'buku', [total - 6, total + 10, total - 12]);
          return {
            templateId: 'DATA_PIKTO2_STOK_V5', fingerprint: `V5_DPICTO_PG|${a1}|${b1}|${a2}|${b2}|${a3}|${b3}`,
            topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L2', type: 'pg',
            visual: { type: 'dual_pictogram', title: 'Jumlah Buku di Tiga Rak Perpustakaan', symA: '📚', valA, symB: '📖', valB, unitName: 'buku', rows },
            question: 'Berdasarkan piktogram dua simbol di atas, berapa jumlah seluruh buku di ketiga rak tersebut?',
            ...opt,
            explanation: `Rak A = ${a1}(10)+${b1}(6) = ${t1}; Rak B = ${a2}(10)+${b2}(6) = ${t2}; Rak C = ${a3}(10)+${b3}(6) = ${t3}. Total = ${t1} + ${t2} + ${t3} = ${total} buku.`,
            calcBlocks: [{ kind: 'add', a: t1 + t2, b: t3, title: 'Jumlah Seluruh Buku' }]
          };
        }
        const sub = qType === 'mcma'
          ? 'stok_table'
          : (qType === 'category' ? pick(['dual_picto', 'daily_read']) : pick(['dual_picto', 'stok_table', 'daily_read']));
        if (sub === 'dual_picto') {
          // Tryout 1 No. 25 & Tryout 3 No. 25: Piktogram 2 simbol berbeda
          const valA = 10, valB = 6;
          const rows = [
            { label: 'Rak A', a: 3, b: 2 }, // 30 + 12 = 42
            { label: 'Rak B', a: 3, b: 0 }, // 30
            { label: 'Rak C', a: 4, b: 0 }, // 40
            { label: 'Rak D', a: 2, b: 3 }  // 20 + 18 = 38
          ];
          return {
            templateId: 'DATA_PIKTO2_STOK_V5', fingerprint: 'V5_DPICTO_RAK',
            topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L2', type: 'category',
            visual: { type: 'dual_pictogram', title: 'Koleksi Buku di Empat Rak Perpustakaan', symA: '📚', valA, symB: '📖', valB, unitName: 'buku', rows },
            question: 'Berdasarkan piktogram dua simbol di atas, tentukan Benar atau Salah setiap pernyataan berikut!',
            statements: [
              { text: 'Jumlah buku di Rak B adalah yang paling sedikit di antara keempat rak.', answer: true },
              { text: 'Jumlah buku di Rak A adalah yang paling banyak di antara keempat rak.', answer: true },
              { text: 'Jumlah buku di Rak C 5 lebih banyak daripada di Rak D.', answer: false }
            ],
            explanation: 'Rak A = 3(10)+2(6) = 42 (terbanyak); Rak B = 3(10) = 30 (tersedikit); Rak C = 4(10) = 40; Rak D = 2(10)+3(6) = 38. Selisih C dan D = 40 − 38 = 2 buku (bukan 5).',
            explanationSteps: [
              'Rak A = (3 × 10) + (2 × 6) = 30 + 12 = 42 buku (paling banyak).',
              'Rak B = 3 × 10 = 30 buku (paling sedikit).',
              'Rak C = 4 × 10 = 40 buku; Rak D = (2 × 10) + (3 × 6) = 38 buku.',
              'Selisih Rak C dan Rak D = 40 − 38 = 2 buku (Pernyataan 3 Salah).'
            ]
          };
        }
        if (sub === 'stok_table') {
          // Tryout 2 No. 24–25: Stok Awal vs Terjual
          const data = [
            ['Apel', '60', '45'],      // sisa 15
            ['Pisang', '50', '30'],    // sisa 20
            ['Jeruk', '80', '50'],     // sisa 30
            ['Mangga', '40', '25'],    // sisa 15
            ['Semangka', '70', '35']   // sisa 35 (terbanyak)
          ];
          const raw = [
            { text: 'Buah dengan sisa stok paling banyak adalah Semangka (35 kg).', ok: true },
            { text: 'Sisa stok Apel sama banyak dengan sisa stok Mangga (15 kg).', ok: true },
            { text: 'Sisa stok Apel adalah setengah dari sisa stok Jeruk.', ok: true },
            { text: 'Sisa stok Apel 5 kg lebih banyak daripada sisa stok Pisang.', ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'DATA_PIKTO2_STOK_V5', fingerprint: 'V5_STOK_BUAH',
            topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L2', type: 'mcma',
            visual: { type: 'freq_table', title: 'Stok Awal & Penjualan Buah Hari Senin (kg)', headers: ['Jenis Buah', 'Stok Awal', 'Terjual'], rows: data },
            question: 'Berdasarkan tabel stok awal dan penjualan buah di atas, pilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Hitung sisa (Stok Awal − Terjual): Apel 15, Pisang 20, Jeruk 30, Mangga 15, Semangka 35 kg.',
            explanationSteps: [
              'Sisa Apel = 60 − 45 = 15 kg; Sisa Pisang = 50 − 30 = 20 kg.',
              'Sisa Jeruk = 80 − 50 = 30 kg; Sisa Mangga = 40 − 25 = 15 kg; Sisa Semangka = 70 − 35 = 35 kg.',
              'Maka Semangka terbanyak (35 kg), Apel = Mangga (15 kg), dan Apel = setengah dari Jeruk (15 = 1/2 × 30).'
            ]
          };
        }
        // Prediksi 2 No. 25: Catatan membaca Senin–Minggu
        const totalHal = pick([86, 90, 94]);
        const sen = 13, sel = 10, rab = sel + 2, kam = sen, jum = kam + 2, sab = sel;
        const sum6 = sen + sel + rab + kam + jum + sab; // 13+10+12+13+15+10 = 73
        const ming = totalHal - sum6;
        return {
          templateId: 'DATA_PIKTO2_STOK_V5', fingerprint: `V5_READ7|${totalHal}`,
          topic: 'data', topicName: 'Data', tkaFocus: true, level: level || 'L3', type: 'category',
          question: `Selama seminggu, Mira membaca buku setebal ${totalHal} halaman: Senin ${sen} halaman, Selasa ${sel} halaman, Rabu 2 halaman lebih banyak dari Selasa, Kamis sama dengan Senin, Jumat 2 halaman lebih banyak dari Kamis, Sabtu sama dengan Selasa, dan sisanya diselesaikan hari Minggu.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: 'Setiap hari Mira membaca setidaknya 10 halaman.', answer: ming >= 10 },
            { text: 'Mira paling banyak membaca halaman buku pada hari Minggu.', answer: ming > jum },
            { text: 'Selama 3 hari, Mira membaca buku dengan jumlah halaman yang sama.', answer: ming === sen || ming === sel }
          ],
          explanation: `Senin=${sen}, Selasa=${sel}, Rabu=${rab}, Kamis=${kam}, Jumat=${jum}, Sabtu=${sab} (total 6 hari = ${sum6}). Minggu = ${totalHal} − ${sum6} = ${ming} halaman.`,
          explanationSteps: [
            `Rincian 6 hari: Senin (${sen}), Selasa (${sel}), Rabu (${rab}), Kamis (${kam}), Jumat (${jum}), Sabtu (${sab}).`,
            `Jumlah 6 hari = ${sen}+${sel}+${rab}+${kam}+${jum}+${sab} = ${sum6} halaman.`,
            `Hari Minggu = ${totalHal} − ${sum6} = ${ming} halaman.`
          ],
          calcBlocks: [{ kind: 'sub', a: totalHal, b: sum6, title: 'Halaman Dibaca Hari Minggu' }]
        };
      }
    }



    // =========================================================================
    // ENGINE v5.1 — SUBBAB A–F ELEMEN BILANGAN RASIONAL (60 KONSEP TKA SD/MI)
    // =========================================================================

    // 38. SUBBAB A: KARTU PECAHAN SENILAI & TIMBANGAN DIGITAL (CATEGORY / MCMA / PG)
    ,{
      id: 'BIL_SENILAI_KARTU_V51', topic: 'bilangan', tkaFocus: true, types: ['category', 'mcma', 'pg'],
      build(level, qType) {
        if (qType === 'pg') {
          const cases = [
            { num: 3, den: 4, newDen: 20, ans: 15, bad: [20, 18, 16] },
            { num: 2, den: 5, newDen: 25, ans: 10, bad: [12, 15, 20] },
            { num: 5, den: 8, newDen: 24, ans: 15, bad: [16, 18, 20] },
            { num: 3, den: 5, newDen: 30, ans: 18, bad: [15, 20, 24] }
          ];
          const c = pick(cases);
          const mul = c.newDen / c.den;
          const opts = shuffle([c.ans, ...c.bad]).map(String);
          return {
            templateId: 'BIL_SENILAI_KARTU_V51', fingerprint: `V51_TIMB|${c.num}|${c.den}|${c.newDen}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'pg',
            question: `Resep bolu membutuhkan [[${c.num}||${c.den}]] kg tepung terigu. Timbangan digital dapur menampilkan berat dalam bentuk pecahan berpenyebut ${c.newDen}, yaitu [[n||${c.newDen}]] kg.\nNilai n yang tepat adalah ....`,
            options: opts, answerIndex: opts.indexOf(String(c.ans)),
            explanation: `Cari pengali penyebut: ${c.newDen} : ${c.den} = ${mul}. Kalikan pembilang dengan ${mul}: n = ${c.num} × ${mul} = ${c.ans}.`,
            explanationSteps: [
              `Cari faktor pengali penyebut: ${c.newDen} : ${c.den} = ${mul}.`,
              `Kalikan pembilang dan penyebut dengan ${mul}: [[${c.num} × ${mul}||${c.den} × ${mul}]] = [[${c.ans}||${c.newDen}]].`,
              `Jadi, nilai n = ${c.ans}.`
            ]
          };
        }
        if (qType === 'mcma') {
          const sets = [
            {
              key: '3_4', target: '[[3||4]]',
              raw: [
                { text: '[[6||8]]', ok: true },
                { text: '[[15||20]]', ok: true },
                { text: '[[9||16]]', ok: false },
                { text: '[[12||18]]', ok: false }
              ],
              exp: '6/8 (:2) = 3/4 dan 15/20 (:5) = 3/4. Sedangkan 9/16 (pengali beda) dan 12/18 = 2/3.'
            },
            {
              key: '2_5', target: '[[2||5]]',
              raw: [
                { text: '[[8||20]]', ok: true },
                { text: '[[12||30]]', ok: true },
                { text: '[[6||18]]', ok: false },
                { text: '[[10||20]]', ok: false }
              ],
              exp: '8/20 (:4) = 2/5 dan 12/30 (:6) = 2/5. Sedangkan 6/18 = 1/3 dan 10/20 = 1/2.'
            }
          ];
          const s = pick(sets);
          const sh = shuffle(s.raw);
          return {
            templateId: 'BIL_SENILAI_KARTU_V51', fingerprint: `V51_KARTU_MCMA|${s.key}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'mcma',
            question: `Pak Guru menempelkan empat kartu pecahan di papan tulis. Pilih SEMUA kartu yang dapat dimasukkan ke kotak berlabel "Senilai ${s.target}"!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: s.exp
          };
        }
        const sets = [
          {
            key: 'melati', base: '[[2||3]]', a: '[[6||9]]', b: '[[10||15]]', c: '[[12||20]]', d: '[[16||24]]',
            exp: 'Kartu A (6/9=2/3), B (10/15=2/3), D (16/24=2/3) senilai. Kartu C (12/20=3/5) berbeda.'
          },
          {
            key: 'mawar', base: '[[3||4]]', a: '[[9||12]]', b: '[[15||20]]', c: '[[14||20]]', d: '[[21||28]]',
            exp: 'Kartu A (9/12=3/4), B (15/20=3/4), D (21/28=3/4) senilai. Kartu C (14/20=7/10) berbeda.'
          }
        ];
        const s = pick(sets);
        return {
          templateId: 'BIL_SENILAI_KARTU_V51', fingerprint: `V51_KARTU_CAT|${s.key}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'category',
          question: `Terdapat 4 kartu pecahan: Kartu A = ${s.a}, Kartu B = ${s.b}, Kartu C = ${s.c}, dan Kartu D = ${s.d}.\nTentukan Benar atau Salah setiap pernyataan berikut!`,
          statements: [
            { text: `Kartu D dapat disederhanakan menjadi ${s.base}.`, answer: true },
            { text: `Kartu C senilai dengan ${s.base}.`, answer: false },
            { text: `Ada tepat tiga kartu yang saling senilai.`, answer: true },
            { text: `Kartu A dan Kartu B saling senilai.`, answer: true }
          ],
          explanation: s.exp
        };
      }
    },

    // 39. SUBBAB A: DENAH KEBUN BERPETAK & LANTAI BERUBIN (CATEGORY / MCMA SVG)
    {
      id: 'BIL_DENAH_KEBUN_UBIN_V51', topic: 'bilangan', tkaFocus: true, types: ['category', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          // Lantai 7x3 = 21 ubin, 14 biru, target 6/7 = 18 biru (+4 biru, sisa 3 putih)
          const cells = [];
          for (let i = 0; i < 21; i++) cells.push(i < 14 ? '#3b82f6' : '#ffffff');
          const raw = [
            { text: 'Saat ini, bagian ubin biru adalah [[2||3]] bagian lantai.', ok: true },
            { text: 'Bagian lantai [[6||7]] sama dengan 12 ubin.', ok: false },
            { text: 'Setelah ditambah, ubin putih yang tersisa tinggal 4 buah.', ok: false },
            { text: 'Ubin biru perlu ditambah 4 buah agar menjadi [[6||7]] bagian.', ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_DENAH_KEBUN_UBIN_V51', fingerprint: 'V51_UBIN_21',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
            visual: {
              type: 'garden_grid', title: 'Lantai Teras Pak Dodi (7 × 3 = 21 Ubin)', cols: 7, rows: 3, cells,
              legend: [{ color: '#3b82f6', label: 'Ubin Biru (14)' }, { color: '#ffffff', label: 'Ubin Putih (7)' }]
            },
            question: 'Pak Dodi ingin mengganti sebagian ubin putih dengan ubin biru sehingga ubin biru menjadi [[6||7]] bagian seluruh lantai.\nPilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Total 21 ubin. Saat ini biru = 14/21 = 2/3 (Benar). Target 6/7 × 21 = 18 ubin (bukan 12). Tambahan biru = 18 − 14 = 4 ubin (Benar). Sisa putih = 21 − 18 = 3 ubin (bukan 4).',
            explanationSteps: [
              'Total ubin = 7 × 3 = 21 ubin; ubin biru saat ini = 14 → [[14||21]] = [[2||3]] bagian.',
              'Target [[6||7]] bagian = [[6||7]] × 21 = 18 ubin biru.',
              'Tambahan ubin biru = 18 − 14 = 4 buah, sehingga sisa ubin putih = 21 − 18 = 3 buah.'
            ]
          };
        }
        // Denah Kebun 4x5 = 20 petak: Jagung 8 (#3b82f6), Cabai 5 (#f59e0b), Tomat 4 (#22c55e), Kosong 3 (#ffffff)
        const cells = [
          '#3b82f6','#3b82f6','#3b82f6','#3b82f6','#3b82f6',
          '#3b82f6','#3b82f6','#3b82f6','#f59e0b','#f59e0b',
          '#f59e0b','#f59e0b','#f59e0b','#22c55e','#22c55e',
          '#22c55e','#22c55e','#ffffff','#ffffff','#ffffff'
        ];
        return {
          templateId: 'BIL_DENAH_KEBUN_UBIN_V51', fingerprint: 'V51_KEBUN_20',
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'category',
          visual: {
            type: 'garden_grid', title: 'Denah Kebun Sekolah (20 Petak Sama Besar)', cols: 5, rows: 4, cells,
            legend: [
              { color: '#3b82f6', label: 'Jagung' },
              { color: '#f59e0b', label: 'Cabai' },
              { color: '#22c55e', label: 'Tomat' },
              { color: '#ffffff', label: 'Kosong' }
            ]
          },
          question: 'Perhatikan denah kebun berpetak di atas. Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
          statements: [
            { text: 'Bagian kebun yang ditanami cabai adalah [[1||4]].', answer: true },
            { text: 'Bagian kebun yang kosong ([[3||20]]) sudah dalam bentuk paling sederhana.', answer: true },
            { text: 'Bagian kebun yang ditanami tomat adalah [[1||5]].', answer: true },
            { text: 'Bagian kebun yang ditanami jagung senilai dengan [[3||5]].', answer: false }
          ],
          explanation: 'Total 20 petak. Cabai = 5/20 = 1/4 (Benar). Kosong = 3/20, FPB(3,20)=1 (Benar). Tomat = 4/20 = 1/5 (Benar). Jagung = 8/20 = 2/5, bukan 3/5 (Salah).'
        };
      }
    },

    // 40. SUBBAB A & C: PITA UKUR PECAHAN BIASA & PECAHAN CAMPURAN (PG SVG)
    {
      id: 'BIL_PITA_UKUR_PECAHAN_V51', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        if (Math.random() < 0.5) {
          // Mixed ruler 0..3 m divided into 4 parts/m
          const cases = [
            { marks: 11, ans: '2 [[3||4]] m', bad: ['3 [[1||4]] m', '2 [[1||2]] m', '2 [[1||4]] m'] },
            { marks: 9, ans: '2 [[1||4]] m', bad: ['2 [[3||4]] m', '2 [[1||2]] m', '1 [[3||4]] m'] },
            { marks: 7, ans: '1 [[3||4]] m', bad: ['1 [[1||4]] m', '2 [[1||4]] m', '1 [[1||2]] m'] }
          ];
          const c = pick(cases);
          const opts = shuffle([c.ans, ...c.bad]);
          return {
            templateId: 'BIL_PITA_UKUR_PECAHAN_V51', fingerprint: `V51_RULER_M|${c.marks}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
            visual: { type: 'ruler_frac', mode: 'mixed', maxM: 3, perM: 4, marks: c.marks, objLabel: 'kain batik' },
            question: 'Bu Ani mengukur panjang kain batik dengan pita ukur di atas (setiap 1 meter dibagi 4 bagian sama panjang). Panjang kain batik dalam bentuk pecahan campuran adalah ....',
            options: opts, answerIndex: opts.indexOf(c.ans),
            explanation: `Setiap garis kecil bernilai [[1||4]] m. Ujung kain berada pada garis ke-${c.marks}, yaitu ${Math.floor(c.marks / 4)} meter lebih ${c.marks % 4} garis → ${c.ans}.`
          };
        }
        // 1-meter ruler divided into 20 parts
        const cases = [
          { filled: 7, ans: '[[7||20]]', bad: ['[[3||4]]', '[[7||10]]', '[[1||4]]'] },
          { filled: 9, ans: '[[9||20]]', bad: ['[[9||10]]', '[[1||2]]', '[[2||5]]'] },
          { filled: 13, ans: '[[13||20]]', bad: ['[[13||10]]', '[[3||4]]', '[[3||5]]'] }
        ];
        const c = pick(cases);
        const opts = shuffle([c.ans, ...c.bad]);
        return {
          templateId: 'BIL_PITA_UKUR_PECAHAN_V51', fingerprint: `V51_RULER_1|${c.filled}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          visual: { type: 'ruler_frac', mode: 'meter1', total: 20, filled: c.filled, objLabel: 'kain Pak Budi' },
          question: 'Pak Budi memotong kain menggunakan pita ukur 1 meter (dibagi menjadi 20 bagian sama panjang) seperti gambar di atas. Panjang kain yang dipotong sama dengan ... bagian dari 1 meter.',
          options: opts, answerIndex: opts.indexOf(c.ans),
          explanation: `Pita 1 meter dibagi 20 bagian sama panjang (1 bagian = 5 cm). Bagian berwarna mencakup ${c.filled} bagian = ${c.ans} meter (${c.filled * 5} cm).`
        };
      }
    },

    // 41. SUBBAB A: ANALISIS PENYEDERHANAAN BERTAHAP & LAPORAN LITERASI (PG / CATEGORY)
    {
      id: 'BIL_FPB_SEDERHANA_TAHAP_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'category'],
      build(level, qType) {
        if (qType === 'category') {
          return {
            templateId: 'BIL_FPB_SEDERHANA_TAHAP_V51', fingerprint: 'V51_LIT_4SISWA',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            visual: {
              type: 'freq_table', title: 'Laporan Gerakan Literasi Kelas 6',
              headers: ['Nama', 'Sudah Dibaca', 'Total Halaman'],
              rows: [['Rudi', '45', '60'], ['Sinta', '32', '40'], ['Tono', '54', '72'], ['Wati', '21', '35']]
            },
            question: 'Berdasarkan tabel laporan membaca 4 siswa di atas, tentukan Benar atau Salah untuk setiap pernyataan berikut!',
            statements: [
              { text: 'Jika Wati membaca 7 halaman lagi, bagian yang telah dibacanya senilai dengan [[4||5]].', answer: true },
              { text: 'Sinta telah membaca [[4||5]] bagian bukunya.', answer: true },
              { text: 'Wati telah membaca [[2||3]] bagian bukunya.', answer: false },
              { text: 'Rudi dan Tono telah membaca bagian buku yang senilai.', answer: true }
            ],
            explanation: 'Rudi = 45/60 = 3/4, Tono = 54/72 = 3/4 (senilai, Benar). Sinta = 32/40 = 4/5 (Benar). Wati = 21/35 = 3/5 (bukan 2/3, Salah); jika +7 hal. = 28/35 = 4/5 (Benar).'
          };
        }
        const cases = [
          { n: 48, d: 72, fpb: 24, steps: [{ n: 48, d: 72, divNext: 2 }, { n: 24, d: 36, divNext: 2 }, { n: 12, d: 18, divNext: 3 }, { n: 4, d: 6 }], bad: [6, 12, 18] },
          { n: 36, d: 54, fpb: 18, steps: [{ n: 36, d: 54, divNext: 2 }, { n: 18, d: 27, divNext: 3 }, { n: 6, d: 9 }], bad: [6, 9, 12] },
          { n: 60, d: 90, fpb: 30, steps: [{ n: 60, d: 90, divNext: 2 }, { n: 30, d: 45, divNext: 5 }, { n: 6, d: 9 }], bad: [10, 15, 20] }
        ];
        const c = pick(cases);
        const opts = shuffle([c.fpb, ...c.bad]).map(String);
        return {
          templateId: 'BIL_FPB_SEDERHANA_TAHAP_V51', fingerprint: `V51_CHAIN|${c.n}|${c.d}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
          visual: { type: 'simplify_chain', title: 'Catatan Penyederhanaan Nadia', steps: c.steps, caption: 'Hasil akhir pada catatan masih dapat dibagi lagi!' },
          question: `Nadia menyederhanakan [[${c.n}||${c.d}]] secara bertahap seperti catatan di atas, tetapi hasilnya belum paling sederhana. Bilangan (FPB) yang seharusnya langsung digunakan Nadia adalah ....`,
          options: opts, answerIndex: opts.indexOf(String(c.fpb)),
          explanation: `FPB dari ${c.n} dan ${c.d} adalah ${c.fpb}, karena ${c.n} : ${c.fpb} = ${c.n / c.fpb} dan ${c.d} : ${c.fpb} = ${c.d / c.fpb} (sudah paling sederhana).`
        };
      }
    },

    // 42. SUBBAB B: PATOKAN SETENGAH (1/2) & AMBANG BATAS LOMBA (MCMA)
    {
      id: 'BIL_PATOKAN_SETENGAH_V51', topic: 'bilangan', tkaFocus: true, types: ['mcma'],
      build(level) {
        if (Math.random() < 0.5) {
          // Benchmark against 1/2
          const raw = [
            { text: 'Rani ([[7||15]] buku) sudah membaca lebih dari setengah bukunya.', ok: false },
            { text: 'Tono ([[5||11]] buku) sudah membaca kurang dari setengah bukunya.', ok: true },
            { text: 'Sari ([[9||16]] buku) sudah membaca lebih dari setengah bukunya.', ok: true },
            { text: 'Umi ([[6||12]] buku) tepat membaca setengah bukunya.', ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_PATOKAN_SETENGAH_V51', fingerprint: 'V51_BENCH_HALF',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
            visual: {
              type: 'item_cards', title: 'Bagian Buku Cerita yang Sudah Dibaca',
              items: [
                { icon: '📘', name: 'Rani', value: '7/15 buku' },
                { icon: '📗', name: 'Sari', value: '9/16 buku' },
                { icon: '📙', name: 'Tono', value: '5/11 buku' },
                { icon: '📕', name: 'Umi', value: '6/12 buku' }
              ]
            },
            question: 'Bandingkan setiap pecahan dengan patokan setengah ([[1||2]]). Pilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Trik cepat: kalikan pembilang dengan 2 lalu bandingkan dengan penyebut. Rani: 7×2=14 < 15 (< 1/2). Sari: 9×2=18 > 16 (> 1/2). Tono: 5×2=10 < 11 (< 1/2). Umi: 6×2=12 (= 1/2).'
          };
        }
        // Threshold > 4/5 jam
        const raw = [
          { text: 'Galih ([[5||6]] jam) diikutkan lomba.', ok: true },
          { text: 'Joko ([[8||9]] jam) diikutkan lomba.', ok: true },
          { text: 'Indra ([[3||4]] jam) adalah siswa yang berlatih paling sebentar.', ok: true },
          { text: 'Hesti ([[7||9]] jam) diikutkan lomba.', ok: false }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_PATOKAN_SETENGAH_V51', fingerprint: 'V51_THRESH_4_5',
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
          visual: {
            type: 'freq_table', title: 'Lama Latihan Bulu Tangkis per Hari',
            headers: ['Nama Siswa', 'Lama Latihan'],
            rows: [['Galih', '5/6 jam'], ['Hesti', '7/9 jam'], ['Indra', '3/4 jam'], ['Joko', '8/9 jam']],
            caption: 'Syarat ikut lomba: berlatih LEBIH DARI 4/5 jam per hari.'
          },
          question: 'Siswa yang berlatih lebih dari [[4||5]] jam per hari akan diikutkan lomba.\nPilih SEMUA pernyataan yang benar!',
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: 'Kali silang dengan 4/5: Galih 5×5=25 > 6×4=24 (lolos); Joko 8×5=40 > 9×4=36 (lolos); Hesti 7×5=35 < 9×4=36 (tidak lolos); Indra 3/4 = 27/36 paling sebentar.'
        };
      }
    },

    // 43. SUBBAB B: PECAHAN DI ANTARA DUA PECAHAN & EVALUASI URUTAN KPK (PG / CATEGORY)
    {
      id: 'BIL_PECAHAN_DIANTARA_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'category'],
      build(level, qType) {
        if (qType === 'category') {
          return {
            templateId: 'BIL_PECAHAN_DIANTARA_V51', fingerprint: 'V51_EVAL_URUT_120',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            question: 'Nia mengurutkan pecahan [[2||5]], [[3||8]], dan [[5||12]] dari yang terkecil menggunakan KPK penyebut, lalu menuliskan jawaban: [[3||8]], [[2||5]], [[5||12]].\nTentukan Benar atau Salah setiap pernyataan berikut!',
            statements: [
              { text: 'KPK dari penyebut 5, 8, dan 12 adalah 120.', answer: true },
              { text: 'Pecahan [[5||12]] senilai dengan [[50||120]].', answer: true },
              { text: 'Urutan naik yang ditulis Nia sudah benar.', answer: true },
              { text: 'Pecahan [[2||5]] adalah pecahan yang paling besar.', answer: false }
            ],
            explanation: 'KPK(5, 8, 12) = 120. Ubah semua ke per 120: 3/8 = 45/120, 2/5 = 48/120, 5/12 = 50/120. Urutan Nia benar dan yang terbesar adalah 5/12 (bukan 2/5).'
          };
        }
        const cases = [
          { a: '[[3||4]]', b: '[[4||5]]', k: 40, a2: '[[30||40]]', b2: '[[32||40]]', ans: '[[31||40]]', bad: ['[[9||10]]', '[[5||6]]', '[[7||10]]'] },
          { a: '[[2||3]]', b: '[[3||4]]', k: 24, a2: '[[16||24]]', b2: '[[18||24]]', ans: '[[17||24]]', bad: ['[[5||6]]', '[[7||8]]', '[[1||2]]'] },
          { a: '[[1||2]]', b: '[[3||5]]', k: 20, a2: '[[10||20]]', b2: '[[12||20]]', ans: '[[11||20]]', bad: ['[[7||10]]', '[[2||5]]', '[[3||4]]'] },
          { a: '[[4||5]]', b: '[[5||6]]', k: 60, a2: '[[48||60]]', b2: '[[50||60]]', ans: '[[49||60]]', bad: ['[[9||10]]', '[[3||4]]', '[[11||12]]'] }
        ];
        const c = pick(cases);
        const opts = shuffle([c.ans, ...c.bad]);
        return {
          templateId: 'BIL_PECAHAN_DIANTARA_V51', fingerprint: `V51_BETWEEN|${c.ans}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
          question: `Pak Guru menuliskan dua pecahan, yaitu ${c.a} dan ${c.b}. Kartu pecahan manakah yang nilainya LEBIH DARI ${c.a}, tetapi KURANG DARI ${c.b}?`,
          options: opts, answerIndex: opts.indexOf(c.ans),
          explanation: `Samakan penyebut menjadi ${c.k}: ${c.a} = ${c.a2} dan ${c.b} = ${c.b2}. Pecahan yang terletak tepat di antaranya adalah ${c.ans}.`
        };
      }
    },

    // 44. SUBBAB B: MODEL TANDA < / > & SIAPA LEBIH CEPAT (PG)
    {
      id: 'BIL_BANDING_WAKTU_CEPAT_V51', topic: 'bilangan', tkaFocus: true, types: ['pg'],
      build(level) {
        const cases = [
          { n1: 'Andi', n2: 'Beni', f1: '[[7||10]]', f2: '[[5||7]]', sign: '<', faster: 'Andi', c1: 49, c2: 50 },
          { n1: 'Rani', n2: 'Siti', f1: '[[4||5]]', f2: '[[3||4]]', sign: '>', faster: 'Siti', c1: 16, c2: 15 },
          { n1: 'Dika', n2: 'Edo', f1: '[[5||8]]', f2: '[[2||3]]', sign: '<', faster: 'Dika', c1: 15, c2: 16 }
        ];
        const c = pick(cases);
        const oppSign = c.sign === '<' ? '>' : '<';
        const slower = c.faster === c.n1 ? c.n2 : c.n1;
        const ans = `${c.f1} ${c.sign} ${c.f2}, ${c.faster} lebih cepat`;
        const opts = shuffle([
          ans,
          `${c.f1} ${c.sign} ${c.f2}, ${slower} lebih cepat`,
          `${c.f1} ${oppSign} ${c.f2}, ${c.faster} lebih cepat`,
          `${c.f1} ${oppSign} ${c.f2}, ${slower} lebih cepat`
        ]);
        return {
          templateId: 'BIL_BANDING_WAKTU_CEPAT_V51', fingerprint: `V51_FAST|${c.n1}|${c.c1}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `${c.n1} dan ${c.n2} mengerjakan tugas matematika yang sama. ${c.n1} menyelesaikannya dalam waktu ${c.f1} jam, sedangkan ${c.n2} dalam waktu ${c.f2} jam.\nKalimat matematika dan kesimpulan yang tepat adalah ....`,
          options: opts, answerIndex: opts.indexOf(ans),
          explanation: `Kali silang: ${c.c1} ${c.sign} ${c.c2}, maka ${c.f1} ${c.sign} ${c.f2}. Waktu yang lebih SINGKAT berarti selesai lebih cepat → ${c.faster} lebih cepat.`
        };
      }
    },

    // 45. SUBBAB C: GARIS BILANGAN 0–1 MULTIBENTUK (CATEGORY 4 PERNYATAAN SVG)
    {
      id: 'BIL_GARIS_BILANGAN_V51', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const sets = [
          {
            key: 'nl1',
            pts: [
              { name: 'A', pos: 0.25, label: '0,25' },
              { name: 'B', pos: 0.40, label: '2/5' },
              { name: 'C', pos: 0.55, label: '55%' },
              { name: 'D', pos: 0.80, label: '0,8' }
            ],
            stmts: [
              { text: 'Titik D menunjukkan bilangan yang sama dengan [[4||5]].', answer: true },
              { text: 'Titik B menunjukkan bilangan yang sama dengan 40%.', answer: true },
              { text: 'Titik A menunjukkan bilangan yang sama dengan [[1||4]].', answer: true },
              { text: 'Titik C terletak di sebelah kiri titik B.', answer: false }
            ],
            exp: 'D = 0,8 = 4/5 (Benar); B = 2/5 = 40% (Benar); A = 0,25 = 1/4 (Benar); C = 0,55 > B = 0,40 sehingga C di sebelah KANAN B (Salah).'
          },
          {
            key: 'nl2',
            pts: [
              { name: 'A', pos: 0.20, label: '0,2' },
              { name: 'B', pos: 0.35, label: '35%' },
              { name: 'C', pos: 0.60, label: '3/5' },
              { name: 'D', pos: 0.75, label: '0,75' }
            ],
            stmts: [
              { text: 'Titik D menunjukkan bilangan yang sama dengan [[3||4]].', answer: true },
              { text: 'Titik C menunjukkan bilangan yang sama dengan 60%.', answer: true },
              { text: 'Titik A menunjukkan bilangan yang sama dengan [[1||5]].', answer: true },
              { text: 'Titik B terletak di sebelah kanan titik C.', answer: false }
            ],
            exp: 'D = 0,75 = 3/4 (Benar); C = 3/5 = 60% (Benar); A = 0,2 = 1/5 (Benar); B = 0,35 < C = 0,60 sehingga B di sebelah KIRI C (Salah).'
          }
        ];
        const s = pick(sets);
        return {
          templateId: 'BIL_GARIS_BILANGAN_V51', fingerprint: `V51_NL|${s.key}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'category',
          visual: { type: 'number_line_01', title: 'Garis Bilangan 0 sampai 1 (20 Bagian Sama Panjang)', divs: 20, points: s.pts },
          question: 'Perhatikan letak titik A, B, C, dan D pada garis bilangan di atas. Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
          statements: s.stmts, explanation: s.exp
        };
      }
    },

    // 46. SUBBAB C: COKELAT BERPETAK KE PERSEN & TANDON AIR BERSKALA (PG / MCMA SVG)
    {
      id: 'BIL_COKELAT_TANDON_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          const lvl = pick([4, 6, 8]);
          const cap = pick([1000, 1200, 1500]);
          const filled = (cap * lvl) / 10;
          const empty = cap - filled;
          const g = gcd(lvl, 10);
          const fracStr = `[[${lvl / g}||${10 / g}]]`;
          const raw = [
            { text: `Tandon masih dapat diisi ${fmtNum(empty)} liter lagi sampai penuh.`, ok: true },
            { text: `Air di dalam tandon saat ini adalah ${fmtNum(filled - 120)} liter.`, ok: false },
            { text: `Isi tandon saat ini adalah ${fracStr} bagian.`, ok: true },
            { text: `Isi tandon saat ini adalah ${lvl * 10}%.`, ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_COKELAT_TANDON_V51', fingerprint: `V51_TANDON|${lvl}|${cap}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
            visual: { type: 'tank_scale', level: lvl, cap },
            question: 'Perhatikan ketinggian air pada skala tandon di atas (skala dibagi 10 bagian sama tinggi).\nPilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Air mencapai garis ke-${lvl} dari 10 = ${lvl * 10}% = ${fracStr} bagian = ${fmtNum(filled)} liter. Sisa kosong = ${fmtNum(cap)} − ${fmtNum(filled)} = ${fmtNum(empty)} liter.`,
            calcBlocks: [{ kind: 'sub', a: cap, b: filled, title: 'Sisa Ruang Kosong Tandon (Liter)' }]
          };
        }
        const eaten = pick([7, 9, 11, 13]);
        const pct = eaten * 5;
        const leftPct = 100 - pct;
        const opts = shuffle([`${pct}%`, `${eaten}%`, '20%', `${leftPct}%`]);
        return {
          templateId: 'BIL_COKELAT_TANDON_V51', fingerprint: `V51_CHOCO|${eaten}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'pg',
          visual: { type: 'choco_grid', cols: 5, rows: 4, eaten },
          question: 'Lala membagi sebatang cokelat berisi 20 kotak sama besar seperti gambar di atas. Bagian cokelat yang SUDAH DIMAKAN jika dinyatakan dalam persen adalah ....',
          options: opts, answerIndex: opts.indexOf(`${pct}%`),
          explanation: `Kotak yang dimakan = ${eaten} dari 20 kotak → [[${eaten}||20]] = [[${eaten} × 5||20 × 5]] = [[${pct}||100]] = ${pct}%. (Waspada: ${leftPct}% adalah yang belum dimakan).`
        };
      }
    },

    // 47. SUBBAB C: PERBANDINGAN 4 TOKO DISKON & DISKON BERTINGKAT (PG / MCMA)
    {
      id: 'BIL_DISKON_MULTI_BERTINGKAT_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'mcma'],
      build(level, qType) {
        if (qType === 'mcma') {
          // Diskon bertingkat: 20% lalu 10% (bukan 30%, melainkan 28%!)
          const p0 = pick([200000, 250000, 300000]);
          const d1 = p0 * 0.20, after1 = p0 - d1;
          const d2 = after1 * 0.10, finalP = after1 - d2;
          const totDisc = p0 - finalP;
          const raw = [
            { text: `Total potongan harga adalah ${fmtRp(totDisc)}.`, ok: true },
            { text: `Harga tas setelah diskon pertama (20%) adalah ${fmtRp(after1)}.`, ok: true },
            { text: `Harga akhir tas yang harus dibayar adalah ${fmtRp(finalP)}.`, ok: true },
            { text: 'Total potongan harga tersebut sama dengan diskon tunggal 30%.', ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_DISKON_MULTI_BERTINGKAT_V51', fingerprint: `V51_DISC_STEP|${p0}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
            question: `Sebuah tas sekolah berharga awal ${fmtRp(p0)} mendapat diskon bertingkat: diskon pertama 20%, lalu diskon tambahan 10% dari harga setelah diskon pertama.\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Diskon 1 = 20% × ${fmtRp(p0)} = ${fmtRp(d1)} → ${fmtRp(after1)}. Diskon 2 = 10% × ${fmtRp(after1)} = ${fmtRp(d2)} → akhir ${fmtRp(finalP)}. Total potongan = ${fmtRp(totDisc)} (28%, BUKAN 30%).`,
            calcBlocks: [
              { kind: 'sub', a: p0, b: d1, title: 'Harga Setelah Diskon Pertama' },
              { kind: 'sub', a: after1, b: d2, title: 'Harga Akhir Setelah Diskon Kedua' }
            ]
          };
        }
        // 4 Toko Diskon Berbeda Bentuk (Subbab C No. 5)
        const base = pick([150000, 200000]);
        const pA = base * 0.80; // diskon 1/5 = 20%
        const pB = base * 0.75; // diskon 0,25 = 25% (TERMURAH)
        const pC = base * 0.78; // diskon 22%
        const cutD = base === 150000 ? 35000 : 45000;
        const pD = base - cutD;
        const opts = shuffle([fmtRp(pA), fmtRp(pB), fmtRp(pC), fmtRp(pD)]);
        return {
          templateId: 'BIL_DISKON_MULTI_BERTINGKAT_V51', fingerprint: `V51_4TOKO|${base}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          visual: {
            type: 'item_cards', title: `Harga Awal Baju: ${fmtRp(base)}`,
            items: [
              { icon: '🏷️', name: 'Toko A', value: 'Diskon 1/5' },
              { icon: '🏷️', name: 'Toko B', value: 'Diskon 0,25' },
              { icon: '🏷️', name: 'Toko C', value: 'Diskon 22%' },
              { icon: '🏷️', name: 'Toko D', value: `Potongan ${fmtRp(cutD)}` }
            ]
          },
          question: 'Empat toko menjual baju yang sama dengan promo diskon berbeda seperti di atas. Berapakah harga baju PALING MURAH setelah dipotong diskon?',
          options: opts, answerIndex: opts.indexOf(fmtRp(pB)),
          explanation: `Toko A (20%) = ${fmtRp(pA)}; Toko B (25%) = ${fmtRp(pB)}; Toko C (22%) = ${fmtRp(pC)}; Toko D = ${fmtRp(pD)}. Termurah di Toko B (${fmtRp(pB)}).`
        };
      }
    },

    // 48. SUBBAB D: EVALUASI PENGURANGAN BERSUSUN MEMINJAM BERULANG (CATEGORY SVG)
    {
      id: 'BIL_CEK_PINJAM_BERSUSUN_V51', topic: 'bilangan', tkaFocus: true, types: ['category'],
      build(level) {
        const cases = [
          { a: 6003, b: 2758, r: 3245, topRed: '5  9  9 13', sA: '6  0  0  3', sB: '2  7  5  8', sR: '3  2  4  5', d0: 6, d0New: 5 },
          { a: 8004, b: 3469, r: 4535, topRed: '7  9  9 14', sA: '8  0  0  4', sB: '3  4  6  9', sR: '4  5  3  5', d0: 8, d0New: 7 },
          { a: 5002, b: 1647, r: 3355, topRed: '4  9  9 12', sA: '5  0  0  2', sB: '1  6  4  7', sR: '3  3  5  5', d0: 5, d0New: 4 }
        ];
        const c = pick(cases);
        return {
          templateId: 'BIL_CEK_PINJAM_BERSUSUN_V51', fingerprint: `V51_BORROW|${c.a}|${c.b}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'category',
          visual: { type: 'work_box', mode: 'borrow_sub', title: 'Pekerjaan Tika (Pengurangan Bersusun)', topRed: c.topRed, a: c.sA, b: c.sB, res: c.sR },
          question: `Tika mengerjakan pengurangan ${fmtNum(c.a)} − ${fmtNum(c.b)} secara bersusun seperti gambar di atas.\nTentukan Benar atau Salah untuk setiap pernyataan berikut!`,
          statements: [
            { text: `Untuk mengecek hasil, Tika cukup menghitung ${fmtNum(c.r)} + ${fmtNum(c.b)} = ${fmtNum(c.a + 10)}.`, answer: false },
            { text: `Angka ${c.d0} pada tempat ribuan berubah menjadi ${c.d0New}.`, answer: true },
            { text: `Hasil pengurangan Tika (${fmtNum(c.r)}) sudah benar.`, answer: true },
            { text: `Angka 0 pada tempat ratusan berubah menjadi 9 setelah terjadi peminjaman.`, answer: true }
          ],
          explanation: `Cek balik yang benar adalah ${fmtNum(c.r)} + ${fmtNum(c.b)} = ${fmtNum(c.a)} (Pernyataan 1 Salah). Ribuan ${c.d0} dipinjam 1 menjadi ${c.d0New}, ratusan 0 menjadi 10 lalu dipinjam puluhan menjadi 9, hasil ${fmtNum(c.r)} tepat.`,
          calcBlocks: [{ kind: 'sub', a: c.a, b: c.b, title: 'Verifikasi Pengurangan Bersusun' }]
        };
      }
    },

    // 49. SUBBAB D: KARTU SIFAT OPERASI PERKALIAN, DISTRIBUTIF & MODEL KEMBALIAN (MCMA / PG)
    {
      id: 'BIL_SIFAT_PERKALIAN_DISTRIBUTIF_V51', topic: 'bilangan', tkaFocus: true, types: ['mcma', 'pg'],
      build(level, qType) {
        if (qType === 'mcma') {
          const k = pick([7, 8, 9, 11]);
          const n = k * 4;
          const raw = [
            { text: `${n} × 100 : 4`, ok: true },
            { text: `25 × ${n}`, ok: true },
            { text: `${k} × 100`, ok: true },
            { text: `${Math.floor(n / 10) * 10} × 25 + ${n % 10}`, ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_SIFAT_PERKALIAN_DISTRIBUTIF_V51', fingerprint: `V51_PROP25|${n}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'mcma',
            question: `Bu Guru menuliskan ${n} × 25 di papan tulis. Dengan memanfaatkan sifat operasi (komutatif, asosiatif, distributif, dan trik ×25), pilih SEMUA kartu yang nilainya SAMA dengan ${n} × 25!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `25 = 100 : 4 → ${n}×100:4 = ${n*25} (Benar); komutatif 25×${n} (Benar); asosiatif (${k}×4)×25 = ${k}×100 (Benar). Pada distributif, angka satuan (${n%10}) juga wajib dikali 25.`
          };
        }
        if (Math.random() < 0.5) {
          // Kalimat matematika kembalian bertanda kurung (Subbab D No. 4)
          const pay = 50000, q1 = 3, p1 = 12500, q2 = 2, p2 = 4000;
          const ans = `${fmtNum(pay)} − (${q1} × ${fmtNum(p1)} + ${q2} × ${fmtNum(p2)})`;
          const opts = shuffle([
            ans,
            `${fmtNum(pay)} − ${q1} × ${fmtNum(p1)} + ${q2} × ${fmtNum(p2)}`,
            `(${fmtNum(pay)} − ${q1}) × ${fmtNum(p1)} + ${q2} × ${fmtNum(p2)}`,
            `${fmtNum(pay)} − (${q1} + ${q2}) × (${fmtNum(p1)} + ${fmtNum(p2)})`
          ]);
          return {
            templateId: 'BIL_SIFAT_PERKALIAN_DISTRIBUTIF_V51', fingerprint: 'V51_MODEL_KEMBALI',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
            question: `Ani membeli ${q1} buku tulis (@${fmtRp(p1)}) dan ${q2} pulpen (@${fmtRp(p2)}). Ani membayar dengan uang ${fmtRp(pay)}.\nKalimat matematika yang TEPAT untuk menghitung uang kembalian Ani adalah ....`,
            options: opts, answerIndex: opts.indexOf(ans),
            explanation: `Seluruh total belanja (${q1}×${fmtNum(p1)} + ${q2}×${fmtNum(p2)}) harus dikurangkan dari uang bayar, sehingga wajib diberi tanda kurung → ${ans}.`
          };
        }
        // Sifat distributif 102 × Harga (Subbab D No. 5)
        const qty = pick([102, 103]), price = pick([45000, 35000, 55000]);
        const ans = qty * price;
        const opts = shuffle([fmtRp(ans), fmtRp((qty + 1) * price), fmtRp(100 * price), fmtRp((200 - qty) * price)]);
        return {
          templateId: 'BIL_SIFAT_PERKALIAN_DISTRIBUTIF_V51', fingerprint: `V51_DIST|${qty}|${price}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
          question: `Pak Tono menjual ${qty} karung beras seharga ${fmtRp(price)}/karung. Ia menghitung menggunakan sifat distributif: ${qty} × ${fmtNum(price)} = 100 × ${fmtNum(price)} + ${qty - 100} × ${fmtNum(price)}.\nHasil penjualan beras Pak Tono adalah ....`,
          options: opts, answerIndex: opts.indexOf(fmtRp(ans)),
          explanation: `100 × ${fmtNum(price)} = ${fmtNum(100 * price)}; ${qty - 100} × ${fmtNum(price)} = ${fmtNum((qty - 100) * price)}. Dijumlahkan = ${fmtRp(ans)}.`,
          calcBlocks: [{ kind: 'add', a: 100 * price, b: (qty - 100) * price, title: 'Penjumlahan Sifat Distributif' }]
        };
      }
    },

    // 50. SUBBAB D: KOMIK EVALUASI URUTAN OPERASI & DAMPAK TANDA KURUNG (MCMA SVG)
    {
      id: 'BIL_KOMIK_URUTAN_OPERASI_V51', topic: 'bilangan', tkaFocus: true, types: ['mcma'],
      build(level) {
        const cases = [
          { a: 18, b: 6, c: 4, d: 12, e: 3, wrongLeft: 28, rightVal: 38, parenVal: 92 },
          { a: 20, b: 4, c: 6, d: 18, e: 3, wrongLeft: 42, rightVal: 38, parenVal: 138 },
          { a: 14, b: 6, c: 3, d: 15, e: 5, wrongLeft: 9, rightVal: 29, parenVal: 57 }
        ];
        const cs = pick(cases);
        const expr = `${cs.a} + ${cs.b} × ${cs.c} − ${cs.d} : ${cs.e}`;
        const raw = [
          { text: 'Jawaban Andi benar.', ok: false },
          { text: `Jika soal ditulis (${cs.a} + ${cs.b}) × ${cs.c} − ${cs.d} : ${cs.e}, hasilnya menjadi ${cs.parenVal}.`, ok: true },
          { text: 'Jawaban Bima benar.', ok: true },
          { text: `Operasi yang harus dikerjakan lebih dahulu adalah ${cs.b} × ${cs.c} dan ${cs.d} : ${cs.e}.`, ok: true }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_KOMIK_URUTAN_OPERASI_V51', fingerprint: `V51_COMIC|${cs.a}|${cs.b}|${cs.c}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
          visual: {
            type: 'comic_compare', title: `Mengerjakan Soal: ${expr}`,
            name1: 'Andi', say1: `Kukerjakan urut dari kiri. Hasilnya ${cs.wrongLeft}.`,
            name2: 'Bima', say2: `Kali dan bagi kukerjakan dulu. Hasilnya ${cs.rightVal}.`
          },
          question: `Andi dan Bima mengerjakan soal ${expr} dengan cara berbeda seperti komik di atas.\nPilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `Perkalian dan pembagian harus didahulukan (Bima Benar): ${cs.a} + ${cs.b*cs.c} − ${cs.d/cs.e} = ${cs.rightVal}. Jika diberi kurung: (${cs.a+cs.b})×${cs.c} − ${cs.d/cs.e} = ${cs.parenVal}.`,
          calcBlocks: [
            { kind: 'eq', title: 'Urutan Operasi yang Benar (Bima)', lhs: expr, steps: [`${cs.a} + ${cs.b * cs.c} − ${cs.d / cs.e}`, `${cs.a + cs.b * cs.c} − ${cs.d / cs.e}`, `${cs.rightVal}`] }
          ]
        };
      }
    },

    // 51. SUBBAB D: PERLUASAN KEBUN BARIS×KOLOM, 2 MESIN FOTOKOPI & KEMASAN BERTINGKAT (PG / CATEGORY / MCMA)
    {
      id: 'BIL_KEBUN_PERLUASAN_MESIN_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'category', 'mcma'],
      build(level, qType) {
        if (qType === 'category') {
          // 2 Mesin Fotokopi (Subbab D No. 10)
          const cases = [
            { rA: 45, rB: 30, tot: 1800 }, // tA=40, tB=60, tBoth=24
            { rA: 60, rB: 40, tot: 2400 }  // tA=40, tB=60, tBoth=24
          ];
          const c = pick(cases);
          const tA = c.tot / c.rA, tB = c.tot / c.rB, tBoth = c.tot / (c.rA + c.rB);
          return {
            templateId: 'BIL_KEBUN_PERLUASAN_MESIN_V51', fingerprint: `V51_MESIN|${c.rA}|${c.tot}`,
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            visual: {
              type: 'item_cards', title: 'Kecepatan Mesin Fotokopi Sekolah',
              items: [
                { icon: '🖨️', name: 'Mesin A', value: `${c.rA} lbr/menit` },
                { icon: '🖨️', name: 'Mesin B', value: `${c.rB} lbr/menit` },
                { icon: '📄', name: 'Tugas Cetak', value: `${fmtNum(c.tot)} lembar` }
              ]
            },
            question: 'Berdasarkan data kecepatan dua mesin fotokopi di atas, tentukan Benar atau Salah setiap pernyataan berikut!',
            statements: [
              { text: `Jika hanya memakai Mesin A, pencetakan selesai dalam ${tA} menit.`, answer: true },
              { text: 'Mesin A bekerja 2 kali lebih cepat daripada Mesin B.', answer: false },
              { text: `Jika kedua mesin dipakai bersamaan, pencetakan selesai dalam ${tBoth} menit.`, answer: true },
              { text: `Jika hanya memakai Mesin B, pencetakan selesai dalam ${tB} menit.`, answer: true }
            ],
            explanation: `Mesin A = ${fmtNum(c.tot)} : ${c.rA} = ${tA} mnt; Mesin B = ${fmtNum(c.tot)} : ${c.rB} = ${tB} mnt. Bersama = ${c.rA}+${c.rB} = ${c.rA+c.rB} lbr/mnt → ${fmtNum(c.tot)} : ${c.rA+c.rB} = ${tBoth} mnt. Rasio ${c.rA}:${c.rB} = 1,5 kali (bukan 2 kali).`,
            calcBlocks: [{ kind: 'div', a: c.tot, b: c.rA + c.rB, title: `Porogapit Kerja Bersama (${fmtNum(c.tot)} : ${c.rA + c.rB})` }]
          };
        }
        if (qType === 'mcma') {
          // Kemasan bertingkat (Subbab D No. 6)
          const perPlastik = 12, plastikPerBox = 15, totalRoti = 2160;
          const nPlastik = totalRoti / perPlastik; // 180
          const nBox = nPlastik / plastikPerBox;   // 12
          const rotiPerBox = perPlastik * plastikPerBox; // 180
          const raw = [
            { text: 'Jika 1 kardus berisi 20 plastik, kardus yang diperlukan menjadi 9 kardus.', ok: true },
            { text: `Banyak kardus yang diperlukan adalah ${nBox} kardus.`, ok: true },
            { text: `Banyak plastik yang diperlukan adalah ${nPlastik} plastik.`, ok: true },
            { text: `Setiap kardus berisi ${rotiPerBox - 20} roti.`, ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_KEBUN_PERLUASAN_MESIN_V51', fingerprint: 'V51_PACK_2160',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
            question: `Sebuah pabrik roti memproduksi ${fmtNum(totalRoti)} roti. Aturan pengemasan: 1 plastik berisi ${perPlastik} roti, dan 1 kardus berisi ${plastikPerBox} plastik.\nPilih SEMUA pernyataan yang benar!`,
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: `Plastik = 2.160 : 12 = 180 plastik. Kardus = 180 : 15 = 12 kardus. Jika 20 plastik/kardus = 180 : 20 = 9 kardus. Isi 1 kardus = 15 × 12 = 180 roti (bukan 160).`,
            calcBlocks: [{ kind: 'div', a: totalRoti, b: perPlastik, title: 'Porogapit Banyak Plastik (2.160 : 12)' }]
          };
        }
        // Perluasan kebun baris × kolom (Subbab D No. 9)
        const r = pick([12, 14, 15]), c = pick([16, 18, 20]), add = 2;
        const oldN = r * c, newN = (r + add) * (c + add), need = newN - oldN;
        const trapNoCorner = add * r + add * c;
        const opt = makePgOptions(need, 'bibit', [newN, trapNoCorner, add * c]);
        return {
          templateId: 'BIL_KEBUN_PERLUASAN_MESIN_V51', fingerprint: `V51_TREE|${r}|${c}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
          visual: { type: 'tree_grid_expand', rows: r, cols: c, addRows: add, addCols: add },
          question: `Pak Sardi memiliki kebun jeruk berbentuk persegi panjang berisi ${r} baris dengan ${c} pohon per baris. Tahun depan ia berencana menambah ${add} baris dan menambah ${add} pohon di setiap baris (tetap berbentuk persegi panjang).\nBanyak bibit jeruk BARU yang harus dibeli adalah ....`,
          ...opt,
          explanation: `Pohon lama = ${r} × ${c} = ${oldN}. Susunan baru = ${r + add} × ${c + add} = ${newN}. Bibit baru = ${newN} − ${oldN} = ${need} bibit. (Hati-hati: jangan lupakan pojok ${add}×${add} = ${add*add} pohon!).`,
          calcBlocks: [
            { kind: 'mul', a: r + add, b: c + add, title: `Total Pohon Susunan Baru (${r+add} × ${c+add})` },
            { kind: 'sub', a: newN, b: oldN, title: 'Bibit Tambahan yang Dibeli' }
          ]
        };
      }
    },

    // 52. SUBBAB E: PEKERJAAN MEMINJAM CAMPURAN, KARTU TARGET & PASANGAN DEKAT 1 1/2 (CATEGORY / MCMA / PG)
    {
      id: 'BIL_CEK_KURANG_CAMPURAN_KARTU_V51', topic: 'bilangan', tkaFocus: true, types: ['category', 'mcma', 'pg'],
      build(level, qType) {
        if (qType === 'pg') {
          // Subbab E No. 8: Pasangan pecahan paling dekat dengan 1 1/2
          const ans = '[[2||3]] dan [[3||4]]';
          const opts = shuffle([ans, '[[2||3]] dan [[5||8]]', '[[3||4]] dan [[5||8]]', 'Semua pasangan sama dekatnya']);
          return {
            templateId: 'BIL_CEK_KURANG_CAMPURAN_KARTU_V51', fingerprint: 'V51_NEAR_1HALF',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
            question: 'Bu Guru menuliskan tiga pecahan di papan tulis: [[2||3]], [[3||4]], dan [[5||8]].\nPasangan pecahan manakah yang jumlahnya PALING DEKAT dengan 1 [[1||2]]?',
            options: opts, answerIndex: opts.indexOf(ans),
            explanation: 'Samakan ke penyebut 24 (1 1/2 = 36/24): 2/3+3/4 = 34/24 (selisih 2/24); 2/3+5/8 = 31/24 (selisih 5/24); 3/4+5/8 = 33/24 (selisih 3/24). Selisih terkecil adalah 2/3 dan 3/4.',
            explanationSteps: [
              'Ubah target 1 [[1||2]] = [[36||24]].',
              '[[2||3]] + [[3||4]] = [[16||24]] + [[18||24]] = [[34||24]] → selisih [[2||24]] (paling dekat!).',
              '[[2||3]] + [[5||8]] = [[16||24]] + [[15||24]] = [[31||24]] → selisih [[5||24]].',
              '[[3||4]] + [[5||8]] = [[18||24]] + [[15||24]] = [[33||24]] → selisih [[3||24]].'
            ]
          };
        }
        if (qType === 'mcma') {
          // Subbab E No. 2: Kartu operasi pecahan hasilnya 3/4
          const raw = [
            { text: 'Kartu A: [[1||2]] + [[1||4]]', ok: true },
            { text: 'Kartu B: [[7||8]] − [[1||4]]', ok: false },
            { text: 'Kartu C: 1 − [[1||4]]', ok: true },
            { text: 'Kartu D: [[1||3]] + [[2||4]]', ok: false }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_CEK_KURANG_CAMPURAN_KARTU_V51', fingerprint: 'V51_CARDS_3_4',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'mcma',
            question: 'Bu Guru menempelkan empat kartu operasi pecahan. Pilih SEMUA kartu yang hasilnya tepat sama dengan [[3||4]]!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'Kartu A: 2/4+1/4 = 3/4 (Benar). Kartu B: 7/8−2/8 = 5/8 (Salah). Kartu C: 4/4−1/4 = 3/4 (Benar). Kartu D: 4/12+6/12 = 10/12 = 5/6 (Salah).'
          };
        }
        // Subbab E No. 1: Cek langkah meminjam pecahan campuran
        return {
          templateId: 'BIL_CEK_KURANG_CAMPURAN_KARTU_V51', fingerprint: 'V51_BORROW_MIX',
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'category',
          visual: {
            type: 'work_box', title: 'Pekerjaan Tika (Pengurangan Pecahan Campuran)',
            lines: ['3 1/4 − 1 3/4', '= 2 5/4 − 1 3/4', '= 1 2/4', '= 1 1/2']
          },
          question: 'Perhatikan langkah pengerjaan Tika di atas. Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
          statements: [
            { text: 'Hasil akhir pekerjaan Tika adalah 1 [[1||2]].', answer: true },
            { text: 'Hasil Tika dapat dicek dengan 1 [[1||2]] + 1 [[3||4]] = 3 [[1||2]].', answer: false },
            { text: 'Bilangan 3 [[1||4]] memang sama nilainya dengan 2 [[5||4]].', answer: true },
            { text: 'Tika meminjam 1 dari bilangan bulat 3 karena [[1||4]] lebih kecil daripada [[3||4]].', answer: true }
          ],
          explanation: 'Hasil akhir 1 1/2 benar. Cek balik yang benar adalah 1 1/2 + 1 3/4 = 3 1/4 (bukan 3 1/2, Pernyataan 2 Salah). Meminjam 1 = 4/4 mengubah 3 1/4 menjadi 2 5/4 (Benar).'
        };
      }
    },

    // 53. SUBBAB E: INFOGRAFIS RUTE SEGITIGA PECAHAN CAMPURAN (MCMA SVG)
    {
      id: 'BIL_RUTE_SEGITIGA_PECAHAN_V51', topic: 'bilangan', tkaFocus: true, types: ['mcma'],
      build(level) {
        const raw = [
          { text: 'Dari rumah ke kantor, lewat jalan pintas lebih dekat 1 [[1||2]] km daripada lewat pasar.', ok: false },
          { text: 'Jarak rumah → pasar → kantor lebih pendek daripada jalan pintas kantor → rumah.', ok: false },
          { text: 'Jarak seluruh perjalanan (rumah → pasar → kantor → rumah) adalah 7 [[1||2]] km.', ok: true },
          { text: 'Jarak kantor → rumah 1 [[1||2]] km lebih jauh daripada jarak pasar → kantor.', ok: true }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_RUTE_SEGITIGA_PECAHAN_V51', fingerprint: 'V51_ROUTE_TRI_1',
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'mcma',
          visual: { type: 'triangle_route', title: 'Rute Perjalanan Pak Ali', nA: 'Rumah', nB: 'Pasar', nC: 'Kantor', ab: '2 1/2 km', bc: '1 3/4 km', ac: '3 1/4 km' },
          question: 'Pak Ali berangkat dari rumah ke pasar, lalu ke kantor, dan pulang lewat jalan pintas seperti gambar di atas.\nPilih SEMUA pernyataan yang benar!',
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: 'Lewat pasar = 2 1/2 + 1 3/4 = 4 1/4 km (lebih jauh 1 km dari jalan pintas 3 1/4 km, bukan 1 1/2 km). Keliling total = 4 1/4 + 3 1/4 = 7 1/2 km (Benar). Selisih kantor-rumah & pasar-kantor = 3 1/4 − 1 3/4 = 1 1/2 km (Benar).'
        };
      }
    },

    // 54. SUBBAB E: PEMBAGIAN BILANGAN ASLI DENGAN PECAHAN & PROGRES CAT DINDING (MCMA / CATEGORY)
    {
      id: 'BIL_BAGI_PECAHAN_TARGET_CAT_V51', topic: 'bilangan', tkaFocus: true, types: ['mcma', 'category'],
      build(level, qType) {
        if (qType === 'category') {
          // Subbab E No. 10: Pengecatan dinding 3 hari (1/4, 3/8, 1/6)
          return {
            templateId: 'BIL_BAGI_PECAHAN_TARGET_CAT_V51', fingerprint: 'V51_CAT_3HARI',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            visual: {
              type: 'item_cards', title: 'Progres Pengecatan Dinding Perpustakaan',
              items: [
                { icon: '🎨', name: 'Hari ke-1', value: '1/4 bagian' },
                { icon: '🎨', name: 'Hari ke-2', value: '3/8 bagian' },
                { icon: '🎨', name: 'Hari ke-3', value: '1/6 bagian' }
              ]
            },
            question: 'Berdasarkan progres pengecatan dinding perpustakaan selama 3 hari di atas, tentukan Benar atau Salah setiap pernyataan berikut!',
            statements: [
              { text: 'Setelah dua hari, bagian dinding yang dicat belum mencapai separuh.', answer: false },
              { text: 'Bagian dinding yang belum dicat setelah hari ke-3 adalah [[5||24]].', answer: true },
              { text: 'Jika pada hari ke-4 dicat [[1||6]] bagian lagi, pengecatan dinding selesai 100%.', answer: false },
              { text: 'Setelah tiga hari, total bagian dinding yang dicat adalah [[19||24]].', answer: true }
            ],
            explanation: '2 hari = 1/4 + 3/8 = 5/8 > 1/2 (Pernyataan 1 Salah). 3 hari = 6/24 + 9/24 + 4/24 = 19/24 (Pernyataan 4 Benar). Sisa = 1 − 19/24 = 5/24 (Pernyataan 2 Benar). Hari ke-4 1/6 = 4/24 < 5/24, masih sisa 1/24 (Pernyataan 3 Salah).'
          };
        }
        // Subbab E No. 9: 5 liter : 1/4 liter = 20 gelas, target Rp50.000
        const liters = pick([5, 6]);
        const cups4 = liters * 4;
        const price = 3000;
        const rev4 = cups4 * price;
        const target = rev4 - 10000;
        const cups3 = liters * 3;
        const rev3 = cups3 * price;
        const raw = [
          { text: `Target pendapatan (${fmtRp(target)}) tercapai jika semua gelas terjual.`, ok: true },
          { text: `Susu kedelai dapat dikemas menjadi ${cups4} gelas.`, ok: true },
          { text: `Jika semua gelas terjual, pendapatan Bu Ina adalah ${fmtRp(rev4)}.`, ok: true },
          { text: `Jika gelas diganti berisi [[1||3]] liter dan harga tetap, target pendapatan tetap tercapai.`, ok: rev3 >= target }
        ];
        const sh = shuffle(raw);
        return {
          templateId: 'BIL_BAGI_PECAHAN_TARGET_CAT_V51', fingerprint: `V51_DIV_FRAC|${liters}`,
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
          question: `Bu Ina membuat ${liters} liter susu kedelai yang dikemas dalam gelas berisi [[1||4]] liter dan dijual ${fmtRp(price)}/gelas. Bu Ina menargetkan pendapatan paling sedikit ${fmtRp(target)}.\nPilih SEMUA pernyataan yang benar!`,
          options: sh.map(x => x.text),
          answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
          explanation: `${liters} : [[1||4]] = ${cups4} gelas → pendapatan = ${cups4} × ${fmtRp(price)} = ${fmtRp(rev4)} (tercapai). Jika pakai [[1||3]] liter = ${cups3} gelas → ${fmtRp(rev3)} (${rev3 >= target ? 'tercapai' : 'kurang dari target'}).`
        };
      }
    },

    // 55. SUBBAB F: KPK/FPB KOMPREHENSIF (DISISIHKAN DULU, NAMA HARI MOD 7, TALI 3 UTAS, 3 KELAS)
    {
      id: 'BIL_KPK_FPB_KOMPREHENSIF_V51', topic: 'bilangan', tkaFocus: true, types: ['pg', 'mcma', 'category'],
      build(level, qType) {
        if (qType === 'pg') {
          const sub = pick(['sisih_fpb', 'nama_hari', 'ketiga_kali']);
          if (sub === 'sisih_fpb') {
            // Subbab F No. 6: Disisihkan dulu baru FPB
            const cases = [
              { a0: 86, sa: 2, b0: 64, sb: 4, fpb: 12, trap: 2, bad: [24, 6] },
              { a0: 75, sa: 3, b0: 52, sb: 4, fpb: 24, trap: 1, bad: [12, 8] },
              { a0: 65, sa: 5, b0: 48, sb: 3, fpb: 15, trap: 1, bad: [5, 30] }
            ];
            const c = pick(cases);
            const a = c.a0 - c.sa, b = c.b0 - c.sb;
            const opts = shuffle([c.fpb, c.trap, ...c.bad]).map(x => `${x} paket`);
            return {
              templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: `V51_SISIH|${c.a0}|${c.b0}`,
              topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
              question: `Pak Udin memiliki ${c.a0} kg beras dan ${c.b0} liter minyak goreng. Ia menyisihkan ${c.sa} kg beras dan ${c.sb} liter minyak untuk keluarganya, lalu sisanya dibuat paket bantuan sebanyak-banyaknya dengan isi sama tanpa sisa.\nBanyak paket bantuan yang dapat dibuat adalah ....`,
              options: opts, answerIndex: opts.indexOf(`${c.fpb} paket`),
              explanation: `Kurangkan dulu yang disisihkan: beras = ${c.a0}−${c.sa} = ${a} kg, minyak = ${c.b0}−${c.sb} = ${b} liter. FPB(${a}, ${b}) = ${c.fpb} paket.`,
              calcBlocks: [
                { kind: 'sub', a: c.a0, b: c.sa, title: 'Sisa Beras Dibagikan' },
                { kind: 'sub', a: c.b0, b: c.sb, title: 'Sisa Minyak Dibagikan' }
              ]
            };
          }
          if (sub === 'nama_hari') {
            // Subbab F No. 8: KPK 3 bilangan -> Nama Hari (modulo 7)
            const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
            const cases = [
              { a: 3, b: 4, c: 6, k: 12, startIdx: 0 }, // Senin + 12 (5) = Sabtu
              { a: 4, b: 6, c: 8, k: 24, startIdx: 1 }, // Selasa + 24 (3) = Jumat
              { a: 3, b: 5, c: 6, k: 30, startIdx: 2 }  // Rabu + 30 (2) = Jumat
            ];
            const cs = pick(cases);
            const rem = cs.k % 7;
            const ansDay = days[(cs.startIdx + rem) % 7];
            const distractors = shuffle(days.filter(d => d !== ansDay)).slice(0, 3);
            const opts = shuffle([ansDay, ...distractors]);
            return {
              templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: `V51_DAY|${cs.k}|${cs.startIdx}`,
              topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'pg',
              question: `Tiga petugas ronda berjaga setiap ${cs.a} hari, ${cs.b} hari, dan ${cs.c} hari. Ketiganya berjaga bersama pada hari ${days[cs.startIdx]}.\nPada hari apakah ketiganya akan berjaga bersama lagi untuk berikutnya?`,
              options: opts, answerIndex: opts.indexOf(ansDay),
              explanation: `KPK(${cs.a}, ${cs.b}, ${cs.c}) = ${cs.k} hari = ${Math.floor(cs.k / 7)} minggu + ${rem} hari. Maju ${rem} hari dari ${days[cs.startIdx]} adalah hari ${ansDay}.`
            };
          }
          // Subbab F No. 5: Pertemuan ke-3 lintas bulan
          const opts = shuffle(['13 Agustus 2027', '25 Agustus 2027', '31 Agustus 2027', '6 September 2027']);
          return {
            templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: 'V51_KPK_3RD_AUG',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L2', type: 'pg',
            question: 'Mulai 1 Agustus 2027, Ani menabung setiap 4 hari sekali dan Budi setiap 6 hari sekali (pada 1 Agustus mereka menabung bersama).\nSetelah 1 Agustus 2027, mereka menabung pada hari yang sama untuk KETIGA KALINYA pada tanggal ....',
            options: opts, answerIndex: opts.indexOf('6 September 2027'),
            explanation: 'KPK(4, 6) = 12 hari. Pertemuan ke-1 = 13 Agt (+12), ke-2 = 25 Agt (+24), ke-3 = 1 Agt + 36 hari = 6 September 2027 (Agustus 31 hari).'
          };
        }
        if (qType === 'mcma') {
          // Subbab F No. 9: 3 utas tali 42, 56, 70 m
          const raw = [
            { text: 'Dengan potongan terpanjang, diperoleh total 12 potong tali.', ok: true },
            { text: 'Potongan sepanjang 7 m dapat digunakan tanpa sisa.', ok: true },
            { text: 'Potongan sepanjang 21 m dapat digunakan tanpa sisa.', ok: false },
            { text: 'Panjang potongan terpanjang yang mungkin adalah 14 m.', ok: true }
          ];
          const sh = shuffle(raw);
          return {
            templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: 'V51_TALI_3',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'mcma',
            question: 'Pak Darto memiliki tiga utas tali sepanjang 42 m, 56 m, dan 70 m yang akan dipotong sama panjang (bilangan asli dalam meter) tanpa sisa.\nPilih SEMUA pernyataan yang benar!',
            options: sh.map(x => x.text),
            answerIndices: sh.map((x, i) => x.ok ? i : -1).filter(i => i >= 0),
            explanation: 'FPB(42, 56, 70) = 14 m (terpanjang). Total potongan = 42:14 + 56:14 + 70:14 = 3 + 4 + 5 = 12 potong. 7 m adalah faktor persekutuan (bisa), sedangkan 56 tidak habis dibagi 21.'
          };
        }
        // Category (B/S 4 pernyataan): Subbab F No. 10 (3 kelas 32, 40, 48) atau No. 3 (4 masalah KPK/FPB)
        if (Math.random() < 0.5) {
          return {
            templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: 'V51_3KELAS_FPB',
            topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L3', type: 'category',
            question: 'Siswa kelas 6A (32 siswa), 6B (40 siswa), dan 6C (48 siswa) dibagi menjadi kelompok-kelompok sama banyak anggotanya (tiap kelompok dari satu kelas) dengan anggota dibuat sebanyak-banyaknya.\nTentukan Benar atau Salah setiap pernyataan berikut!',
            statements: [
              { text: 'Banyak kelompok seluruhnya adalah 15 kelompok.', answer: true },
              { text: 'Jika setiap kelompok beranggotakan 4 siswa, banyak kelompok menjadi 30.', answer: true },
              { text: 'Setiap kelompok maksimal beranggotakan 8 siswa.', answer: true },
              { text: 'Kelompok beranggotakan 6 siswa juga dapat dibentuk tanpa sisa.', answer: false }
            ],
            explanation: 'FPB(32, 40, 48) = 8 siswa/kelompok → total kelompok = 4+5+6 = 15 (Benar). Jika 4 siswa/klp = 8+10+12 = 30 klp (Benar). 32 : 6 bersisa 2 (Salah).'
          };
        }
        return {
          templateId: 'BIL_KPK_FPB_KOMPREHENSIF_V51', fingerprint: 'V51_4KASUS_KPKFPB',
          topic: 'bilangan', topicName: 'Bilangan', tkaFocus: true, level: level || 'L1', type: 'category',
          question: 'Perhatikan 4 masalah berikut:\n(1) Ani les tiap 4 hari & Budi tiap 6 hari.\n(2) 30 apel & 45 jeruk dibagi ke kantong sebanyak-banyaknya sama rata.\n(3) Pita 60 cm & 84 cm dipotong sama panjang sepanjang-panjangnya.\n(4) Lampu A berkedip tiap 8 detik & Lampu B tiap 12 detik.\nTentukan Benar atau Salah pernyataan berikut!',
          statements: [
            { text: 'Pada masalah (2), banyak kantong paling banyak adalah 15 kantong.', answer: true },
            { text: 'Pada masalah (1), Ani dan Budi les bersama lagi 12 hari kemudian.', answer: true },
            { text: 'Pada masalah (4), kedua lampu berkedip bersama lagi setelah 96 detik.', answer: false },
            { text: 'Pada masalah (3), panjang potongan terpanjang adalah 6 cm.', answer: false }
          ],
          explanation: '(2) FPB(30,45)=15 (Benar). (1) KPK(4,6)=12 (Benar). (4) KPK(8,12)=24 detik, bukan 8×12=96 (Salah). (3) FPB(60,84)=12 cm, bukan 6 cm (Salah).'
        };
      }
    }

  ];

  window.QuestionGenerator = {
    recordSeen,
    getSeenSet: () => loadSet(SEEN_FP_KEY),
    generate(topic, level, qType, tkaOnly = true, sessionUsedFps = null) {
      const seenSet = loadSet(SEEN_FP_KEY);
      const recentTpls = loadArr(RECENT_TPL_KEY);

      let candidates = TEMPLATES.filter(tpl =>
        (!tkaOnly || tpl.tkaFocus) &&
        (topic === 'all' || tpl.topic === topic) &&
        (qType === 'all' || tpl.types.includes(qType))
      );
      if (!candidates.length) {
        candidates = TEMPLATES.filter(tpl => (!tkaOnly || tpl.tkaFocus) && (topic === 'all' || tpl.topic === topic));
      }
      if (!candidates.length) candidates = TEMPLATES;

      // Prefer templates NOT in recent cooldown
      const freshCandidates = candidates.filter(tpl => !recentTpls.includes(tpl.id));
      const pool = freshCandidates.length ? freshCandidates : candidates;

      let chosenQ = null;
      for (let attempt = 0; attempt < 15; attempt++) {
        const tpl = pick(pool);
        const actualType = (qType !== 'all' && tpl.types.includes(qType)) ? qType : pick(tpl.types);
        const lvl = (level === 'all') ? pick(['L1', 'L2', 'L3']) : level;
        const q = tpl.build(lvl, actualType);
        const fp = q.fingerprint || q.question;
        const alreadySeen = seenSet.has(fp) || (sessionUsedFps && sessionUsedFps.has(fp));
        chosenQ = q;
        if (!alreadySeen) break;
      }

      chosenQ.id = 'GEN4-' + Date.now().toString(36) + '-' + rand(100, 999);
      chosenQ.isGenerated = true;
      recordTemplate(chosenQ.templateId);
      if (sessionUsedFps && chosenQ.fingerprint) sessionUsedFps.add(chosenQ.fingerprint);
      return chosenQ;
    }
  };
})();
