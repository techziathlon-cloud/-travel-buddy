/* ==========================================================================
   Travel Buddy — app.js
   Curated corridors, UI rendering, galleries, wishlist, saved trips,
   30-minute reminder and the Quick Login gate before Google Maps.
   Depends on taskBrain.js (window.TaskBrain).
   ========================================================================== */
(function () {
  "use strict";

  var TB = window.TaskBrain;

  /* ---------------- Photos (Wikimedia Commons, stable redirect URLs) ----------------
     Special:FilePath resolves a Commons file name to a resized image. Every file
     name below was opened and checked visually on Commons on 13 Dec 2026. */
  function wm(file, width) {
    return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(file) + "?width=" + (width || 960);
  }
  function photos(list) { return list.map(function (f) { return { file: f, src: wm(f), thumb: wm(f, 160) }; }); }

  var FALLBACK_IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A6ABF"/><stop offset="1" stop-color="#27A5A4"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/><path d="M0 300 L160 180 L260 250 L380 130 L520 240 L640 170 L640 400 L0 400Z" fill="#0F172A" opacity=".35"/><circle cx="500" cy="90" r="34" fill="#F8FAFC" opacity=".85"/><text x="32" y="370" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#F8FAFC">Travel Buddy</text></svg>'
  );

  /* ---------------- Cities (for custom routes) ---------------- */
  var CITIES = {
    "Bengaluru":      { name: "Bengaluru", lat: 12.9716, lng: 77.5946, mapsQuery: "Bengaluru, Karnataka" },
    "Puducherry":     { name: "Puducherry", lat: 11.9416, lng: 79.8083, mapsQuery: "Puducherry" },
    "Goa":            { name: "Goa (Panaji)", lat: 15.4909, lng: 73.8278, mapsQuery: "Panaji, Goa" },
    "Coorg":          { name: "Coorg (Madikeri)", lat: 12.4244, lng: 75.7382, mapsQuery: "Madikeri, Karnataka" },
    "Mysuru":         { name: "Mysuru", lat: 12.2958, lng: 76.6394, mapsQuery: "Mysuru, Karnataka" },
    "Chennai":        { name: "Chennai", lat: 13.0827, lng: 80.2707, mapsQuery: "Chennai, Tamil Nadu" },
    "Hyderabad":      { name: "Hyderabad", lat: 17.3850, lng: 78.4867, mapsQuery: "Hyderabad, Telangana" },
    "Kochi":          { name: "Kochi", lat: 9.9312, lng: 76.2673, mapsQuery: "Kochi, Kerala" },
    "Ooty":           { name: "Ooty", lat: 11.4102, lng: 76.6950, mapsQuery: "Ooty, Tamil Nadu" },
    "Hampi":          { name: "Hampi", lat: 15.3350, lng: 76.4600, mapsQuery: "Hampi, Karnataka" },
    "Chikkamagaluru": { name: "Chikkamagaluru", lat: 13.3161, lng: 75.7720, mapsQuery: "Chikkamagaluru, Karnataka" }
  };
  var CITY_ALIASES = {
    "bangalore": "Bengaluru", "bengaluru": "Bengaluru", "blr": "Bengaluru",
    "pondicherry": "Puducherry", "pondy": "Puducherry", "puducherry": "Puducherry",
    "goa": "Goa", "panaji": "Goa", "panjim": "Goa",
    "coorg": "Coorg", "kodagu": "Coorg", "madikeri": "Coorg",
    "mysore": "Mysuru", "mysuru": "Mysuru", "chennai": "Chennai", "madras": "Chennai",
    "hyderabad": "Hyderabad", "kochi": "Kochi", "cochin": "Kochi", "ooty": "Ooty", "udhagamandalam": "Ooty",
    "hampi": "Hampi", "chikmagalur": "Chikkamagaluru", "chikkamagaluru": "Chikkamagaluru"
  };

  /* ---------------- Curated corridors ---------------- */
  var CORRIDORS = [
    {
      id: "blr-pondy",
      label: "Bengaluru → Puducherry",
      from: "Bengaluru", to: "Puducherry",
      km: 310, tollOneWay: 350,
      tollNote: "Estimate for a car via Electronic City, Attibele and Krishnagiri plazas, then state highways via Tiruvannamalai. Check NHAI's Rajmargyatra app for today's rates.",
      bestLeave: { time: "05:30", reason: "Clear Hosur Road and Electronic City before 7 AM, breakfast near Krishnagiri around 7:30, and reach Puducherry by early afternoon." },
      via: "via Krishnagiri, Tiruvannamalai and Gingee",
      dest: {
        blurb: "French Quarter lanes, a seaside promenade and slow cafés. Walk Rock Beach at sunrise and White Town after dark.",
        photos: photos([
          "Beach Promenade, Pondicherry, India.jpg",
          "Pondicherry, Promenade Beach, Bay of Bengal, India.jpg",
          "Pondicherry-French Quarter-WUS02277.jpg"
        ])
      },
      stops: [
        { id: "krp-dam", type: "scenic", name: "Krishnagiri (KRP) Dam", lat: 12.4847, lng: 78.1852,
          mapsQuery: "KRP Dam, Krishnagiri, Tamil Nadu", costPP: 0,
          desc: "Wide reservoir views a few minutes off NH44. A calm place to stretch after the city exit.",
          photos: photos(["Krishnagiri KRP Dam.jpg", "KRISHNAGIRI DAM.jpg", "Krishnagiri Dam.jpg"]) },
        { id: "kgi-breakfast", type: "breakfast", name: "Krishnagiri highway breakfast", lat: 12.5186, lng: 78.2137,
          mapsQuery: "Krishnagiri, Tamil Nadu", costPP: 150,
          desc: "Pure-veg highway restaurants cluster around the Krishnagiri bypass: idli-vada, ghee roast dosa and strong filter coffee.",
          photos: photos(["Masala dosa 01.jpg", "Idli vada in sambar.jpg", "South Indian Breakfast Idli Vada Sambar Chutney.JPG"]) },
        { id: "tvm-temple", type: "scenic", name: "Arunachaleswarar Temple, Tiruvannamalai", lat: 12.2319, lng: 79.0677,
          mapsQuery: "Arunachaleswarar Temple, Tiruvannamalai", costPP: 0,
          desc: "One of South India's largest temple complexes, with towering gopurams beneath Arunachala hill. Dress modestly; footwear stays outside.",
          photos: photos(["Tiruvannamalai Temple Gopuram.jpg", "ARUNACHALESWARAR - panoramio.jpg", "Tiruvannamalai arunachaleswarar kovil.jpg"]) },
        { id: "tvm-lunch", type: "lunch", name: "Tiruvannamalai banana-leaf meals", lat: 12.2253, lng: 79.0747,
          mapsQuery: "Tiruvannamalai, Tamil Nadu", costPP: 250,
          desc: "Early-lunch option: unlimited Tamil meals on a banana leaf with sambar, rasam, kootu and payasam. Temple-town messes start serving from about 11:30 AM.",
          photos: photos(["South Indian Banana Leaf Meal.jpg", "A Thali, famous South Indian meal served on a banana leaf.jpg", "South indian meals 24.jpg"]) },
        { id: "gingee", type: "scenic", name: "Gingee Fort", lat: 12.2531, lng: 79.4169,
          mapsQuery: "Gingee Fort, Tamil Nadu", costPP: 25,
          desc: "The 'Troy of the East': three fortified hills joined by walls. Rajagiri's climb takes about 90 minutes return; the lower ramparts take 20.",
          photos: photos(["Gingee Fort panorama.jpg", "Gingee Raja fort.jpg", "Fort of Raje Ghur, Gingee.jpg"]) },
        { id: "tindivanam-coffee", type: "coffee", name: "Tindivanam filter-coffee break", lat: 12.2340, lng: 79.6550,
          mapsQuery: "Tindivanam, Tamil Nadu", costPP: 60,
          desc: "Last highway town before the coast. A tumbler of frothy degree coffee keeps the driver sharp for the final stretch.",
          photos: photos(["Foaming filter coffee.jpg", "Indian filter coffee in Dabarah.jpg", "South Indian Filter Kaapi aka Coffee 01.jpg"]) },
        { id: "auroville", type: "lunch", name: "Auroville lunch & Matrimandir", lat: 12.0070, lng: 79.8106,
          mapsQuery: "Auroville Visitors Centre", costPP: 300,
          desc: "Wholesome, mostly organic lunch at the Visitors Centre cafés, then the viewing point for the golden Matrimandir. Free entry; passes are issued at the centre.",
          photos: photos(["Matrimandir, Auroville 01.jpg", "Matrimandir, Auroville 02.jpg", "Matrimandir Auroville Pondicherry.jpg"]) }
      ],
      defaultSelected: ["kgi-breakfast", "tvm-temple", "gingee", "tindivanam-coffee", "auroville"]
    },
    {
      id: "blr-goa",
      label: "Bengaluru → Goa",
      from: "Bengaluru", to: "Goa",
      km: 590, tollOneWay: 1050,
      tollNote: "Estimate for a car on NH48 to Hubballi (roughly 8 FASTag plazas), then via Dharwad, Anmod Ghat and Ponda. Check NHAI's Rajmargyatra app for today's rates.",
      bestLeave: { time: "05:00", reason: "A 590 km day. Leave by 5 AM to clear Tumakuru Road before traffic and cross Anmod Ghat in daylight." },
      via: "via Tumakuru, Chitradurga, Hubballi and Anmod Ghat",
      dest: {
        blurb: "Portuguese-era Fontainhas, Fort Aguada at sunset and the long sands of Calangute. Monsoon turns the hinterland emerald.",
        photos: photos([
          "Streets of Fontainhas, Panaji (03).jpg",
          "Fort Aguada, Goa, India.jpg",
          "Calangute-beach.jpg",
          "Aguada Fort Top View, North Goa.jpg"
        ])
      },
      stops: [
        { id: "kyatsandra", type: "breakfast", name: "Kyatsandra thatte idli, Tumakuru", lat: 13.3197, lng: 77.1386,
          mapsQuery: "Kyatsandra, Tumakuru, Karnataka", costPP: 120,
          desc: "Plate-sized, cloud-soft thatte idlis with butter and chutney, right on NH48. A Bengaluru road-trip ritual.",
          photos: photos(["Thatte Idli.jpg", "Thatte Idli (2).jpg", "Authentic South Indian Ghee Podi Thatte Idli Served on a Banana Leaf with Chutneys.jpg"]) },
        { id: "chitradurga", type: "scenic", name: "Chitradurga Fort", lat: 14.2186, lng: 76.3990,
          mapsQuery: "Chitradurga Fort, Karnataka", costPP: 25,
          desc: "Seven rings of granite walls wrapped around boulder hills. Go early: the rocks heat up fast after 11 AM.",
          photos: photos(["Ramparts of the Fort, Chitradurga.jpg", "Chitradurga fort Image (10), Karnataka, India.jpg", "Chitradurga fort Image (8), Karnataka, India.jpg"]) },
        { id: "davanagere", type: "breakfast", name: "Davanagere benne dosa", lat: 14.4644, lng: 75.9218,
          mapsQuery: "Davanagere, Karnataka", costPP: 140,
          desc: "Late-breakfast option: the city's famous butter-crisp dosas with potato palya and coconut chutney.",
          photos: photos(["Davanagere Benne Dosa.jpg", "Benne dosa (butter dosa).jpg", "Masala dosa 01.jpg"]) },
        { id: "hubballi-lunch", type: "lunch", name: "Hubballi North Karnataka oota", lat: 15.3647, lng: 75.1240,
          mapsQuery: "Hubballi, Karnataka", costPP: 220,
          desc: "Jolada rotti (jowar flatbread) with ennegai brinjal, kaalu palya and curd: hearty, wholesome and very local.",
          photos: photos(["Jolada rotti making - Stage06.jpg", "Jolada rotti making - Stage05.jpg", "A thali served on banana leaf during a wedding, south India.jpg"]) },
        { id: "unkal", type: "coffee", name: "Unkal Lake, Hubballi", lat: 15.3720, lng: 75.1060,
          mapsQuery: "Unkal Lake, Hubballi", costPP: 60,
          desc: "Lakeside promenade with a Swami Vivekananda statue. A shaded coffee break before the ghat section.",
          photos: photos(["Unkal lake.jpg", "Unkal Lake near Chandramouleshwara temple hubli.JPG", "Unakal Lake in Hubli, Karnataka, India..jpg"]) },
        { id: "mollem", type: "scenic", name: "Mollem & Dudhsagar Falls", lat: 15.3900, lng: 74.2290,
          mapsQuery: "Mollem, Goa", costPP: 500,
          desc: "Gateway to Dudhsagar Falls by forest-department jeep safari (seasonal; usually shut in peak monsoon). Budget 3 to 4 hours if you go.",
          photos: photos(["Dudhsagar Falls,Goa.jpg", "Dudhsagar falls (4266264965).jpg", "Dudhsagar falls (4267012126).jpg"]) }
      ],
      defaultSelected: ["kyatsandra", "chitradurga", "hubballi-lunch", "unkal"]
    },
    {
      id: "blr-coorg",
      label: "Bengaluru → Coorg",
      from: "Bengaluru", to: "Coorg",
      km: 265, tollOneWay: 330,
      tollNote: "Estimate for a car on the Bengaluru–Mysuru expressway (two plazas). Check NHAI's Rajmargyatra app for today's rates.",
      bestLeave: { time: "06:00", reason: "Get onto the Mysuru expressway before 7 AM, then take the Kushalnagar ghat roads in full daylight." },
      via: "via the Mysuru expressway, Srirangapatna and Kushalnagar",
      dest: {
        blurb: "Misty coffee estates, Abbey Falls and Raja's Seat sunsets. Pack a light jacket even in summer.",
        photos: photos([
          "Abbey falls - Madikeri.jpg",
          "Raja's Seat (Madikeri) (6).jpg",
          "Coffee Shade Trees Paddy Fields Coorg Feb24 R16 07670.jpg",
          "Abbey Falls in Madikeri , Coorg.jpg"
        ])
      },
      stops: [
        { id: "ramanagara", type: "scenic", name: "Ramanagara hills", lat: 12.7210, lng: 77.2810,
          mapsQuery: "Ramanagara, Karnataka", costPP: 0,
          desc: "Granite boulder hills beside the highway, famous with climbers and film buffs alike. Best in the soft early-morning light.",
          photos: photos(["Ramanagara Hills (10306067976).jpg", "SRS hills, Ramanagara.jpg", "Ramanagara .jpg"]) },
        { id: "maddur", type: "breakfast", name: "Maddur vada, Maddur", lat: 12.5840, lng: 77.0440,
          mapsQuery: "Maddur, Karnataka", costPP: 120,
          desc: "Crisp onion-semolina vadas born in this town. Take the Maddur exit off the expressway for the original.",
          photos: photos(["Maddur vada.JPG", "Maddur vade.jpg", "Maddur vada and Gulab jamun.jpg"]) },
        { id: "srirangapatna", type: "scenic", name: "Ranganathaswamy Temple, Srirangapatna", lat: 12.4244, lng: 76.6797,
          mapsQuery: "Ranganathaswamy Temple, Srirangapatna", costPP: 0,
          desc: "Island-town temple on the Kaveri, minutes off the expressway. Tipu Sultan's summer palace is close by.",
          photos: photos(["Ranganathaswamy Temple, Srirangapatna - Wide Shot.jpg", "Ranganathaswamy Temple, Srirangapatna - Zoomed.jpg", "Outer Wall SW Ranganatha Swamy Temple Srirangapatna Jan24 A7C 08954.jpg"]) },
        { id: "mysuru-palace", type: "scenic", name: "Mysuru Palace", lat: 12.3052, lng: 76.6552,
          mapsQuery: "Mysore Palace, Mysuru", costPP: 120,
          desc: "The Wodeyars' Indo-Saracenic palace, on the way to the Hunsur road. Budget 45 minutes for a quick walk-through.",
          photos: photos(["Mysore Palace Morning.jpg", "Mysore Palace (1).jpg", "Mysore Palace Windows.jpg"]) },
        { id: "bylakuppe", type: "lunch", name: "Bylakuppe Tibetan lunch & Golden Temple", lat: 12.4302, lng: 75.9660,
          mapsQuery: "Namdroling Monastery, Bylakuppe", costPP: 220,
          desc: "Steaming thukpa and veg momos at the camp eateries, then the serene Namdroling monastery with its gilded Buddhas.",
          photos: photos(["Bylakuppe - Namdroling Monastery 10.JPG", "Bylakuppe - Namdroling Monastery 11.JPG", "Bylakuppe - Namdroling Monastery 40.JPG"]) },
        { id: "suntikoppa", type: "coffee", name: "Coorg estate coffee, Suntikoppa", lat: 12.4590, lng: 75.8340,
          mapsQuery: "Suntikoppa, Karnataka", costPP: 80,
          desc: "Roadside estate outlets on the last climb to Madikeri sell freshly brewed Coorg coffee and pepper. Buy beans to take home.",
          photos: photos(["Coffee Coconuts Pepper Estate Coorg Feb24 A7C 09365.jpg", "Ripe Seeds Coffee Robusta Coorg Karnataka India Feb24 D72 25688.jpg", "Flower Buds Coffee Robusta Coorg Feb24 D72 25939.jpg"]) }
      ],
      defaultSelected: ["maddur", "srirangapatna", "mysuru-palace", "bylakuppe", "suntikoppa"]
    }
  ];

  var DEFAULTS = { fuelPrice: 103, mileage: 15, travellers: 2, speed: 55 };
  var LS = { profile: "tb_profile_v1", wish: "tb_wishlist_v1", trips: "tb_trips_v1", reminder: "tb_reminder_v1" };

  /* ---------------- State ---------------- */
  var state = {
    corridor: null,         // curated corridor or null for custom routes
    origin: null, dest: null,
    selected: [],           // ids of curated stops
    custom: [],             // {id, type:'custom', name, mapsQuery}
    filter: "all",
    foodTouched: false,
    tollTouched: false,
    kmTouched: false
  };
  var reminderTimer = null;
  var lastFocus = null;

  /* ---------------- Helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function fmtTime(d) { return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }); }
  function fmtDateTime(d) {
    return d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
  }
  function fmtDur(min) {
    var h = Math.floor(min / 60), m = Math.round(min % 60);
    return (h ? h + "h " : "") + m + "m";
  }
  function toLocalInput(d) {
    var p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function resolveCity(text) {
    var key = String(text || "").trim().toLowerCase().replace(/\s*\(.*\)\s*/, "");
    var canon = CITY_ALIASES[key];
    if (canon) return { key: canon, place: CITIES[canon] };
    var t = String(text || "").trim();
    return t ? { key: null, place: { name: t, mapsQuery: t } } : null;
  }
  function findCorridor(fromKey, toKey) {
    for (var i = 0; i < CORRIDORS.length; i++) {
      if (CORRIDORS[i].from === fromKey && CORRIDORS[i].to === toKey) return CORRIDORS[i];
    }
    return null;
  }
  function departureDate() {
    var v = $("departInput").value;
    var d = v ? new Date(v) : null;
    return d && !isNaN(d) ? d : nextMorning("05:30");
  }
  function nextMorning(hhmm) {
    var parts = hhmm.split(":");
    var d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(+parts[0], +parts[1], 0, 0);
    return d;
  }

  /* ---------------- Image fallback (CSP-safe, no inline handlers) ---------------- */
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.src !== FALLBACK_IMG) {
      img.src = FALLBACK_IMG;
      img.classList.add("is-fallback");
    }
  }, true);

  /* ---------------- Gallery ---------------- */
  function galleryHTML(gid, title, list) {
    var first = list[0] || { src: FALLBACK_IMG };
    var thumbs = list.map(function (p, i) {
      return '<button type="button" class="thumb" data-gallery="' + gid + '" data-index="' + i + '"' +
        (i === 0 ? ' aria-current="true"' : "") + ' aria-label="Show photo ' + (i + 1) + " of " + list.length + " of " + esc(title) + '">' +
        '<img src="' + esc(p.thumb) + '" alt="" loading="lazy" decoding="async" width="64" height="48"></button>';
    }).join("");
    return '<div class="gallery-main"><img id="gm-' + gid + '" src="' + esc(first.src) + '" alt="' + esc(title) + ', photo 1" loading="lazy" decoding="async">' +
      '<span class="gallery-count" id="gc-' + gid + '">1 / ' + list.length + '</span></div>' +
      '<div class="gallery-thumbs" role="group" aria-label="' + esc(title) + ' photos">' + thumbs + "</div>";
  }
  var galleries = {};
  function registerGallery(gid, title, list) { galleries[gid] = { title: title, list: list }; }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".thumb");
    if (!btn) return;
    var g = galleries[btn.getAttribute("data-gallery")];
    var i = +btn.getAttribute("data-index");
    if (!g) return;
    var main = $("gm-" + btn.getAttribute("data-gallery"));
    main.classList.remove("is-fallback");
    main.src = g.list[i].src;
    main.alt = g.title + ", photo " + (i + 1);
    $("gc-" + btn.getAttribute("data-gallery")).textContent = (i + 1) + " / " + g.list.length;
    btn.parentNode.querySelectorAll(".thumb").forEach(function (t) { t.removeAttribute("aria-current"); });
    btn.setAttribute("aria-current", "true");
  });

  /* ---------------- Route selection ---------------- */
  function applyRoute(fromText, toText, opts) {
    var f = resolveCity(fromText), t = resolveCity(toText);
    if (!f || !t) { toast("Please enter both From and To."); return; }
    var corridor = f.key && t.key ? findCorridor(f.key, t.key) : null;
    var reversed = false;
    if (!corridor && f.key && t.key) { corridor = findCorridor(t.key, f.key); reversed = !!corridor; }

    state.corridor = corridor;
    state.reversed = reversed;
    state.origin = f.place;
    state.dest = t.place;
    state.selected = corridor ? corridor.defaultSelected.slice() : [];
    state.custom = (opts && opts.keepCustom) ? state.custom : [];
    state.tollTouched = false; state.kmTouched = false; state.foodTouched = false;
    if (corridor && !state.departTouched) {
      $("departInput").value = toLocalInput(nextMorning(TB.bestTimeToLeave(corridor, 0).time));
    }

    $("fromInput").value = f.key || f.place.name;
    $("toInput").value = t.key || t.place.name;
    document.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(!!corridor && !reversed && c.getAttribute("data-corridor") === corridor.id));
    });
    renderAll();
  }

  function curatedStops() { return state.corridor ? state.corridor.stops : []; }
  function selectedStops() {
    var chosen = curatedStops().filter(function (s) { return state.selected.indexOf(s.id) !== -1; });
    return TB.orderStops(state.origin, state.dest, chosen).concat(state.custom);
  }
  function routeKm() {
    if (state.kmTouched) return +$("kmInput").value || 0;
    if (state.corridor) return state.corridor.km;
    if (typeof state.origin.lat === "number" && typeof state.dest.lat === "number") {
      return Math.round(TB.roadKm(state.origin, state.dest));
    }
    return 0;
  }

  /* ---------------- Rendering ---------------- */
  function renderAll() {
    renderSummary();
    renderDestination();
    renderStops();
    renderTimelineAndCost();
    renderSaved();
  }

  function renderSummary() {
    var c = state.corridor;
    var title = state.origin.name + " → " + state.dest.name;
    $("routeTitle").textContent = title;
    $("routeSubtitle").textContent = c ? ("Curated corridor " + c.via + (state.reversed ? " (stops shown in reverse order)" : "") + ".")
      : "Custom route. Add your own stops below; distance is a straight-line estimate you can edit in the cost panel.";
    $("syncRoute").textContent = title;
    var best = TB.bestTimeToLeave(c, 0);
    $("statLeave").textContent = best.time.replace(/^0/, "") + " AM";
    $("statLeaveWhy").textContent = best.reason;
    $("tollNote").textContent = c ? c.tollNote : "Toll varies by route. Enter your estimate from the NHAI Rajmargyatra app or Google Maps.";
  }

  function renderDestination() {
    var c = state.corridor;
    var dest = state.dest;
    $("destName").textContent = dest.name;
    var list = c ? c.dest.photos : [];
    if (c && state.reversed) {
      // Heading back to Bengaluru: show the corridor's destination photos as trip inspiration.
      $("destBlurb").textContent = "Heading home to " + dest.name + ". Stops are the same corridor in reverse.";
    } else {
      $("destBlurb").textContent = c ? c.dest.blurb : "We don't have a curated guide for this destination yet. Your route will still open in Google Maps with every stop you add.";
    }
    $("destCard").hidden = !list.length;
    if (list.length) {
      registerGallery("dest", dest.name, list);
      $("destGallery").innerHTML = galleryHTML("dest", dest.name, list);
    }
    var wid = "dest:" + (c ? c.id : dest.name);
    setWishBtn($("destWish"), wid);
    $("destWish").setAttribute("data-wish", wid);
    $("destWish").setAttribute("data-wish-name", dest.name);
  }

  function renderStops() {
    var stops = curatedStops();
    if (state.corridor && state.reversed) stops = TB.orderStops(state.origin, state.dest, stops);
    else if (state.corridor) stops = TB.orderStops(state.origin, state.dest, stops);
    var visible = stops.filter(function (s) {
      if (state.filter === "all") return true;
      if (state.filter === "coffee") return s.type === "coffee" || s.type === "scenic";
      return s.type === state.filter;
    });
    $("noStops").hidden = stops.length > 0;
    var labels = { breakfast: "🍳 Breakfast", lunch: "🍛 Lunch", coffee: "☕ Coffee stop", scenic: "🏞 Scenic" };
    $("stopGrid").innerHTML = visible.map(function (s) {
      var sel = state.selected.indexOf(s.id) !== -1;
      var kmFrom = Math.round(TB.roadKm(state.origin, s) * (state.corridor ? state.corridor.km / TB.roadKm(CITIES[state.corridor.from], CITIES[state.corridor.to]) : 1));
      registerGallery(s.id, s.name, s.photos);
      return '<article class="stop-card' + (sel ? " selected" : "") + '" data-stop="' + s.id + '">' +
        '<div class="gallery">' + galleryHTML(s.id, s.name, s.photos) + "</div>" +
        '<div class="stop-body">' +
          '<div class="stop-meta"><span class="badge ' + s.type + '">' + labels[s.type] + '</span>' +
          '<span class="badge km">~' + kmFrom + " km from " + esc(state.origin.name) + "</span>" +
          (s.costPP ? '<span class="badge km">~' + inr(s.costPP) + " pp</span>" : "") + "</div>" +
          "<h3>" + esc(s.name) + "</h3><p>" + esc(s.desc) + "</p>" +
          '<div class="stop-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm btn-add" data-toggle="' + s.id + '" aria-pressed="' + sel + '">' + (sel ? "✓ On route" : "+ Add to route") + "</button>" +
            '<button type="button" class="btn btn-ghost btn-sm btn-wish" data-wish="stop:' + s.id + '" data-wish-name="' + esc(s.name) + '" aria-pressed="false">♡ Wishlist</button>' +
          "</div></div></article>";
    }).join("");
    $("stopGrid").querySelectorAll(".btn-wish").forEach(function (b) { setWishBtn(b, b.getAttribute("data-wish")); });
  }

  function renderTimelineAndCost() {
    var stops = selectedStops();
    var depart = departureDate();
    var km = routeKm();
    var plan = TB.computeETAs(depart, state.origin, state.dest, stops, {
      avgSpeedKmph: DEFAULTS.speed,
      totalKm: km || undefined
    });
    var hasGeo = typeof state.origin.lat === "number" && typeof state.dest.lat === "number";
    var totalMin = (plan.arrival - depart) / 60000;

    $("statKm").textContent = km ? km + " km" : "–";
    $("statKmNote").textContent = state.corridor ? "Typical road distance " + state.corridor.via : (hasGeo ? "Straight-line × 1.25 estimate" : "Enter distance in the cost panel");
    $("statTime").textContent = km ? fmtDur(totalMin) : "–";
    $("statArrive").textContent = km ? "Arrive ~" + fmtTime(plan.arrival) + " · " + fmtDur(plan.driveMinutes) + " driving" : "Arrival time needs a distance";
    $("speedLabel").textContent = DEFAULTS.speed;

    // Timeline
    var html = '<li class="tl-item"><span class="tl-dot" aria-hidden="true"></span><div class="tl-card"><span class="tl-name">Start: ' + esc(state.origin.name) +
      '</span><span class="tl-time">' + fmtTime(depart) + "</span></div></li>";
    plan.legs.forEach(function (leg) {
      var s = leg.stop;
      var isCustom = s.type === "custom";
      html += '<li class="tl-item' + (leg.isDestination ? " dest" : "") + '"><span class="tl-dot" aria-hidden="true"></span><div class="tl-card">' +
        '<span class="tl-name">' + (leg.isDestination ? "Arrive: " : "") + esc(s.name) + "</span>" +
        '<span class="tl-time">' + (km ? fmtTime(leg.arrive) : "–") + "</span>" +
        '<span class="tl-sub">' + (isCustom ? "Your stop · time estimated" : (leg.legKm ? "+" + leg.legKm + " km" : "")) +
        (leg.dwellMin ? " · " + leg.dwellMin + " min stop" : "") +
        (leg.isDestination ? "" : ' · <button type="button" class="tl-remove" data-remove="' + esc(s.id) + '">Remove</button>') + "</span></div></li>";
    });
    $("timeline").innerHTML = html;

    // Sync bar
    var n = stops.length;
    $("syncMeta").textContent = n + " stop" + (n === 1 ? "" : "s") + (km ? " · " + km + " km · ~" + fmtDur(totalMin) : "") +
      (n > TB.MAX_WAYPOINTS ? " · first " + TB.MAX_WAYPOINTS + " go to Maps" : "");

    // Cost inputs: fill defaults unless the traveller has edited them
    if (!state.kmTouched) $("kmInput").value = km || "";
    if (!state.tollTouched) $("tollAmt").value = state.corridor ? state.corridor.tollOneWay : 0;
    if (!state.foodTouched) {
      var food = stops.reduce(function (sum, s) { return sum + (s.costPP || 0); }, 0);
      $("foodPP").value = food;
    }
    renderCost();
    renderReminder(depart);
  }

  function renderCost() {
    var c = TB.estimateCost({
      km: $("kmInput").value, mileageKmpl: $("mileage").value, fuelPricePerL: $("fuelPrice").value,
      tollOneWay: $("tollAmt").value, travellers: $("travellers").value, foodPerPerson: $("foodPP").value
    });
    $("cFuel").textContent = inr(c.fuel) + " (" + c.litres + " L)";
    $("cToll").textContent = inr(c.toll);
    $("cFood").textContent = inr(c.food);
    $("cTotal").textContent = inr(c.total);
    $("cPP").textContent = inr(c.perPerson);
    return c;
  }

  /* ---------------- Reminder ---------------- */
  function reminderAt(depart) { return new Date(depart.getTime() - 30 * 60000); }
  function renderReminder(depart) {
    var at = reminderAt(depart);
    $("reminderTime").textContent = fmtDateTime(at);
    var details = "Travel Buddy: leave at " + fmtTime(depart) + " for " + state.origin.name + " → " + state.dest.name +
      ". Stops: " + (selectedStops().map(function (s) { return s.name; }).join(", ") || "none") +
      ". Route: " + TB.buildMapsUrl(state.origin, state.dest, selectedStops()).url;
    $("gcalLink").href = TB.buildCalendarUrl("🚗 Leave in 30 min: " + state.origin.name + " → " + state.dest.name, at, 30, details, state.origin.mapsQuery || state.origin.name);
  }

  function armReminder(at, label) {
    clearTimeout(reminderTimer);
    var ms = at.getTime() - Date.now();
    if (ms <= 0) return false;
    // Browsers cap setTimeout at ~24.8 days; we re-arm on load anyway.
    reminderTimer = setTimeout(function () {
      var msg = "⏰ 30 minutes to departure: " + label;
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Travel Buddy", { body: msg, icon: "favicon.svg" }); } catch (e) { /* ignore */ }
      }
      window.alert(msg);
      save(LS.reminder, null);
      $("reminderStatus").textContent = "";
    }, Math.min(ms, 2147000000));
    return true;
  }

  function setReminder() {
    var depart = departureDate();
    var at = reminderAt(depart);
    if (at.getTime() <= Date.now()) {
      $("reminderStatus").textContent = "That departure is less than 30 minutes away. Pick a later time.";
      return;
    }
    var label = state.origin.name + " → " + state.dest.name + " at " + fmtTime(depart);
    var done = function () {
      armReminder(at, label);
      save(LS.reminder, { at: at.toISOString(), label: label });
      $("reminderStatus").textContent = "Reminder set for " + fmtDateTime(at) + ". Keep this tab open, or add it to Google Calendar.";
      toast("Reminder set ✓");
    };
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then(done, done);
    } else { done(); }
  }

  /* ---------------- Wishlist ---------------- */
  function getWish() { return load(LS.wish, []); }
  function isWished(id) { return getWish().some(function (w) { return w.id === id; }); }
  function setWishBtn(btn, id) {
    var on = isWished(id);
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "♥ Saved" : (btn.id === "destWish" ? "♡ Save to Wishlist" : "♡ Wishlist");
  }
  function toggleWish(id, name) {
    var list = getWish();
    var i = list.findIndex(function (w) { return w.id === id; });
    if (i >= 0) list.splice(i, 1);
    else list.unshift({ id: id, name: name, route: state.origin.name + " → " + state.dest.name, addedAt: new Date().toISOString() });
    save(LS.wish, list);
    renderSaved();
    return i < 0;
  }

  /* ---------------- Saved trips ---------------- */
  function currentTrip() {
    var stops = selectedStops();
    var maps = TB.buildMapsUrl(state.origin, state.dest, stops);
    var cost = renderCost();
    return {
      id: uid(),
      corridorId: state.corridor ? state.corridor.id : null,
      from: state.origin.name, to: state.dest.name,
      fromInput: $("fromInput").value, toInput: $("toInput").value,
      departure: departureDate().toISOString(),
      stops: stops.map(function (s) { return { id: s.id, name: s.name, type: s.type, mapsQuery: s.mapsQuery || s.name }; }),
      km: routeKm(),
      estCost: cost,
      mapsUrl: maps.url,
      savedAt: new Date().toISOString()
    };
  }
  function saveTrip(trip) {
    var trips = load(LS.trips, []);
    trips.unshift(trip);
    save(LS.trips, trips.slice(0, 20));
    renderSaved();
  }
  function renderSaved() {
    var wish = getWish();
    $("wishEmpty").hidden = wish.length > 0;
    $("wishList").innerHTML = wish.map(function (w) {
      return '<li><div class="li-main"><strong>' + esc(w.name) + '</strong><span class="small muted">' + esc(w.route) + '</span></div>' +
        '<div class="li-actions"><button type="button" class="link-btn danger" data-unwish="' + esc(w.id) + '" aria-label="Remove ' + esc(w.name) + ' from wishlist">Remove</button></div></li>';
    }).join("");
    var trips = load(LS.trips, []);
    $("tripEmpty").hidden = trips.length > 0;
    $("tripList").innerHTML = trips.map(function (t) {
      return '<li><div class="li-main"><strong>' + esc(t.from) + " → " + esc(t.to) + '</strong><span class="small muted">' +
        esc(fmtDateTime(new Date(t.departure))) + " · " + t.stops.length + " stops · ~" + inr(t.estCost.total) + "</span></div>" +
        '<div class="li-actions"><button type="button" class="link-btn" data-loadtrip="' + esc(t.id) + '">Load</button>' +
        '<a class="link-btn" href="' + esc(t.mapsUrl) + '" target="_blank" rel="noopener">Maps</a>' +
        '<button type="button" class="link-btn danger" data-deltrip="' + esc(t.id) + '" aria-label="Delete trip">✕</button></div></li>';
    }).join("");
  }
  function loadTrip(id) {
    var t = load(LS.trips, []).find(function (x) { return x.id === id; });
    if (!t) return;
    $("departInput").value = toLocalInput(new Date(t.departure));
    applyRoute(t.fromInput, t.toInput);
    var curatedIds = curatedStops().map(function (s) { return s.id; });
    state.selected = t.stops.filter(function (s) { return curatedIds.indexOf(s.id) !== -1; }).map(function (s) { return s.id; });
    state.custom = t.stops.filter(function (s) { return s.type === "custom"; }).map(function (s) { return { id: s.id, type: "custom", name: s.name, mapsQuery: s.mapsQuery }; });
    renderStops(); renderTimelineAndCost();
    location.hash = "#planner";
    toast("Trip loaded");
  }

  /* ---------------- Profile / Quick Login ---------------- */
  function getProfile() { return load(LS.profile, null); }
  function renderProfile() {
    var p = getProfile();
    var b = $("navUser");
    if (p && p.name) {
      b.hidden = false;
      b.textContent = "👋 " + p.name.split(" ")[0];
      b.setAttribute("aria-label", "Signed in as " + p.name + ". Sign out");
      b.title = "Sign out";
    } else { b.hidden = true; }
  }

  function openMaps(url) {
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url; // pop-up blocked (common on iOS in-app browsers)
  }

  function onMapsClick() {
    var trip = currentTrip();
    var stops = selectedStops();
    if (stops.length > TB.MAX_WAYPOINTS) toast("Google Maps takes up to " + TB.MAX_WAYPOINTS + " stops in a link. The first " + TB.MAX_WAYPOINTS + " were added.");
    var profile = getProfile();
    if (profile) {
      openMaps(trip.mapsUrl);
      saveTrip(trip);
      TB.sendToDrive(buildPayload("trip_opened", profile, trip));
      return;
    }
    openLogin();
  }

  function buildPayload(event, profile, trip) {
    return {
      eventId: uid(),
      event: event,
      submittedAt: new Date().toISOString(),
      source: "travel-buddy-web",
      profile: { name: profile.name, phone: profile.phone, email: profile.email },
      consent: profile.consent,
      trip: {
        from: trip.from, to: trip.to, departure: trip.departure, km: trip.km,
        stops: trip.stops.map(function (s) { return s.name; }),
        estTotalINR: trip.estCost.total, travellers: +$("travellers").value || 1,
        mapsUrl: trip.mapsUrl
      }
    };
  }

  /* Modal with focus trap */
  function focusables() {
    return Array.prototype.slice.call($("loginModal").querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function trap(e) {
    if (e.key === "Escape") { closeLogin(); return; }
    if (e.key !== "Tab") return;
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function openLogin() {
    lastFocus = document.activeElement;
    $("loginBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", trap);
    setTimeout(function () { $("lName").focus(); }, 30);
  }
  function closeLogin() {
    $("loginBackdrop").hidden = true;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", trap);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function setErr(inputId, msg) {
    var el = $(inputId);
    $(inputId + "Err").textContent = msg || "";
    if (el) el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  function validateLogin() {
    var name = $("lName").value.trim().replace(/\s+/g, " ");
    var phone = $("lPhone").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    var email = $("lEmail").value.trim();
    var ok = true;
    ok = setErr("lName", name.length < 2 ? "Please enter your full name." : (/[<>]/.test(name) ? "Please use letters only." : "")) && ok;
    ok = setErr("lPhone", /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a valid 10-digit Indian mobile number.") && ok;
    ok = setErr("lEmail", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Enter a valid email address.") && ok;
    var consent = $("lConsent").checked;
    $("lConsentErr").textContent = consent ? "" : "Please tick the box so we can save your trip.";
    ok = consent && ok;
    return ok ? { name: name, phone: "+91" + phone, email: email.toLowerCase() } : null;
  }

  function onLoginSubmit(e) {
    e.preventDefault();
    var data = validateLogin();
    if (!data) {
      var firstBad = $("loginForm").querySelector('[aria-invalid="true"]') || ($("lConsent").checked ? null : $("lConsent"));
      if (firstBad) firstBad.focus();
      return;
    }
    var profile = {
      name: data.name, phone: data.phone, email: data.email,
      consent: { given: true, at: new Date().toISOString(), version: "2026-12-v1",
        text: "Travel Buddy may save these details and this trip, and contact me about it." },
      createdAt: new Date().toISOString()
    };
    var trip = currentTrip();
    // 1) Open Maps synchronously inside the submit gesture so pop-up blockers allow it.
    openMaps(trip.mapsUrl);
    // 2) Persist locally and sync in the background (non-blocking).
    save(LS.profile, profile);
    saveTrip(trip);
    TB.sendToDrive(buildPayload("login_and_trip", profile, trip));
    closeLogin();
    renderProfile();
    toast("Welcome, " + data.name.split(" ")[0] + "! Your route is open in Google Maps.");
  }

  /* ---------------- Events ---------------- */
  function bind() {
    $("routeForm").addEventListener("submit", function (e) {
      e.preventDefault();
      applyRoute($("fromInput").value, $("toInput").value);
      document.getElementById("planner").scrollIntoView({ behavior: "smooth" });
    });
    $("swapBtn").addEventListener("click", function () {
      var a = $("fromInput").value; $("fromInput").value = $("toInput").value; $("toInput").value = a;
      applyRoute($("fromInput").value, $("toInput").value);
    });
    $("departInput").addEventListener("change", function () { state.departTouched = true; renderTimelineAndCost(); });
    $("useBestTime").addEventListener("click", function () {
      var best = TB.bestTimeToLeave(state.corridor, 0);
      var d = departureDate();
      var p = best.time.split(":");
      d.setHours(+p[0], +p[1], 0, 0);
      if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
      $("departInput").value = toLocalInput(d);
      renderTimelineAndCost();
      toast("Departure set to " + fmtDateTime(d));
    });

    $("presetChips").addEventListener("click", function (e) {
      var chip = e.target.closest(".chip"); if (!chip) return;
      var c = CORRIDORS.filter(function (x) { return x.id === chip.getAttribute("data-corridor"); })[0];
      applyRoute(c.from, c.to);
    });

    document.querySelector(".filter-row").addEventListener("click", function (e) {
      var b = e.target.closest(".filter"); if (!b) return;
      state.filter = b.getAttribute("data-filter");
      document.querySelectorAll(".filter").forEach(function (f) {
        var on = f === b; f.classList.toggle("active", on); f.setAttribute("aria-selected", String(on));
      });
      renderStops();
    });

    $("stopGrid").addEventListener("click", function (e) {
      var add = e.target.closest("[data-toggle]");
      if (add) {
        var id = add.getAttribute("data-toggle");
        var i = state.selected.indexOf(id);
        if (i >= 0) state.selected.splice(i, 1); else state.selected.push(id);
        renderStops(); renderTimelineAndCost();
        var again = $("stopGrid").querySelector('[data-toggle="' + id + '"]'); if (again) again.focus();
        return;
      }
      var w = e.target.closest("[data-wish]");
      if (w) {
        var added = toggleWish(w.getAttribute("data-wish"), w.getAttribute("data-wish-name"));
        setWishBtn(w, w.getAttribute("data-wish"));
        toast(added ? "Saved to Wishlist ♥" : "Removed from Wishlist");
      }
    });
    $("destWish").addEventListener("click", function () {
      var b = $("destWish");
      var added = toggleWish(b.getAttribute("data-wish"), b.getAttribute("data-wish-name"));
      setWishBtn(b, b.getAttribute("data-wish"));
      toast(added ? "Saved to Wishlist ♥" : "Removed from Wishlist");
    });

    $("customStopForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = $("customStopInput").value.trim().replace(/\s+/g, " ");
      if (v.length < 3) { toast("Type a place name (3+ letters)."); return; }
      state.custom.push({ id: "c-" + uid(), type: "custom", name: v, mapsQuery: v, costPP: 0 });
      $("customStopInput").value = "";
      renderTimelineAndCost();
      toast("Added “" + v + "” to your route");
    });

    $("timeline").addEventListener("click", function (e) {
      var r = e.target.closest("[data-remove]"); if (!r) return;
      var id = r.getAttribute("data-remove");
      state.selected = state.selected.filter(function (x) { return x !== id; });
      state.custom = state.custom.filter(function (x) { return x.id !== id; });
      renderStops(); renderTimelineAndCost();
    });

    ["fuelPrice", "mileage", "travellers"].forEach(function (id) { $(id).addEventListener("input", renderCost); });
    $("tollAmt").addEventListener("input", function () { state.tollTouched = true; renderCost(); });
    $("foodPP").addEventListener("input", function () { state.foodTouched = true; renderCost(); });
    $("kmInput").addEventListener("input", function () { state.kmTouched = true; renderTimelineAndCost(); });

    $("setReminder").addEventListener("click", setReminder);

    $("wishList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-unwish]"); if (!b) return;
      save(LS.wish, getWish().filter(function (w) { return w.id !== b.getAttribute("data-unwish"); }));
      renderSaved(); renderStops(); setWishBtn($("destWish"), $("destWish").getAttribute("data-wish"));
    });
    $("tripList").addEventListener("click", function (e) {
      var l = e.target.closest("[data-loadtrip]"); if (l) { loadTrip(l.getAttribute("data-loadtrip")); return; }
      var d = e.target.closest("[data-deltrip]");
      if (d) { save(LS.trips, load(LS.trips, []).filter(function (t) { return t.id !== d.getAttribute("data-deltrip"); })); renderSaved(); }
    });

    $("saveTripBtn").addEventListener("click", function () { saveTrip(currentTrip()); toast("Trip saved on this device"); });
    $("mapsBtn").addEventListener("click", onMapsClick);

    $("loginForm").addEventListener("submit", onLoginSubmit);
    $("loginClose").addEventListener("click", closeLogin);
    $("loginBackdrop").addEventListener("click", function (e) { if (e.target === $("loginBackdrop")) closeLogin(); });
    $("lPhone").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 10); });

    $("navUser").addEventListener("click", function () {
      if (window.confirm("Sign out of Travel Buddy on this device? Your saved trips stay here.")) {
        save(LS.profile, null); renderProfile(); toast("Signed out");
      }
    });

    window.addEventListener("online", function () { TB.flushQueue(); });
  }

  /* ---------------- Init ---------------- */
  function init() {
    $("year").textContent = new Date().getFullYear();
    // Images that failed before this script ran (e.g. the hero) get the fallback too.
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete && img.naturalWidth === 0 && img.src !== FALLBACK_IMG) { img.src = FALLBACK_IMG; img.classList.add("is-fallback"); }
    });
    $("cityList").innerHTML = Object.keys(CITIES).map(function (k) { return '<option value="' + esc(k) + '"></option>'; }).join("");
    $("presetChips").innerHTML = CORRIDORS.map(function (c) {
      return '<button type="button" class="chip" data-corridor="' + c.id + '" aria-pressed="false">' + esc(c.label) + "</button>";
    }).join("");

    $("fuelPrice").value = DEFAULTS.fuelPrice;
    $("mileage").value = DEFAULTS.mileage;
    $("travellers").value = DEFAULTS.travellers;
    $("departInput").value = toLocalInput(nextMorning("05:30"));
    $("departInput").min = toLocalInput(new Date());

    bind();
    renderProfile();

    // Deep link support: ?from=Bengaluru&to=Goa
    var q = new URLSearchParams(location.search);
    applyRoute(q.get("from") || "Bengaluru", q.get("to") || "Puducherry");

    // Re-arm a pending reminder after reload
    var r = load(LS.reminder, null);
    if (r && new Date(r.at) > new Date()) {
      armReminder(new Date(r.at), r.label);
      $("reminderStatus").textContent = "Reminder set for " + fmtDateTime(new Date(r.at)) + ".";
    }

    // Retry any webhook payloads that failed while offline
    TB.flushQueue();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
