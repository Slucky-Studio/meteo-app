// NIMBO – widget meteo per Scriptable
// Località: tieni premuto il widget > Modifica widget > Parameter > scrivi la città.
// Se lasci Parameter vuoto usa la località qui sotto.
const LOCALITA_BASE = "Aviano"
const APP_URL = "https://slucky-studio.github.io/meteo-app/"

// ---------- Aspetto: gli stessi colori dell'app ----------
const TEMI = {
  sun:   { key: "sun",   bg: "#4B9FBB", fg: "#111111", soft: 0.66, accent: "#D5B64B", ciao: "Buona giornata di", nome: "Sole" },
  partly: { key: "partly", bg: "#6FA8AE", fg: "#111111", soft: 0.66, accent: "#D5B64B", accent2: "#F5EEF0", ciao: "Sole con qualche", nome: "Nuvola", breve: "Poco nuvoloso" },
  cloud: { key: "cloud", bg: "#93AFA5", fg: "#111111", soft: 0.66, accent: "#E7DCDF", ciao: "Una giornata di", nome: "Nuvole" },
  rain:  { key: "rain",  bg: "#233A4C", fg: "#FAEFE6", soft: 0.72, accent: "#92AFCB", ciao: "Una giornata di", nome: "Pioggia" },
  storm: { key: "storm", bg: "#18181B", fg: "#F1EBDD", soft: 0.70, accent: "#A65A5E", ciao: "Attenzione,", nome: "Temporale" },
  wind:  { key: "wind",  bg: "#9B5A58", fg: "#F6EEDB", soft: 0.78, accent: "#F3E9CF", ciao: "Una giornata di", nome: "Vento" },
  snow:  { key: "snow",  bg: "#8FB0D0", fg: "#14263A", soft: 0.70, accent: "#F6EFDD", ciao: "Una giornata di", nome: "Neve" },
  night: { key: "night", bg: "#1F2A4A", fg: "#F0EBD8", soft: 0.70, accent: "#E8DFBC", ciao: "Buona serata,", nome: "Notte" }
}
const VENTO_FORTE = 38
const SF = { sun: "sun.max.fill", partly: "cloud.sun.fill", cloud: "cloud.fill", rain: "cloud.rain.fill", storm: "cloud.bolt.fill", wind: "wind", snow: "snowflake", night: "moon.stars.fill" }

function tema(codice, giorno, vento) {
  if (codice >= 95) return TEMI.storm
  if ((codice >= 71 && codice <= 77) || codice === 85 || codice === 86) return TEMI.snow
  if (codice >= 51) return TEMI.rain
  if (vento >= VENTO_FORTE) return TEMI.wind
  if (codice > 2) return TEMI.cloud
  if (codice >= 1) return giorno ? TEMI.partly : TEMI.night
  return giorno ? TEMI.sun : TEMI.night
}

// ---------- Dati ----------
const fm = FileManager.local()
const chiave = s => s.toLowerCase().replace(/[^a-z0-9àèéìòù]+/g, "-")
const fileDi = n => fm.joinPath(fm.documentsDirectory(), "nimbo-" + chiave(n) + ".json")
function leggi(n) { try { return JSON.parse(fm.readString(fileDi(n))) } catch (e) { return null } }
function scrivi(n, o) { try { fm.writeString(fileDi(n), JSON.stringify(o)) } catch (e) {} }
async function json(url) { const r = new Request(url); r.timeoutInterval = 10; return await r.loadJSON() }

async function trovaLuogo(nome) {
  if (nome.toLowerCase() === "aviano") return { nome: "Aviano", lat: 46.0679, lon: 12.5942 }
  const salvato = leggi("luogo-" + nome)
  if (salvato) return salvato
  // "Paris, Texas": la parte dopo la virgola aiuta a scegliere quella giusta
  const [citta, zona] = nome.split(",").map(x => x.trim())
  const r = await json("https://geocoding-api.open-meteo.com/v1/search?count=10&language=it&format=json&name=" + encodeURIComponent(citta))
  const tutti = r.results || []
  let t = tutti[0]
  if (zona) t = tutti.find(x => [x.admin1, x.admin2, x.country, x.country_code].some(y => y && y.toLowerCase().includes(zona.toLowerCase()))) || t
  if (!t) return null
  const l = { nome: t.name, lat: t.latitude, lon: t.longitude }
  scrivi("luogo-" + nome, l)
  return l
}

// Stazioni ARPA FVG (le stesse dell'app)
const STAZIONI = "UDI,46.06,13.23|G010,46.07,13.24|TRS,45.65,13.77|S006,45.63,13.8|MGG,45.6,13.77|SGO,45.73,13.75|A303,45.96,12.66|A325,45.96,12.61|A021,45.95,12.5|BRU,45.9,12.53|A050,46.07,12.59|A261,46.17,12.71|PIA,46.11,12.52|C665,46.11,12.9|SAN,45.91,12.85|VIV,46.07,12.79|D200,45.87,12.77|N705,45.94,13.62|N602,45.96,13.47|CAP,45.93,13.52|GRA,45.89,13.5|343400,45.8,13.53|FOS,45.74,13.47|GRM,45.68,13.39|LIG,45.68,13.13|PAL,45.79,13.09|TRZ,45.79,13.35|CER,45.82,13.34|J405,45.9,13.31|J209,45.82,13.28|TAL,45.9,13.11|COD,45.96,12.98|LAU,45.98,13.28|PRD,46.03,13.3|CIV,46.09,13.43|SPN,46.13,13.47|MAT,46.15,13.57|FAG,46.1,13.09|E200,46.15,13.01|G200,46.16,13.21|GEM,46.28,13.14|C503,46.33,13.14|MUS,46.32,13.28|C263,46.4,13.02|ENE,46.4,12.86|C156,46.52,12.92|ZON,46.5,12.92|C203,46.53,13.02|C150,46.57,12.79|FSP,46.41,12.58|C022,46.39,12.66|136,46.57,12.68|C411,46.4,13.31|C414,46.4,13.48|C304,46.51,13.35|TAR,46.51,13.58|CDP,46.43,13.57|LSR,46.47,13.53|C423,46.37,13.3|A463,46.19,12.56|A401,46.31,12.44|B001,46.27,12.37"

async function stazioneARPA(l) {
  if (l.lat < 45.55 || l.lat > 46.68 || l.lon < 12.28 || l.lon > 13.95) return null
  let codice = null, min = 30
  for (const s of STAZIONI.split("|")) {
    const [c, a, o] = s.split(",")
    const km = Math.hypot((a - l.lat) * 111.2, (o - l.lon) * 111.2 * Math.cos(l.lat * Math.PI / 180))
    if (km < min) { min = km; codice = c }
  }
  if (!codice) return null
  try {
    const r = new Request("https://dev.meteo.fvg.it/xml/stazioni/" + codice + ".xml")
    r.timeoutInterval = 8
    const x = await r.loadString()
    const pezzo = t => (x.match(new RegExp("<" + t + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + t + ">")) || [])[1] || ""
    const ora = pezzo("meteo_data"), dì = pezzo("meteo_data_daily")
    const num = (testo, t) => {
      const m = testo.match(new RegExp("<" + t + "(?:\\s[^>]*)?>\\s*([-+]?[0-9.]+)\\s*</" + t + ">"))
      return m ? Number(m[1]) : null
    }
    // Se la stazione è ferma da più di 3 ore non la uso
    const d = ora.match(/<observation_time[^>]*>\s*(\d\d)\/(\d\d)\/(\d{4})\s+(\d\d)[.:](\d\d)/)
    if (d && Math.abs(Date.now() - Date.UTC(+d[3], d[2] - 1, +d[1], +d[4], +d[5])) > 3 * 36e5) return null
    const nuv = num(ora, "cloudiness"), tipo = num(ora, "prec_type"), mm = num(ora, "rr") || 0
    let cod = null
    if (tipo === 3) cod = mm > 1 ? 75 : 71
    else if (tipo === 2) cod = 66
    else if (tipo > 0 || mm > 0) cod = mm >= 4 ? 65 : mm >= 1 ? 63 : 61
    else if (nuv >= 1 && nuv <= 5) cod = [0, 1, 2, 3, 3][Math.floor(nuv) - 1]
    return { temp: num(ora, "t180"), umid: num(ora, "rh"), vento: num(ora, "v10"), cod, min: num(dì, "t180_min"), max: num(dì, "t180_max") }
  } catch (e) { return null }
}

// ---------- Cielo: stessa lettura dell'app ----------
// Icona di un giorno: pioggia con almeno 8 ore dal 20% in su, o 4 ore dal 50%; il temporale basta che ci sia
function iconaGiorno(base, codici, nuvole, prob, luce) {
  if (!codici.length) return base
  const temporale = codici.filter(x => x >= 95)
  if (temporale.length) return Math.max(...temporale)
  const probabili = prob.filter(p => p !== null && p !== undefined && p >= 50).length
  const gocce = prob.filter(p => p !== null && p !== undefined && p >= 20).length
  if (probabili >= 4 || gocce >= Math.max(4, Math.min(8, Math.ceil(codici.length / 2)))) {
    const bagnate = codici.filter(x => x >= 51)
    return bagnate.length ? Math.max(...bagnate) : 61
  }
  if (codici.filter(x => x === 45 || x === 48).length * 2 >= codici.length) return 45
  const ok = x => x !== null && x !== undefined
  let n = nuvole.filter((x, i) => ok(x) && luce[i])
  if (!n.length) n = nuvole.filter(ok)
  if (n.length) return daNuvole(n.reduce((a, b) => a + b, 0) / n.length)
  return base >= 51 ? 3 : base
}

// Nuvole del modello ECMWF; le velature alte contano poco.
const STRATI = ["cloud_cover_low", "cloud_cover_mid", "cloud_cover_high"]
const daNuvole = c => c < 20 ? 0 : c < 45 ? 1 : c < 75 ? 2 : 3
const correggi = (cod, c) => cod <= 3 && c !== null ? daNuvole(c) : cod

async function cieloECMWF(l) {
  try {
    const r = await json("https://api.open-meteo.com/v1/forecast?latitude=" + l.lat + "&longitude=" + l.lon +
      "&timezone=auto&forecast_days=7&models=ecmwf_ifs025&hourly=" + STRATI.join(","))
    return r.hourly || null
  } catch (e) { return null }
}

function applicaCielo(m, sky) {
  const H = m.hourly, D = m.daily
  if (!sky || !sky.time) sky = { time: [] }
  const nuvole = H.time.map(t => {
    const i = sky.time.indexOf(t)
    const [a, b, c] = STRATI.map(k => i < 0 || !sky[k] ? null : sky[k][i])
    return a === null || b === null || c === null ? null : Math.max(a, b * 0.8, c * 0.15)
  })
  H.weather_code = H.weather_code.map((cod, i) => correggi(cod, nuvole[i]))
  const n = H.time.indexOf(m.current.time.slice(0, 13) + ":00")
  if (n >= 0) m.current.weather_code = correggi(m.current.weather_code, nuvole[n])
  // Icona del giorno dalle ore di luce; per oggi contano solo le ore che restano
  D.time.forEach((g, d) => {
    const ore = H.time.map((t, i) => i).filter(i => H.time[i].startsWith(g) && (d > 0 || i >= n))
    D.weather_code[d] = iconaGiorno(D.weather_code[d], ore.map(i => H.weather_code[i]), ore.map(i => nuvole[i]), ore.map(i => H.precipitation_probability[i]), ore.map(i => H.is_day[i] === 1))
    const p = ore.map(i => H.precipitation_probability[i]).filter(x => x !== null)
    if (d === 0 && p.length) D.precipitation_probability_max[0] = Math.max(...p)
  })
}

// Sole realmente arrivato a terra, visto dal satellite (solo di giorno, circa 20 minuti di ritardo)
async function cieloSatellite(l, adesso) {
  try {
    const giorno = adesso.slice(0, 10)
    const r = await json("https://satellite-api.open-meteo.com/v1/archive?latitude=" + l.lat + "&longitude=" + l.lon +
      "&hourly=shortwave_radiation,terrestrial_radiation&models=satellite_radiation_seamless&temporal_resolution=native&timezone=auto" +
      "&start_date=" + giorno + "&end_date=" + giorno)
    const h = r.hourly
    for (let i = h.time.length - 1; i >= 0; i--) {
      const terra = h.shortwave_radiation[i], cima = h.terrestrial_radiation[i]
      if (terra === null || cima === null || h.time[i] > adesso) continue
      if ((new Date(adesso) - new Date(h.time[i])) / 6e4 > 90 || cima < 150) return null
      const q = terra / cima
      return q >= 0.55 ? 0 : q >= 0.45 ? 1 : q >= 0.3 ? 2 : 3
    }
  } catch (e) {}
  return null
}

async function scarica(l) {
  const u = "https://api.open-meteo.com/v1/forecast?latitude=" + l.lat + "&longitude=" + l.lon +
    "&timezone=auto&forecast_days=7&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset" +
    "&hourly=temperature_2m,relative_humidity_2m,weather_code,precipitation_probability,wind_speed_10m,is_day"
  const [m, s, sky] = await Promise.all([json(u), stazioneARPA(l), cieloECMWF(l)])
  if (!m.hourly || !m.daily || !m.current) throw new Error("dati incompleti")
  applicaCielo(m, sky)
  const sat = m.current.is_day === 1 ? await cieloSatellite(l, m.current.time) : null
  return { quando: Date.now(), m, s, sat }
}

async function meteo(l) {
  let d
  try { d = await scarica(l); scrivi("dati-" + l.nome + l.lat, d) }
  catch (e) { d = leggi("dati-" + l.nome + l.lat); if (!d) return null }
  const { m, s } = d
  const vecchio = Date.now() - d.quando > 45 * 6e4
  const adesso = new Date(Date.now() + m.utc_offset_seconds * 1000).toISOString().slice(0, 16)
  const H = m.hourly, D = m.daily
  let h = H.time.length - 1
  while (h > 0 && H.time[h] > adesso) h--
  const g = D.time.indexOf(adesso.slice(0, 10))
  if (g < 0) return null
  const v = (a, b) => a === null || a === undefined ? b : a
  const st = !vecchio && s ? s : {}
  const C = m.current
  const ora = vecchio
    ? { temp: H.temperature_2m[h], umid: H.relative_humidity_2m[h], vento: H.wind_speed_10m[h], cod: H.weather_code[h], giorno: H.is_day[h] === 1 }
    : { temp: v(st.temp, C.temperature_2m), umid: v(st.umid, C.relative_humidity_2m), vento: v(st.vento, C.wind_speed_10m), cod: v(st.cod, C.weather_code), giorno: C.is_day === 1 }
  // Il satellite corregge solo il cielo (e la nebbia): pioggia e neve restano
  if (!vecchio && ora.giorno && d.sat !== null && d.sat !== undefined && [0, 1, 2, 3, 45, 48].includes(ora.cod)) ora.cod = d.sat
  const t = Object.assign({}, tema(ora.cod, ora.giorno, ora.vento))
  if (ora.cod === 45 || ora.cod === 48) t.nome = "Nebbia"
  const ore = []
  for (let i = h; i < Math.min(h + 24, H.time.length); i++) ore.push({
    ora: i === h ? "Ora" : H.time[i].slice(11, 13), temp: i === h ? ora.temp : H.temperature_2m[i], pioggia: v(H.precipitation_probability[i], 0),
    icona: i === h ? t.key : tema(H.weather_code[i], H.is_day[i] === 1, H.wind_speed_10m[i]).key
  })
  const nomi = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"]
  const giorni = []
  for (let i = g; i < D.time.length; i++) giorni.push({
    nome: i === g ? "Oggi" : nomi[new Date(D.time[i] + "T12:00:00Z").getUTCDay()],
    max: D.temperature_2m_max[i], min: D.temperature_2m_min[i], pioggia: v(D.precipitation_probability_max[i], 0),
    icona: tema(D.weather_code[i], true, 0).key
  })
  giorni[0].max = Math.max(v(st.max, -99), giorni[0].max, ora.temp)
  giorni[0].min = Math.min(v(st.min, giorni[0].min), ora.temp)
  const mesi = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"]
  const lunghi = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"]
  const oggi = new Date(adesso + ":00Z")
  return {
    luogo: l.nome, t, ...ora, ore, giorni, pioggia: giorni[0].pioggia,
    alba: D.sunrise[g].slice(11), tramonto: D.sunset[g].slice(11),
    data: lunghi[oggi.getUTCDay()] + " " + oggi.getUTCDate() + " " + mesi[oggi.getUTCMonth()],
    vecchio: vecchio ? new Date(d.quando + m.utc_offset_seconds * 1000).toISOString().slice(11, 16) : null
  }
}

// ---------- Disegno ----------
const gradi = n => Math.round(n) + "°"
function misto(a, b, q) { // mescola due colori, così le decorazioni restano pulite
  const c = [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - q) + parseInt(b.substr(i, 2), 16) * q))
  return "#" + c.map(x => x.toString(16).padStart(2, "0")).join("")
}

class Tela {
  constructor(w, h, k) {
    this.c = new DrawContext(); this.k = k
    this.c.size = new Size(w, h); this.c.opaque = true; this.c.respectScreenScale = true
    this.w = w / k; this.h = h / k
  }
  fondo(col) { this.c.setFillColor(new Color(col)); this.c.fillRect(new Rect(0, 0, this.w * this.k, this.h * this.k)) }
  cerchio(x, y, r, col) { const k = this.k; this.c.setFillColor(new Color(col)); this.c.fillEllipse(new Rect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k)) }
  anello(x, y, r, sp, col) { const k = this.k; this.c.setStrokeColor(new Color(col)); this.c.setLineWidth(sp * k); this.c.strokeEllipse(new Rect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k)) }
  pillola(x, y, w, h, col) { const k = this.k, p = new Path(); p.addRoundedRect(new Rect(x * k, y * k, w * k, h * k), h * k / 2, h * k / 2); this.c.setFillColor(new Color(col)); this.c.addPath(p); this.c.fillPath() }
  riga(x, y, w, col) { const k = this.k; this.c.setFillColor(new Color(col)); this.c.fillRect(new Rect(x * k, y * k, w * k, 0.8 * k)) }
  linea(x1, y1, x2, y2, sp, col, tonda) {
    const k = this.k, p = new Path(); p.move(new Point(x1 * k, y1 * k)); p.addLine(new Point(x2 * k, y2 * k))
    this.c.setStrokeColor(new Color(col)); this.c.setLineWidth(sp * k); this.c.addPath(p); this.c.strokePath()
    if (tonda) { this.cerchio(x1, y1, sp / 2, col); this.cerchio(x2, y2, sp / 2, col) }
  }
  // Tracciato SVG: f trasforma le coordinate; sp = spessore linea, altrimenti pieno
  svg(d, f, col, sp) {
    const k = this.k, p = new Path(), capi = []
    const P = (x, y) => { const q = f(x, y); return new Point(q[0] * k, q[1] * k) }
    const n = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)/g)
    let i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0
    const v = () => Number(n[i++])
    const curva = (a, b, e, g, u, w) => { p.addCurve(P(u, w), P(a, b), P(e, g)); cx = e; cy = g; x = u; y = w }
    while (i < n.length) {
      if (/[a-zA-Z]/.test(n[i])) c = n[i++]
      const rel = c === c.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0, C = c.toUpperCase()
      if (C === "Z") { p.closeSubpath(); capi.pop(); x = sx; y = sy; continue }
      if (C === "M") { if (capi.length) capi[capi.length - 1].push([x, y]); x = ox + v(); y = oy + v(); sx = x; sy = y; p.move(P(x, y)); capi.push([[x, y]]); c = rel ? "l" : "L"; cx = x; cy = y; continue }
      if (C === "L") { x = ox + v(); y = oy + v(); p.addLine(P(x, y)) }
      else if (C === "H") { x = ox + v(); p.addLine(P(x, y)) }
      else if (C === "V") { y = oy + v(); p.addLine(P(x, y)) }
      else if (C === "C") { curva(ox + v(), oy + v(), ox + v(), oy + v(), ox + v(), oy + v()); continue }
      else if (C === "S") { curva(2 * x - cx, 2 * y - cy, ox + v(), oy + v(), ox + v(), oy + v()); continue }
      else if (C === "A") {
        let r = v(); v(); v(); const largo = v(), verso = v(), ex = ox + v(), ey = oy + v()
        const dist = Math.hypot(ex - x, ey - y); r = Math.max(r, dist / 2)
        const a = Math.sqrt(Math.max(0, r * r - dist * dist / 4)) * (largo === verso ? -1 : 1)
        const mx = (x + ex) / 2 - a * (ey - y) / dist, my = (y + ey) / 2 + a * (ex - x) / dist
        const a1 = Math.atan2(y - my, x - mx); let da = Math.atan2(ey - my, ex - mx) - a1
        if (verso && da < 0) da += 2 * Math.PI
        if (!verso && da > 0) da -= 2 * Math.PI
        const parti = Math.ceil(Math.abs(da) / 1.5), q = da / parti, t = 4 / 3 * Math.tan(q / 4)
        for (let j = 0; j < parti; j++) {
          const b = a1 + q * j, e = b + q
          curva(mx + r * (Math.cos(b) - t * Math.sin(b)), my + r * (Math.sin(b) + t * Math.cos(b)),
            mx + r * (Math.cos(e) + t * Math.sin(e)), my + r * (Math.sin(e) - t * Math.cos(e)), mx + r * Math.cos(e), my + r * Math.sin(e))
        }
        x = ex; y = ey
      }
      cx = x; cy = y
    }
    this.c.addPath(p)
    if (!sp) { this.c.setFillColor(new Color(col)); this.c.fillPath(); return }
    this.c.setStrokeColor(new Color(col)); this.c.setLineWidth(sp * k); this.c.strokePath()
    if (capi.length && capi[capi.length - 1].length < 2) capi[capi.length - 1].push([x, y])
    for (const s of capi) for (const q of s) { const z = f(q[0], q[1]); this.cerchio(z[0], z[1], sp / 2, col) }
  }
  testo(s, x, y, w, dim, col, o = {}) {
    const k = this.k
    // Non esiste un modo per misurare il testo: lo stimo e lo riduco se rischia di non starci
    const largo = t => [...t].reduce((a, c) => a + (/[il.,:;'°| ]/.test(c) ? 0.32 : /[MWmw]/.test(c) ? 0.9 : /[A-Z%]/.test(c) ? 0.72 : 0.57), 0) * (o.forte ? 1.12 : 1)
    if (largo(s) * dim > w) dim = Math.max(dim * 0.72, w / largo(s))
    while (largo(s) * dim > w && s.length > 3) s = s.replace(/…$/, "").slice(0, -1).trim() + "…"
    this.c.setFont(new Font(o.forte ? "Futura-Bold" : "Futura-Medium", dim * k))
    this.c.setTextColor(new Color(col, o.alfa || 1))
    if (o.al === "c") this.c.setTextAlignedCenter(); else if (o.al === "d") this.c.setTextAlignedRight(); else this.c.setTextAlignedLeft()
    this.c.drawTextInRect(s, new Rect(x * k, y * k, w * k, dim * 1.5 * k))
  }
}

// Il "°" di Futura resta staccato dal numero: lo disegno io, più vicino
const cifre = n => String(Math.round(n))
const larghezza = (s, dim) => [...s].reduce((a, c) => a + (c === "-" ? 0.32 : 0.55), 0) * dim
function temp(T, n, x, y, w, dim, col, o = {}) {
  const s = cifre(n), lw = larghezza(s, dim), tot = lw + 0.3 * dim
  const x0 = o.al === "c" ? x + (w - tot) / 2 : x
  T.testo(s, x0, y, lw + dim * 0.4, dim, col, { alfa: o.alfa })
  const colore = o.alfa ? misto(o.bg, col, o.alfa) : col
  T.anello(x0 + lw + 0.18 * dim, y + 0.4 * dim, 0.105 * dim, Math.max(1, 0.068 * dim), colore)
  return tot
}

// Goccia dell'app: cerchio con la punta in alto a destra
function goccia(x, y, r) {
  const c = -43 * Math.PI / 180, R = 1.72 * r, o = Math.acos(r / R)
  const s = (e, q) => (x + Math.cos(e) * q).toFixed(2) + " " + (y + Math.sin(e) * q).toFixed(2)
  return "M" + s(c, R) + " L" + s(c + o, r) + " A" + r + " " + r + " 0 1 1 " + s(c - o, r) + " Z"
}

function iconaMeteo(T, key, x, y, dim, col, bg) {
  const s = dim / 48, f = (a, b) => [x + a * s, y + b * s], c = (a, b, r, q) => T.cerchio(x + a * s, y + b * s, r * s, q || col)
  if (key === "sun") c(24, 24, 14)
  if (key === "night") { c(24, 24, 14); c(31, 19, 12, bg) }
  if (key === "partly") { c(30, 18, 12); c(14, 32, 10, bg); c(25, 28, 13, bg); c(33, 34, 9, bg); c(14, 32, 8); c(25, 28, 11); c(33, 34, 7); T.svg("M14 33h19v7H14z", f, col) }
  if (key === "cloud") { c(17, 27, 9); c(28, 21, 11); c(35, 29, 8); T.svg("M15 36h20v-8H15z", f, col) }
  if (key === "rain") for (const g of [[14, 21, 7.5], [33, 17, 6], [27, 37, 7]]) T.svg(goccia(...g), f, col)
  if (key === "storm") T.svg("M28 3L12 27h9l-4 18 19-26h-10l5-16z", f, col)
  if (key === "wind") { T.svg("M6 17h24c5 0 5-7 0-7", f, col, 3.5 * s); T.svg("M6 26h32c6 0 6 8 0 8", f, col, 3.5 * s); T.svg("M6 35h14", f, col, 3.5 * s) }
  if (key === "snow") for (const a of [0, 60, 120]) { const q = a * Math.PI / 180, u = 15 * Math.cos(q), w = 15 * Math.sin(q); T.linea(...f(24 - u, 24 - w), ...f(24 + u, 24 + w), 3 * s, col, true) }
}

const SEGNI = {
  vento: ["M3 9h10.5a2.5 2.5 0 1 0-2.5-2.5", "M3 13h14a2.5 2.5 0 1 1-2.5 2.5", "M3 17h6"],
  pioggia: ["M7 15a4.5 4.5 0 0 1-.4-9 5.5 5.5 0 0 1 10.6 1.4A3.8 3.8 0 0 1 17 15", "M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"],
  umid: ["M12 3.5s6 6.2 6 10.4a6 6 0 0 1-12 0C6 9.7 12 3.5 12 3.5z"],
  alba: ["M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0", "M12 3v6M12 3L9.2 5.8M12 3l2.8 2.8"],
  tramonto: ["M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0", "M12 9V3M12 9L9.2 6.2M12 9l2.8-2.8"]
}
function segno(T, nome, x, y, dim, col) { const s = dim / 24; for (const d of SEGNI[nome]) T.svg(d, (a, b) => [x + a * s, y + b * s], col, 1.6 * s) }

// La grande forma nell'angolo, con le stesse misure dell'app
function scena(T, t, s) {
  const W = T.w, H = T.h, A = t.accent, m = q => misto(t.bg, A, q)
  const giu = { rain: 142, snow: 142, wind: 142 }[t.key] || 47
  const f = (x, y) => [W - (390 - x) * s, (y - giu) * s]
  const c = (x, y, r, col) => T.cerchio(...f(x, y), r * s, col || A)
  let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
  const pezzi = Math.round(W * H / 1900)
  if (t.key === "partly") {
    c(400, -12, 238)
    const n = t.accent2
    c(238, 182, 46, n); c(308, 148, 72, n); c(384, 174, 58, n)
    T.svg("M238 170 H470 V228 H238 Z", f, n)
  }
  if (t.key === "sun") {
    for (const [r, q] of [[355, 0.38], [470, 0.24], [585, 0.13]]) T.anello(...f(400, -12), r * s, 1.6, m(q))
    c(400, -12, 238)
  }
  if (t.key === "night") {
    for (let i = 0; i < pezzi; i++) { const x = caso() * W, y = caso() * H, r = 0.7 + caso() * 1.4, q = m(0.3 + caso() * 0.3); T.linea(x - r, y, x + r, y, 0.6, q); T.linea(x, y - r, x, y + r, 0.6, q) }
    c(400, -12, 208); const o = misto(A, t.bg, 0.13); c(262, 34, 13, o); c(352, 158, 15, o); c(300, 112, 7, o)
  }
  if (t.key === "cloud") {
    if (t.nome === "Nebbia") for (let i = 0; i < 3; i++) T.pillola(W - 46 + (i % 2) * 8, 70 + i * 9, 60, 3.5, m(0.45))
    T.svg("M250 -40 H470 V200 H385 L322 140 L275 85 L248 20 Z", f, A)
    c(252, 14, 60); c(278, 86, 54); c(330, 138, 56); c(396, 178, 62)
  }
  if (t.key === "rain" || t.key === "storm") for (let i = 0; i < pezzi; i++) { const x = caso() * W, y = caso() * H, l = 5 + caso() * 6; T.linea(x, y, x - l * 0.22, y + l, 0.9, m(0.22 + caso() * 0.2)) }
  if (t.key === "rain") for (const g of [[316, 208, 42], [224, 222, 27], [306, 322, 40]]) T.svg(goccia(...g), f, A)
  if (t.key === "storm") T.svg("M322 -30 L254 132 L306 132 L268 264 L404 96 L346 96 L404 -30 Z", f, A)
  if (t.key === "wind") for (const d of ["M440 206 H312 C286 206 286 168 312 168 C330 168 332 188 319 190", "M440 234 H284 C250 234 250 284 284 284 C306 284 308 258 292 257", "M440 262 H348 C322 262 322 302 348 302 C366 302 367 281 354 280"]) T.svg(d, f, A, 10 * s)
  if (t.key === "snow") {
    for (let i = 0; i < pezzi; i++) T.cerchio(caso() * W, caso() * H, 0.7 + caso() * 1.1, m(0.55))
    for (const [x, y, r, sp] of [[314, 212, 52, 6], [214, 196, 25, 3.6], [330, 326, 33, 4.2]]) for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.2, q = (e, l, u, w) => [u + Math.cos(e) * l, w + Math.sin(e) * l]
      T.linea(...f(x, y), ...f(...q(a, r, x, y)), sp * s, A, true)
      for (const z of [0.45, 0.72]) { const n = q(a, r * z, x, y); for (const l of [-0.95, 0.95]) T.linea(...f(...n), ...f(...q(a + l, r * 0.24, ...n)), sp * s, A, true) }
    }
  }
}

function colonneOre(T, M, x0, x1, y, quante, passo, conPioggia) {
  const t = M.t, cw = (x1 - x0) / quante
  for (let i = 0; i < quante; i++) {
    const o = M.ore[i * passo]; if (!o) break
    const x = x0 + cw * i
    T.testo(o.ora, x, y, cw, 11, t.fg, { al: "c", alfa: t.soft })
    iconaMeteo(T, o.icona, x + cw / 2 - 10, y + 15, 20, t.fg, t.bg)
    temp(T, o.temp, x, y + 35, cw, 13, t.fg, { al: "c" })
    if (conPioggia) T.testo(o.pioggia + "%", x, y + 51, cw, 10, t.fg, { al: "c", alfa: t.soft })
  }
}

const SCHERMI = { 956: [170, 364, 382], 932: [170, 364, 382], 926: [170, 364, 382], 896: [169, 360, 379], 874: [162, 344, 366], 852: [158, 338, 354], 844: [158, 338, 354], 812: [155, 329, 345], 736: [157, 348, 351], 667: [148, 321, 324] }

function disegna(M, formato) {
  const sc = Device.screenSize(), [p, l, g] = SCHERMI[Math.round(Math.max(sc.width, sc.height))] || SCHERMI[896]
  const [w, h, bw, bh] = formato === "small" ? [p, p, 169, 169] : formato === "large" ? [l, g, 360, 379] : [l, p, 360, 169]
  const T = new Tela(w, h, Math.min(w / bw, h / bh)), t = M.t, F = t.fg, S = { alfa: t.soft }
  const W = T.w, X = 16, filo = misto(t.bg, F, 0.5)
  T.fondo(t.bg)
  const luogo = M.vecchio ? M.luogo + " · " + M.vecchio : M.luogo

  if (formato === "small") {
    scena(T, t, 0.34)
    T.testo(luogo, X, 13, 88, 13, F)
    temp(T, M.temp, X - 3, 34, 128, 62, F)
    T.testo(t.nome, X, 109, 137, 17, F, { forte: true })
    let dx = X + temp(T, M.giorni[0].max, X, 134, 40, 12.5, F, { alfa: t.soft, bg: t.bg })
    T.testo("/", dx + 3, 134, 10, 12.5, F, S)
    temp(T, M.giorni[0].min, dx + 12, 134, 40, 12.5, F, { alfa: t.soft, bg: t.bg })
    segno(T, "pioggia", W - X - 51, 134, 17, F)
    T.testo(M.pioggia + "%", W - X - 34, 134, 35, 12.5, F, { al: "d" })
  } else if (formato === "medium") {
    scena(T, t, 0.42)
    T.testo(luogo, X, 11, 108, 13, F)
    temp(T, M.temp, X - 3, 21, 122, 56, F)
    T.testo(t.nome, 140, 11, 112, 16, F, { forte: true })
    const righe = [["pioggia", M.pioggia + "%"], ["vento", Math.round(M.vento) + " km/h"], ["umid", Math.round(M.umid) + "%"]]
    righe.forEach((r, i) => { segno(T, r[0], 139, 35 + i * 17, 15, F); T.testo(r[1], 159, 34.5 + i * 17, 74, 12, F) })
    T.riga(X, 94, W - 2 * X, filo)
    colonneOre(T, M, X - 8, W - X + 8, 101, 8, 1, false)
  } else {
    scena(T, t, 0.62)
    T.testo(t.ciao, X + 2, 14, 160, 13, F)
    T.testo(t.nome, X + 2, 29, 175, 28, F, { forte: true })
    temp(T, M.temp, X - 2, 57, 200, 78, F)
    T.testo(luogo, X + 2, 151, 150, 16, F)
    T.testo(M.data, W - X - 172, 153, 170, 13, F, Object.assign({ al: "d" }, S))
    T.riga(X, 179, W - 2 * X, filo)
    const dati = [["pioggia", M.pioggia + "%", 58], ["vento", Math.round(M.vento) + " km/h", 80], ["umid", Math.round(M.umid) + "%", 58], ["alba", M.alba, 66], ["tramonto", M.tramonto, 66]]
    let x = X
    for (const [n, v, largo] of dati) { segno(T, n, x, 186, 16, F); T.testo(v, x + 18, 185.5, largo - 18, 12, F); x += largo }
    T.riga(X, 210, W - 2 * X, filo)
    colonneOre(T, M, X - 8, W - X + 8, 217, 8, 2, true)
    T.riga(X, 288, W - 2 * X, filo)
    const gg = M.giorni.slice(0, 6), cw = (W - 2 * X + 16) / 6
    gg.forEach((d, i) => {
      const a = X - 8 + cw * i
      T.testo(d.nome, a, 294, cw, 12, F, { al: "c", alfa: i ? t.soft : 1 })
      iconaMeteo(T, d.icona, a + cw / 2 - 12, 311, 24, F, t.bg)
      temp(T, d.max, a, 335, cw, 13, F, { al: "c" })
      temp(T, d.min, a, 351, cw, 12, F, { al: "c", alfa: t.soft, bg: t.bg })
    })
  }
  return T.c.getImage()
}

// ---------- Schermata di blocco (colori decisi da iOS) ----------
function blocco(w, M, tipo) {
  if (tipo === "accessoryInline") { w.addText(gradi(M.temp) + " " + (M.t.breve || M.t.nome) + " · " + M.luogo); return }
  if (tipo === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true
    const s = w.addStack(); s.layoutVertically(); s.centerAlignContent()
    const r = s.addStack(); r.addSpacer(); const i = r.addImage(SFSymbol.named(SF[M.t.key]).image); i.imageSize = new Size(20, 20); i.tintColor = Color.white(); r.addSpacer()
    const q = s.addStack(); q.addSpacer(); const x = q.addText(gradi(M.temp)); x.font = new Font("Futura-Medium", 20); x.minimumScaleFactor = 0.6; q.addSpacer()
    return
  }
  const a = w.addStack(); a.centerAlignContent()
  const i = a.addImage(SFSymbol.named(SF[M.t.key]).image); i.imageSize = new Size(18, 18); i.tintColor = Color.white(); a.addSpacer(5)
  const x = a.addText(gradi(M.temp) + " " + (M.t.breve || M.t.nome)); x.font = new Font("Futura-Bold", 17); x.lineLimit = 1; x.minimumScaleFactor = 0.6
  for (const r of [M.luogo + "  " + gradi(M.giorni[0].max) + " / " + gradi(M.giorni[0].min), "Pioggia " + M.pioggia + "%  Vento " + Math.round(M.vento)]) {
    const y = w.addText(r); y.font = new Font("Futura-Medium", 13); y.lineLimit = 1; y.minimumScaleFactor = 0.7
  }
}

async function crea(formato, nome) {
  const w = new ListWidget()
  w.url = APP_URL
  w.refreshAfterDate = new Date(Date.now() + 20 * 6e4)
  let M = null, errore = "Senza rete: riprovo tra poco"
  try { const l = await trovaLuogo(nome); if (l) M = await meteo(l); else errore = "Non trovo “" + nome + "”" } catch (e) {}
  if (!M) {
    w.backgroundColor = new Color(TEMI.night.bg)
    const x = w.addText(errore); x.font = new Font("Futura-Medium", 14); x.textColor = new Color(TEMI.night.fg); x.minimumScaleFactor = 0.6
    return w
  }
  if (formato.startsWith("accessory")) { blocco(w, M, formato); return w }
  w.setPadding(0, 0, 0, 0)
  w.backgroundColor = new Color(M.t.bg)
  w.backgroundImage = disegna(M, formato)
  w.addSpacer()
  return w
}

// ---------- Avvio ----------
const citta = (args.widgetParameter || "").trim() || LOCALITA_BASE
if (config.runsInWidget || config.runsInAccessoryWidget) {
  const f = config.widgetFamily || "medium"
  Script.setWidget(await crea(f === "extraLarge" ? "large" : f, citta))
} else {
  const a = new Alert()
  a.title = "Nimbo"; a.message = "Anteprima per " + citta
  a.addAction("Piccolo"); a.addAction("Medio"); a.addAction("Grande"); a.addCancelAction("Chiudi")
  const s = await a.presentSheet()
  if (s >= 0) {
    const f = ["small", "medium", "large"][s], w = await crea(f, citta)
    await (f === "small" ? w.presentSmall() : f === "medium" ? w.presentMedium() : w.presentLarge())
  }
}
Script.complete()
