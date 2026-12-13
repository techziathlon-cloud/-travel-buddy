/* ==========================================================================
   Travel Buddy — app.js  (v2 · cinematic glass edition)
   Corridors, highway-slot timeline, photo galleries + lightbox, analytics
   board, wishlist / saved trips, and the Quick Login gate before Maps.
   Depends on taskBrain.js (window.TaskBrain).
   ========================================================================== */
(function () {
  "use strict";

  var TB = window.TaskBrain;

  /* ---------------- Photos ----------------
     Every file below is a Wikimedia Commons image that was opened and checked
     by eye (Dec 2026). Pools marked rep:true are representative photos of a
     dish or drink, not of the exact eatery; the UI labels them that way. */
  var POOLS = {
    pondy: { cap: "Puducherry seafront & White Town", rep: false, files: [
      "Beach Promenade, Pondicherry, India.jpg",
      "Pondicherry, Promenade Beach, Bay of Bengal, India.jpg",
      "Pondicherry-French Quarter-WUS02277.jpg",
      "Pondicherry-French Quarter-IMG 20250222 210519.jpg",
      "Pondicherry-French Quarter-IMG 20250222 210633.jpg",
      "Pondicherry-French Quarter-IMG 20250222 211216-Verbessert-RR.jpg",
      "Pondicherry-Gandhi Monument-IMG 20250222 205032-Verbessert-RR.jpg",
      "Puducherry-Sri Varadaraja Perumal Temple-IMG 20250222 213118-Verbessert-RR.jpg",
      "Pondicherry, Promenade Beach, Rock Beach, India.jpg",
      "Rock Beach-2-white town-pondicherry-India.jpg",
      "Rock Beach-1-white town-pondicherry-India.jpg",
      "View of Rock Beach (Puducherry Beach) 3.jpg",
      "Rock Beach, in Pondicherry 06.jpg",
      "Pondicherry-Rock beach aerial view.jpg",
      "Pondicherry Beach view.jpg",
      "Pondicherry beach walkway view 2.jpg",
      "Pondicherry Beach, India.jpg",
      "Rock Beach, in Pondicherry 10.jpg",
      "View of Rock Beach (Puducherry Beach).jpg",
      "Joseph Francois Dupleix statue-1-white town-pondicherry-India.jpg"
    ] },
    auroville: { cap: "Auroville & Matrimandir", rep: false, files: [
      "View of Pondicherry Auroville Beach.jpg",
      "Auroville - pondicherry.jpg",
      "Auroville pondicherry.jpg",
      "Earthen Jugs getting baked in sun at Auroville.jpg",
      "Auroville beach , Pondicherry - panoramio.jpg",
      "Auroville,puducherry,india - panoramio.jpg",
      "Matrimandir at Auroville, Puducherry - Pink006.jpg",
      "Town Hall of Auroville.jpg",
      "The Matrimandir in Auroville, Tamil Nadu, India.jpg",
      "Matrimandir, Auroville, Tamil Nadu, India (2015).jpg",
      "Landscape near Auroville, Pondicherry.jpg",
      "Auroville garden (6297264677).jpg",
      "The drone view of Auroville.jpg",
      "Auroville entrance, near Pondicherry.JPG",
      "Matrimandir Auroville Dome.jpg",
      "Matrimandir, Auroville 01.jpg",
      "Matrimandir, Auroville 02.jpg",
      "Matrimandir Auroville Pondicherry.jpg"
    ] },
    krp: { cap: "Krishnagiri (KRP Dam & hills)", rep: false, files: [
      "Krishnagiri KRP Dam.jpg",
      "KRISHNAGIRI DAM.jpg",
      "Krishnagiri Dam.jpg",
      "From-the-Krishnagiri-Flyover.jpg",
      "Bargur, Krishnagiri Hills.JPG"
    ] },
    sbf: { cap: "South Indian breakfast", rep: true, files: [
      "Masala dosa 01.jpg",
      "Idli vada in sambar.jpg",
      "South Indian Breakfast Idli Vada Sambar Chutney.JPG",
      "Thatte Idli.jpg",
      "Thatte Idli (2).jpg",
      "Authentic South Indian Ghee Podi Thatte Idli Served on a Banana Leaf with Chutneys.jpg",
      "Davanagere Benne Dosa.jpg",
      "Benne dosa (butter dosa).jpg",
      "Maddur vada.JPG",
      "Maddur vade.jpg",
      "Masala Dosa 2023.jpg",
      "Dosa with Coconut Chutney.jpg",
      "Masala Dosa.jpg",
      "Kambu Dosa.jpg"
    ] },
    smeal: { cap: "South Indian meals", rep: true, files: [
      "South Indian Banana Leaf Meal.jpg",
      "A Thali, famous South Indian meal served on a banana leaf.jpg",
      "South indian meals 24.jpg",
      "A thali served on banana leaf during a wedding, south India.jpg"
    ] },
    jolada: { cap: "North Karnataka jolada rotti", rep: true, files: [
      "Jolada rotti making - Stage06.jpg",
      "Jolada rotti making - Stage05.jpg",
      "Jolada rotti making - Stage04.jpg"
    ] },
    kaapi: { cap: "South Indian filter coffee", rep: true, files: [
      "Foaming filter coffee.jpg",
      "Indian filter coffee in Dabarah.jpg",
      "South Indian Filter Kaapi aka Coffee 01.jpg"
    ] },
    tvm: { cap: "Tiruvannamalai (Arunachaleswarar Temple)", rep: false, files: [
      "Tiruvannamalai Temple Gopuram.jpg",
      "ARUNACHALESWARAR - panoramio.jpg",
      "Tiruvannamalai arunachaleswarar kovil.jpg",
      "Thiruvannamalai, Arunachalesvara Temple, Annamalaiyar Temple, India.jpg",
      "Tiruvannamalai, Temple, India.jpg",
      "Tiruvannamalai 1.jpg",
      "Tiruvannamalai Arunachalam (5) 2024.jpg",
      "Tiruvannamalai temple.jpg",
      "Tiruvannamalai temples.jpg"
    ] },
    gingee: { cap: "Gingee Fort", rep: false, files: [
      "Gingee Fort panorama.jpg",
      "Gingee Raja fort.jpg",
      "Venkatramana Temple-Gingee Fort.jpg",
      "Gingee Fort or Senji Fort.jpg",
      "Gingee 2010 DSC05978 (5032425846).jpg",
      "Gingee Fort.jpg",
      "Gingee 2010 DSC05919 20 21HDRI tonemapped (5032354764).jpg",
      "Gingee Fort hill.JPG",
      "Gingee Fort 03.JPG"
    ] },
    chitra: { cap: "Chitradurga Fort", rep: false, files: [
      "Ramparts of the Fort, Chitradurga.jpg",
      "Chitradurga fort Image (10), Karnataka, India.jpg",
      "Chitradurga fort Image (8), Karnataka, India.jpg",
      "Chitradurga fort Image (7), Karnataka, India.jpg",
      "Chitradurga Fort or Chitradoorg from the Ancient times.jpg",
      "Chitradurga fort Image (12), Karnataka, India.jpg",
      "Chitradurga fort Image (9), Karnataka, India.jpg",
      "Chitradurga fort Image (5), Karnataka, India.jpg",
      "Chitradurga fort Image (14), Karnataka, India.jpg",
      "Chitradurga fort Image (11), Karnataka, India.jpg",
      "Chitradurga fort Image (16), Karnataka, India.jpg",
      "Chitradurga fort Image (13), Karnataka, India.jpg",
      "Chitradurga fort Image (18), Karnataka, India.jpg",
      "Chitradurga fort Image (4), Karnataka, India.jpg",
      "Chitradurga fort Image (15), Karnataka, India.jpg"
    ] },
    unkal: { cap: "Unkal Lake, Hubballi", rep: false, files: [
      "Unkal lake.jpg",
      "Unkal Lake near Chandramouleshwara temple hubli.JPG",
      "Unakal Lake in Hubli, Karnataka, India..jpg"
    ] },
    dudh: { cap: "Dudhsagar Falls", rep: false, files: [
      "Dudhsagar Falls,Goa.jpg",
      "Dudhsagar falls (4266264965).jpg",
      "Dudhsagar falls (4267012126).jpg",
      "Doodhsagar Fall.jpg",
      "Dudhsagar waterfalls1.jpg",
      "Dudhsagar Waterfall.JPG",
      "Dudhsagar falls from train.jpg",
      "Dudhsagar Falls.jpg",
      "Dudhsagar Falls walk, Goa vrvbgoa2k24 (59).jpg",
      "Dudhsagar Falls FullView.jpg",
      "Dudhsagar Falls walk, Goa vrvbgoa2k24 (24).jpg"
    ] },
    goa: { cap: "Panaji & Old Goa", rep: false, files: [
      "Streets of Fontainhas, Panaji (03).jpg",
      "Fort Aguada, Goa, India.jpg",
      "Calangute-beach.jpg",
      "Aguada Fort Top View, North Goa.jpg",
      "Panaji, Goa, India, Fishing boats, Mandovi River.jpg",
      "Panaji, Goa, India, Sunset, Mandovi River.jpg",
      "Our Lady of the Immaculate Conception Church, Panaji at night.jpg",
      "Panaji, nostra signora dell'immacolata concezione, esterno 04.jpg"
    ] },
    palolem: { cap: "Palolem Beach, South Goa", rep: false, files: [
      "Palolem beach.jpg",
      "Sunloungers at Palolem beach.jpg",
      "Palolem Beach, South Goa.jpg",
      "Rocks on Palolem Beach South Goa.jpg",
      "Palolem Beach.jpg",
      "Palolem Beach Butterfly Island.jpg",
      "Palolem Sunset.JPG",
      "Rock formation, Palolem Beach.jpg",
      "Palolem Beach (5580920479).jpg",
      "Palolem Beach, south Goa.jpg",
      "Palolem - panoramio.jpg"
    ] },
    lonavala: { cap: "Lonavala hills", rep: false, files: [
      "Lonavala Hills seen from train.jpg",
      "Lonavla 06.JPG",
      "Lonavla Lions point.jpg",
      "Lonavla view.jpg",
      "Lonavla-tigerpoint.jpg",
      "Lonavala waterfalls.jpg",
      "Pune to lonavala scenic beauty.jpg",
      "Lonavala Valley (51430499813).jpg",
      "KHANDALA AND LONAVALA VALLEYS 1.jpg",
      "Lonavala mountains.jpg",
      "Sunset at Lonavala Hills, Pune.jpg"
    ] },
    khandala: { cap: "Khandala Ghat (Bhor Ghat)", rep: false, files: [
      "View from Khandala Ghat (2660506089).jpg",
      "Khandala ghat during rains.jpg",
      "Khandala Ghat (2660479377).jpg",
      "Lonavala - Khandala Ghat - panoramio.jpg",
      "Khandala Ghat - panoramio.jpg",
      "Khandala Ghat, Lonavala - panoramio.jpg",
      "Khandala-5.JPG",
      "Khandala Ghat, Mumbai Pune Exp Way - panoramio.jpg",
      "Khandala Ghat, Mumbai Pune Exp Way - panoramio (1).jpg",
      "Khandala Ghat, Mumbai Pune Exp Way - panoramio (2).jpg",
      "View of Western ghats, from Rajmachi point Khandala, on the Mumbai-Pune expressway.jpg",
      "Khandala Ghats - panoramio.jpg"
    ] },
    vadapav: { cap: "Vada pav & misal pav", rep: true, files: [
      "Vada pav and Misal pav.jpg"
    ] },
    panch: { cap: "Panchgani & Table Land", rep: false, files: [
      "Panchghani Hill.jpg",
      "Table Top View from Panchgani Pune.jpg",
      "View from Panchgani, Maharashtra.jpg",
      "Panchgani.jpg",
      "Scenic Panchgani.jpg"
    ] },
    straw: { cap: "Mahabaleshwar strawberry farms", rep: false, files: [
      "Strawberry Farm, Mahabaleshwar 5.jpg",
      "Strawberry Farm, Mahabaleshwar 2.jpg",
      "Strawberry Farm, Mahabaleshwar 6.jpg",
      "Strawberry Farm, Mahabaleshwar 4.jpg",
      "Strawberry Cream, Mahabaleshwar 1.jpg"
    ] },
    mahab: { cap: "Mahabaleshwar viewpoints", rep: false, files: [
      "Mahabaleshwar-scene.jpg",
      "View from the Bastion, Pratapgarh Fort, Mahabaleshwar, Maharashtra.jpg",
      "Sunset Dhom Lake, Mahabaleshwar 03.jpg"
    ] },
    neem: { cap: "Neemrana Fort-Palace & stepwell", rep: false, files: [
      "Neemrana stepwell.jpg",
      "Neemrana-Fort-Palace-Hills-Alwar-Rajasthan.jpg",
      "Stepwell neemrana india.JPG",
      "Rani ki Baoli, a step well some distance from the Neemrana Fort Palace.jpg",
      "Neemrana fort.jpg",
      "Neemrana Fort2.jpg",
      "Neemrana Fort Palace entrance.jpg",
      "Neemrana Fort Palace.jpg",
      "Neemrana Palace, RJ.jpg",
      "A view from neemrana fort.jpg",
      "Neemrana Fort 2.jpg",
      "Neemrana Fort-Palace, Rajasthan.jpg"
    ] },
    paratha: { cap: "North Indian parathas", rep: true, files: [
      "Mooli Paratha.jpg",
      "Aloo Paratha (91787).jpg",
      "Aloor paratha.jpg"
    ] },
    chai: { cap: "Masala chai in kulhad", rep: true, files: [
      "Masala chai served in two earthen kulhad cups on tray.jpg"
    ] },
    amer: { cap: "Amer (Amber) Fort", rep: false, files: [
      "Jaipur 03-2016 02 Amber Fort.jpg",
      "Jaipur 03-2016 05 Amber Fort.jpg",
      "Jaipur 03-2016 04 Amber Fort.jpg",
      "20191219 Fort Amber, Amer, Jaipur 0955 9481.jpg",
      "20191219 Amber Fort, Amer, Jaipur 1019 9533.jpg",
      "Amber Palace on Hill, Amber.jpg",
      "Amber Palace on Hill, Amber Jaipur.JPG",
      "Amber Palace on Hill, Amber, Jaipur, Rajasthan, India.jpg",
      "Amber Palace on a Cloudy Day.jpg",
      "Amber palace, Jaipur.jpg",
      "Amber Palace 901.jpg"
    ] },
    jal: { cap: "Jal Mahal, Man Sagar Lake", rep: false, files: [
      "Jal Mahal Jaipur Rajasthan India.jpg",
      "Jal Mahal, Jaipur 2017-07-21.jpg",
      "Jaipur 03-2016 39 Jal Mahal - Water Palace.jpg",
      "Jaipur, Jal Mahal.jpg",
      "Jal Mahal Palace in Jaipur, 20191218 1427 9226.jpg",
      "Man Sagar Lake with Jal Mahal Palace, Jaipur, 20191218 1427 9225.jpg",
      "Jal Mahal, Jaipur, 2024.jpg",
      "Jal Mahal (Jaipur).jpg",
      "Jal Mahal, Jaipur (2).jpg"
    ] },
    hawa: { cap: "Hawa Mahal, Jaipur", rep: false, files: [
      "Jaipur 03-2016 27 Hawa Mahal - Palace of the Winds.jpg",
      "Hawa Mahal (The Palace of Winds) in Jaipur, 20191218 1201 9174.jpg",
      "20191218, Hawa Mahal (The Palace of Winds) in Jaipur, 1128 9119.jpg",
      "Hawa Mahal east facade (14-07-2022).jpg",
      "20191218 Hawa Mahal (The Palace of Winds) in Jaipur, 1150 9148.jpg",
      "East facade Hawa Mahal Jaipur from ground level (July 2022) - img 01.jpg",
      "Hawa Mahal 2011.jpg",
      "Hawa Mahal 2025.jpg",
      "Hawa Mahal. Jaipur, India (23000372653).jpg",
      "Hawa Mahal, Pink City of Jaipur, India.jpg"
    ] },
    raj: { cap: "Rajasthani thali & dal baati", rep: true, files: [
      "Dal Baati Rajwadi Thali.jpg",
      "A traditional Rajasthani Thali.JPG",
      "Daal baati and gatte ki sabji.jpg",
      "Rajasthani Food.JPG",
      "Dal batti churma.jpg",
      "Dal-Batti-Churma.jpg",
      "Dal Bati Choorma.jpg",
      "Rajasthani Dal Bati Churma - Gurugram - Haryana - 03.jpg",
      "Traditional Rajasthani Thali-Jaipur-Rajastan-001.jpg",
      "Dal bati churma.jpg",
      "Dal Baati 2.jpg",
      "Dal Baati.jpg",
      "Daal Bati at Bikaner.jpg"
    ] }
  };

  var W = { thumb: 330, main: 1280, full: 1920 };
  function wm(file, width) {
    return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(file) + "?width=" + width;
  }
  function commonsPage(file) {
    return "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_"));
  }

  var FALLBACK_IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A6ABF"/><stop offset=".55" stop-color="#27A5A4"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/><path d="M0 700 L380 430 L640 600 L960 330 L1280 560 L1600 400 L1600 900 L0 900Z" fill="#080D1A" opacity=".45"/><circle cx="1240" cy="220" r="80" fill="#F8FAFC" opacity=".8"/></svg>'
  );

  /** Build a gallery: the stop's own pools first, then other corridor photos
      (captioned with their real place) until it holds at least MIN photos. */
  var MIN_PHOTOS = 15, MAX_PHOTOS = 24;
  function gallery(own, fill) {
    var out = [], seen = {};
    function take(key) {
      var p = POOLS[key]; if (!p) return;
      p.files.forEach(function (f) {
        if (seen[f] || out.length >= MAX_PHOTOS) return;
        seen[f] = 1;
        out.push({ file: f, caption: p.cap, rep: !!p.rep });
      });
    }
    own.forEach(take);
    var ownCount = out.length;
    for (var i = 0; i < (fill || []).length && out.length < MIN_PHOTOS; i++) take(fill[i]);
    out.ownCount = ownCount;
    return out;
  }

  /* ---------------- Cities (for custom routes) ---------------- */
  var CITIES = {
    "Bengaluru":     { name: "Bengaluru", lat: 12.9716, lng: 77.5946, mapsQuery: "Bengaluru, Karnataka" },
    "Puducherry":    { name: "Puducherry", lat: 11.9416, lng: 79.8083, mapsQuery: "Puducherry" },
    "Goa":           { name: "Goa (Panaji)", lat: 15.4909, lng: 73.8278, mapsQuery: "Panaji, Goa" },
    "Mumbai":        { name: "Mumbai", lat: 19.0760, lng: 72.8777, mapsQuery: "Mumbai, Maharashtra" },
    "Mahabaleshwar": { name: "Mahabaleshwar", lat: 17.9237, lng: 73.6586, mapsQuery: "Mahabaleshwar, Maharashtra" },
    "Delhi":         { name: "Delhi", lat: 28.6139, lng: 77.2090, mapsQuery: "New Delhi, Delhi" },
    "Jaipur":        { name: "Jaipur", lat: 26.9124, lng: 75.7873, mapsQuery: "Jaipur, Rajasthan" },
    "Pune":          { name: "Pune", lat: 18.5204, lng: 73.8567, mapsQuery: "Pune, Maharashtra" },
    "Mysuru":        { name: "Mysuru", lat: 12.2958, lng: 76.6394, mapsQuery: "Mysuru, Karnataka" },
    "Chennai":       { name: "Chennai", lat: 13.0827, lng: 80.2707, mapsQuery: "Chennai, Tamil Nadu" },
    "Hyderabad":     { name: "Hyderabad", lat: 17.3850, lng: 78.4867, mapsQuery: "Hyderabad, Telangana" },
    "Kochi":         { name: "Kochi", lat: 9.9312, lng: 76.2673, mapsQuery: "Kochi, Kerala" },
    "Coorg":         { name: "Coorg (Madikeri)", lat: 12.4244, lng: 75.7382, mapsQuery: "Madikeri, Karnataka" },
    "Ooty":          { name: "Ooty", lat: 11.4102, lng: 76.6950, mapsQuery: "Ooty, Tamil Nadu" },
    "Agra":          { name: "Agra", lat: 27.1767, lng: 78.0081, mapsQuery: "Agra, Uttar Pradesh" }
  };
  var CITY_ALIASES = {
    "bangalore": "Bengaluru", "bengaluru": "Bengaluru", "blr": "Bengaluru",
    "pondicherry": "Puducherry", "pondy": "Puducherry", "puducherry": "Puducherry",
    "goa": "Goa", "panaji": "Goa", "panjim": "Goa",
    "mumbai": "Mumbai", "bombay": "Mumbai", "mahabaleshwar": "Mahabaleshwar",
    "delhi": "Delhi", "new delhi": "Delhi", "jaipur": "Jaipur", "pune": "Pune", "poona": "Pune",
    "mysore": "Mysuru", "mysuru": "Mysuru", "chennai": "Chennai", "madras": "Chennai",
    "hyderabad": "Hyderabad", "kochi": "Kochi", "cochin": "Kochi",
    "coorg": "Coorg", "madikeri": "Coorg", "ooty": "Ooty", "agra": "Agra"
  };

  /* ---------------- Curated corridors ----------------
     type: breakfast | scenic | lunch | tea. Distances, tolls and costs are
     editable estimates; the UI says so. */
  var CORRIDORS = [
    {
      id: "blr-pondy", code: "BLR → PDY", label: "Bengaluru → Puducherry",
      from: "Bengaluru", to: "Puducherry", km: 310, tollOneWay: 350, region: "tn_coast",
      via: "NH 44 · Krishnagiri · Tiruvannamalai · Gingee",
      thumb: "Beach Promenade, Pondicherry, India.jpg",
      bestLeave: { time: "05:30" },
      traffic: "Hosur Road and Electronic City jam from about 7:30 AM; a 5:30 start puts breakfast at Krishnagiri around 7.",
      tollNote: "Car estimate for the Electronic City, Attibele and Krishnagiri plazas. Confirm today's rates on NHAI's Rajmargyatra app.",
      dest: {
        blurb: "French Quarter lanes, a sea-facing promenade and slow cafés. Walk Rock Beach at sunrise and White Town after dark.",
        photos: gallery(["pondy", "auroville"])
      },
      stops: [
        { id: "kgi-breakfast", type: "breakfast", name: "Krishnagiri breakfast halt", town: "Krishnagiri · NH 44",
          lat: 12.5186, lng: 78.2137, mapsQuery: "Krishnagiri, Tamil Nadu", costPP: 150, on: true,
          blurb: "Idli, vada and dosa at highway darshinis near the KRP Dam turn-off, about 90 minutes out of Bengaluru.",
          photos: gallery(["krp", "sbf"]) },
        { id: "tvm-temple", type: "scenic", name: "Arunachaleswarar Temple", town: "Tiruvannamalai",
          lat: 12.2319, lng: 79.0677, mapsQuery: "Arunachaleswarar Temple, Tiruvannamalai", costPP: 0, on: true,
          blurb: "One of India's largest temple complexes, beneath Arunachala hill. Dress modestly; footwear is left at the gate.",
          photos: gallery(["tvm"], ["gingee", "krp"]) },
        { id: "gingee", type: "scenic", name: "Gingee Fort", town: "Gingee (Senji)",
          lat: 12.2530, lng: 79.4170, mapsQuery: "Gingee Fort", costPP: 0, on: true,
          blurb: "A citadel spread over three hills. The Rajagiri climb takes 1.5–2 hours; the lower fort and Kalyana Mahal take about 30 minutes.",
          photos: gallery(["gingee"], ["tvm"]) },
        { id: "tindivanam-tea", type: "tea", name: "Filter coffee break", town: "Tindivanam",
          lat: 12.2340, lng: 79.6550, mapsQuery: "Tindivanam, Tamil Nadu", costPP: 40, on: true,
          blurb: "Stretch your legs with a tumbler of filter kaapi before the last hour to the coast.",
          photos: gallery(["kaapi"], ["gingee", "auroville"]) },
        { id: "auroville-lunch", type: "lunch", name: "Lunch at Auroville", town: "Auroville",
          lat: 12.0070, lng: 79.8106, mapsQuery: "Auroville Visitors Centre", costPP: 350, on: true,
          blurb: "Cafés at the Visitors Centre. The Matrimandir viewing point is a 1 km walk; collect the free pass at the centre.",
          photos: gallery(["auroville", "smeal"]) }
      ]
    },
    {
      id: "blr-goa", code: "BLR → GOI", label: "Bengaluru → Goa",
      from: "Bengaluru", to: "Goa", km: 590, tollOneWay: 1050, region: "ghats",
      via: "NH 48 · Chitradurga · Hubballi · Anmod Ghat",
      thumb: "Palolem beach.jpg",
      bestLeave: { time: "05:00" },
      traffic: "Leave by 5 AM to clear Tumakuru Road before the 7 AM build-up and finish the Anmod Ghat in daylight.",
      tollNote: "Car estimate for the NH 48 plazas to Hubballi plus the Goa border. Confirm on Rajmargyatra.",
      dest: {
        blurb: "Panaji's Latin Quarter, river sunsets on the Mandovi, and South Goa's calm crescent at Palolem.",
        photos: gallery(["goa", "palolem"])
      },
      stops: [
        { id: "kyatsandra", type: "breakfast", name: "Thatte idli at Kyatsandra", town: "Tumakuru · NH 48",
          lat: 13.3290, lng: 77.0750, mapsQuery: "Kyatsandra, Tumakuru", costPP: 120, on: true,
          blurb: "Plate-sized steamed idlis with chutney and podi, a Bengaluru road-trip ritual about 70 km out.",
          photos: gallery(["sbf"], ["chitra"]) },
        { id: "chitradurga", type: "scenic", name: "Chitradurga Fort", town: "Chitradurga",
          lat: 14.2226, lng: 76.4006, mapsQuery: "Chitradurga Fort", costPP: 0, on: true,
          blurb: "The 'stone fortress': seven rings of walls across granite boulders, 2 km off the highway.",
          photos: gallery(["chitra"]) },
        { id: "davanagere", type: "breakfast", name: "Benne dosa at Davanagere", town: "Davanagere",
          lat: 14.4644, lng: 75.9218, mapsQuery: "Davanagere, Karnataka", costPP: 120, on: false,
          blurb: "Butter-rich dosa that the town is famous for. A good brunch swap if you skip Kyatsandra.",
          photos: gallery(["sbf"], ["chitra"]) },
        { id: "hubballi-lunch", type: "lunch", name: "North Karnataka meals", town: "Hubballi",
          lat: 15.3647, lng: 75.1240, mapsQuery: "Hubballi, Karnataka", costPP: 250, on: true,
          blurb: "Jolada rotti, ennegai and pulses: the region's thali, served at the city's meal halls.",
          photos: gallery(["jolada", "smeal"], ["unkal", "chitra"]) },
        { id: "unkal", type: "tea", name: "Unkal Lake tea break", town: "Hubballi",
          lat: 15.3800, lng: 75.1100, mapsQuery: "Unkal Lake, Hubballi", costPP: 40, on: true,
          blurb: "Lakeside garden right on the highway for a 20-minute stretch before the ghats.",
          photos: gallery(["unkal", "kaapi"], ["dudh", "chitra"]) },
        { id: "dudhsagar", type: "scenic", name: "Dudhsagar Falls", town: "Collem / Mollem",
          lat: 15.3144, lng: 74.3143, mapsQuery: "Dudhsagar Falls", costPP: 0, on: false,
          blurb: "Four-tier falls reached by forest-department jeep from Collem (about 2–3 hours). Closed in peak monsoon.",
          photos: gallery(["dudh"], ["goa"]) }
      ]
    },
    {
      id: "mum-mahab", code: "BOM → MBW", label: "Mumbai → Mahabaleshwar",
      from: "Mumbai", to: "Mahabaleshwar", km: 265, tollOneWay: 600, region: "ghats",
      via: "Mumbai–Pune Expressway · Khandala · Wai · Panchgani",
      thumb: "View from the Bastion, Pratapgarh Fort, Mahabaleshwar, Maharashtra.jpg",
      bestLeave: { time: "06:00" },
      traffic: "Leave by 6 AM to beat the Sion–Panvel and Vashi rush and reach the Bhor Ghat in morning light.",
      tollNote: "Car estimate for the Expressway plus Pune–Satara plazas. Confirm on Rajmargyatra.",
      dest: {
        blurb: "Viewpoints over the Krishna valley, Pratapgad's ramparts, and strawberry farms in season (Dec–Mar).",
        photos: gallery(["mahab", "panch", "straw"], ["khandala", "lonavala"])
      },
      stops: [
        { id: "khandala", type: "scenic", name: "Khandala Ghat viewpoints", town: "Bhor Ghat",
          lat: 18.7570, lng: 73.3720, mapsQuery: "Khandala, Maharashtra", costPP: 0, on: true,
          blurb: "The Expressway climbs the Sahyadris here. Use signed viewpoints only; never stop on the carriageway.",
          photos: gallery(["khandala"], ["lonavala"]) },
        { id: "lonavala", type: "breakfast", name: "Vada pav & misal in Lonavala", town: "Lonavala",
          lat: 18.7546, lng: 73.4062, mapsQuery: "Lonavala, Maharashtra", costPP: 120, on: true,
          blurb: "Breakfast in the hill town before the long run to Pune and Satara. Chikki shops line the main road.",
          photos: gallery(["vadapav", "lonavala"], ["khandala"]) },
        { id: "panchgani", type: "lunch", name: "Lunch at Panchgani", town: "Panchgani · Table Land",
          lat: 17.9246, lng: 73.8009, mapsQuery: "Table Land, Panchgani", costPP: 300, on: true,
          blurb: "Lunch with valley views, then walk the laterite plateau of Table Land.",
          photos: gallery(["panch"], ["mahab", "straw", "lonavala"]) },
        { id: "mapro", type: "tea", name: "Strawberry stop at Mapro Garden", town: "Gureghar",
          lat: 17.9282, lng: 73.7672, mapsQuery: "Mapro Garden, Panchgani", costPP: 150, on: true,
          blurb: "Strawberries and cream between Panchgani and Mahabaleshwar; farms nearby sell fresh fruit in season.",
          photos: gallery(["straw"], ["panch", "mahab", "khandala"]) }
      ]
    },
    {
      id: "del-jai", code: "DEL → JAI", label: "Delhi → Jaipur",
      from: "Delhi", to: "Jaipur", km: 280, tollOneWay: 600, region: "north_plains",
      via: "NH 48 · Neemrana · Shahpura · Amer",
      thumb: "Hawa Mahal 2011.jpg",
      bestLeave: { time: "05:30" },
      traffic: "Clear Gurugram and the Kherki Daula plaza before 7 AM; the NH 48 stretch to Neemrana slows with trucks after 9.",
      tollNote: "Car estimate for the NH 48 plazas. Confirm on Rajmargyatra.",
      dest: {
        blurb: "The Pink City: Hawa Mahal's honeycomb façade, City Palace courtyards and evening light on Nahargarh.",
        photos: gallery(["hawa", "jal", "amer"])
      },
      stops: [
        { id: "neemrana", type: "breakfast", name: "Parathas at Neemrana", town: "Neemrana · NH 48",
          lat: 27.9881, lng: 76.3866, mapsQuery: "Neemrana, Rajasthan", costPP: 180, on: true,
          blurb: "Highway dhabas serve stuffed parathas with white butter. The 15th-century Fort-Palace is 2 km off the road.",
          photos: gallery(["paratha", "neem"]) },
        { id: "shahpura", type: "tea", name: "Kulhad chai at Shahpura", town: "Shahpura",
          lat: 27.3890, lng: 75.9590, mapsQuery: "Shahpura, Jaipur, Rajasthan", costPP: 30, on: true,
          blurb: "Clay-cup masala chai at the roadside stalls, an hour short of Jaipur.",
          photos: gallery(["chai"], ["neem", "amer"]) },
        { id: "amer", type: "scenic", name: "Amer Fort & Jal Mahal", town: "Amer",
          lat: 26.9855, lng: 75.8513, mapsQuery: "Amer Fort, Jaipur", costPP: 0, on: true,
          blurb: "Hilltop fort-palace above Maota Lake. Jal Mahal is a view-only photo stop on the way into the city.",
          photos: gallery(["amer", "jal"]) },
        { id: "jaipur-lunch", type: "lunch", name: "Rajasthani thali", town: "Jaipur · MI Road",
          lat: 26.9150, lng: 75.8050, mapsQuery: "MI Road, Jaipur", costPP: 450, on: true,
          blurb: "Dal baati churma, gatte ki sabzi and ker sangri: the full thali is a sit-down lunch.",
          photos: gallery(["raj"], ["hawa"]) }
      ]
    }
  ];

  var SLOT = {
    breakfast: { label: "BREAKFAST STOP", short: "Bf", icon: "🍳" },
    scenic:    { label: "SCENIC VIEWPOINT", short: "Scenic", icon: "🏞️" },
    lunch:     { label: "LUNCH", short: "Lunch", icon: "🍛" },
    tea:       { label: "TEA & REST", short: "Tea", icon: "☕" },
    custom:    { label: "CUSTOM STOP", short: "Stop", icon: "📍" }
  };

  var DEFAULTS = { fuel: 103, mileage: 15, travellers: 2, speed: 55 };
  var LS = { profile: "tb_profile_v1", wish: "tb_wishlist_v1", trips: "tb_trips_v1", reminder: "tb_reminder_v1" };

  var state = {
    corridor: null, from: null, to: null,
    selected: [], custom: [],
    touched: { km: false, toll: false, food: false, depart: false },
    pendingAfterLogin: "maps"
  };
  var galleries = {};
  var lastFocus = null, reminderTimer = null;

  /* ---------------- Helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function fmtTime(d) { return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }); }
  function fmtDateTime(d) { return d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }); }
  function fmtDur(min) { var h = Math.floor(min / 60), m = Math.round(min % 60); return (h ? h + " h " : "") + (m ? m + " min" : (h ? "" : "0 min")); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function toLocalInput(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3600);
  }
  function resolveCity(text) {
    var k = String(text || "").trim().toLowerCase();
    if (!k) return null;
    var key = CITY_ALIASES[k] || Object.keys(CITIES).find(function (c) { return c.toLowerCase() === k; });
    if (key) return { key: key, place: CITIES[key] };
    return { key: null, place: { name: text.trim(), mapsQuery: text.trim() } };
  }
  function findCorridor(fromKey, toKey) {
    return CORRIDORS.find(function (c) { return c.from === fromKey && c.to === toKey; }) || null;
  }
  function departureDate() {
    var v = $("depart").value; var d = v ? new Date(v) : null;
    return d && !isNaN(d) ? d : nextMorning("05:30");
  }
  function nextMorning(hhmm) {
    var p = hhmm.split(":"), d = new Date();
    d.setDate(d.getDate() + 1); d.setHours(+p[0], +p[1], 0, 0);
    return d;
  }
  function travellers() { return Math.max(1, Math.min(12, parseInt($("travellers").value, 10) || 1)); }

  /* Swap broken images for the brand fallback (capture phase catches <img> errors). */
  document.addEventListener("error", function (e) {
    var el = e.target;
    if (el && el.tagName === "IMG" && el.src !== FALLBACK_IMG) { el.src = FALLBACK_IMG; el.classList.add("is-fallback"); }
  }, true);

  /* ---------------- Gallery (inline) ---------------- */
  function badgeHTML(list) {
    return list.map(function (b) { return '<span class="badge">' + esc(b) + "</span>"; }).join("");
  }
  function galleryHTML(gid, title, list, badges) {
    galleries[gid] = { title: title, list: list, i: 0 };
    var first = list[0];
    var thumbs = list.map(function (p, i) {
      return '<button type="button" class="g-thumb" data-gid="' + gid + '" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + ' of ' + list.length + '"' + (i === 0 ? ' aria-current="true"' : "") + ">" +
        '<img src="' + wm(p.file, W.thumb) + '" alt="" loading="lazy" decoding="async" width="96" height="54"></button>';
    }).join("");
    return '<div class="gallery" id="' + gid + '">' +
      '<div class="g-stage">' +
        '<img class="g-main" src="' + wm(first.file, W.main) + '" alt="' + esc(title + ": " + first.caption) + '" loading="lazy" decoding="async">' +
        '<div class="g-shade"></div>' +
        '<div class="g-badges">' + badgeHTML(badges || []) + "</div>" +
        '<button type="button" class="g-nav g-prev" data-gid="' + gid + '" data-step="-1" aria-label="Previous photo">‹</button>' +
        '<button type="button" class="g-nav g-next" data-gid="' + gid + '" data-step="1" aria-label="Next photo">›</button>' +
        '<div class="g-meta"><span class="g-cap">' + esc(capText(first)) + '</span><span class="g-count">1 / ' + list.length + "</span></div>" +
      "</div>" +
      '<div class="g-strip" role="group" aria-label="' + esc(title) + ' photos">' + thumbs + "</div>" +
      '<button type="button" class="btn-ghost g-all" data-lightbox="' + gid + '">Explore all ' + list.length + " photos ⤢</button>" +
    "</div>";
  }
  function capText(p) { return p.caption + (p.rep ? " · representative photo" : ""); }
  function showInline(gid, i) {
    var g = galleries[gid]; if (!g) return;
    var n = g.list.length; i = (i + n) % n; g.i = i;
    var root = $(gid); if (!root) return;
    var p = g.list[i], img = root.querySelector(".g-main");
    img.classList.remove("is-fallback");
    img.src = wm(p.file, W.main);
    img.alt = g.title + ": " + p.caption;
    root.querySelector(".g-cap").textContent = capText(p);
    root.querySelector(".g-count").textContent = (i + 1) + " / " + n;
    root.querySelectorAll(".g-thumb").forEach(function (t, k) {
      if (k === i) { t.setAttribute("aria-current", "true"); t.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
      else t.removeAttribute("aria-current");
    });
  }

  /* ---------------- Lightbox ---------------- */
  var lb = { gid: null, i: 0 };
  function openLightbox(gid, i) {
    var g = galleries[gid]; if (!g) return;
    lastFocus = document.activeElement;
    lb.gid = gid; lb.i = i || 0;
    $("lbTitle").textContent = g.title;
    $("lbStrip").innerHTML = g.list.map(function (p, k) {
      return '<button type="button" class="lb-thumb" data-k="' + k + '" aria-label="Photo ' + (k + 1) + '"><img src="' + wm(p.file, W.thumb) + '" alt="" loading="lazy"></button>';
    }).join("");
    $("lightbox").hidden = false;
    document.body.classList.add("no-scroll");
    renderLightbox();
    $("lbClose").focus();
  }
  function renderLightbox() {
    var g = galleries[lb.gid]; var n = g.list.length;
    lb.i = (lb.i + n) % n;
    var p = g.list[lb.i];
    var img = $("lbImg");
    img.classList.remove("is-fallback");
    img.src = wm(p.file, W.full);
    img.alt = g.title + ": " + p.caption;
    $("lbCap").textContent = capText(p);
    $("lbCount").textContent = (lb.i + 1) + " / " + n;
    $("lbCredit").href = commonsPage(p.file);
    $("lbStrip").querySelectorAll(".lb-thumb").forEach(function (t, k) {
      if (k === lb.i) { t.setAttribute("aria-current", "true"); t.scrollIntoView({ block: "nearest", inline: "center" }); }
      else t.removeAttribute("aria-current");
    });
    // Warm the neighbours so swiping feels instant.
    [1, -1].forEach(function (d) { var q = g.list[(lb.i + d + n) % n]; (new Image()).src = wm(q.file, W.full); });
  }
  function closeLightbox() {
    $("lightbox").hidden = true;
    document.body.classList.remove("no-scroll");
    if (lb.gid) showInline(lb.gid, lb.i);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------------- Route & state ---------------- */
  function applyRoute(fromText, toText, opts) {
    var f = resolveCity(fromText), t = resolveCity(toText);
    if (!f || !t) { toast("Add both an origin and a destination."); return; }
    state.from = f.place; state.to = t.place;
    state.corridor = (f.key && t.key) ? findCorridor(f.key, t.key) : null;
    state.selected = state.corridor ? state.corridor.stops.filter(function (s) { return s.on; }).map(function (s) { return s.id; }) : [];
    if (!(opts && opts.keepCustom)) state.custom = [];
    state.touched.km = state.touched.toll = state.touched.food = false;
    if (state.corridor && !state.touched.depart) $("depart").value = toLocalInput(nextMorning(state.corridor.bestLeave.time));
    $("from").value = state.from.name === "Goa (Panaji)" ? "Goa" : state.from.name;
    $("to").value = state.to.name === "Goa (Panaji)" ? "Goa" : state.to.name;
    document.querySelectorAll(".corridor-pill").forEach(function (c) {
      c.setAttribute("aria-pressed", state.corridor && c.getAttribute("data-corridor") === state.corridor.id ? "true" : "false");
    });
    renderAll();
  }

  function allStops() { return state.corridor ? state.corridor.stops : []; }
  function chosenStops() {
    var chosen = allStops().filter(function (s) { return state.selected.indexOf(s.id) !== -1; });
    return TB.orderStops(state.from, state.to, chosen.concat(state.custom));
  }
  function routeKm() {
    if (state.touched.km) return Math.max(1, +$("cKm").value || 1);
    if (state.corridor) return state.corridor.km;
    if (typeof state.from.lat === "number" && typeof state.to.lat === "number") return Math.round(TB.roadKm(state.from, state.to));
    return 300;
  }
  function plan() {
    var stops = chosenStops();
    var p = TB.computeETAs(departureDate(), state.from, state.to, stops, { avgSpeedKmph: DEFAULTS.speed, totalKm: routeKm() });
    p.stops = stops;
    return p;
  }

  function renderAll() {
    var p = plan();
    renderHeader(p);
    renderTimeline(p);
    renderDestination(p);
    renderAnalytics(p);
    renderSyncBar(p);
    renderNav();
  }

  function renderHeader(p) {
    var c = state.corridor;
    $("corridorEyebrow").textContent = "ROUTE CORRIDOR // " + (state.from.name + " → " + state.to.name).toUpperCase();
    $("corridorVia").textContent = c ? c.via : "Custom route · add your own stops below";
    $("statKm").textContent = p.driveKm + " km";
    $("statDrive").textContent = fmtDur(p.driveMinutes);
    $("statStops").textContent = p.stops.length;
    $("statArrive").textContent = fmtTime(p.arrival);
  }

  /* ---------------- Section 2: highway slot timeline ---------------- */
  function legFor(p, id) { return p.legs.find(function (l) { return l.stop.id === id; }); }

  function renderTimeline(p) {
    var stops = allStops();
    var order = TB.orderStops(state.from, state.to, stops.slice());
    // Slot numbering follows the timeline order of the included stops.
    var n = 0, slotNo = {};
    p.stops.forEach(function (s) { slotNo[s.id] = ++n; });
    var html = order.map(function (s) { return stopCard(s, p, slotNo[s.id]); }).join("");
    html += state.custom.map(function (s) { return customCard(s, p, slotNo[s.id]); }).join("");
    if (!stops.length && !state.custom.length) {
      html = '<div class="glass empty">No curated corridor for this route yet. Add your own stops below and Travel Buddy will time them.</div>';
    }
    $("timeline").innerHTML = html;
    $("timelineStart").textContent = state.from.name + " · depart " + fmtTime(departureDate());
    $("timelineEnd").textContent = state.to.name + " · arrive " + fmtTime(p.arrival);
    refreshWishButtons();
  }

  function stopCard(s, p, no) {
    var on = state.selected.indexOf(s.id) !== -1;
    var leg = on ? legFor(p, s.id) : null;
    var slot = SLOT[s.type] || SLOT.custom;
    var kmFromStart = on ? kmTo(p, s.id) : null;
    var badges = [];
    badges.push("⏰ " + (leg ? leg.dwellMin : TB.computeETAs(new Date(), state.from, state.to, [s], {}).legs[0].dwellMin) + " min stop");
    if (kmFromStart != null) badges.push("📍 " + kmFromStart + " km from start");
    if (s.costPP) badges.push("₹ ~" + s.costPP + " / person");
    var gid = "g-" + s.id;
    return '<article class="slot glass' + (on ? " is-on" : " is-off") + '" data-type="' + s.type + '">' +
      '<div class="slot-rail"><span class="slot-dot">' + slot.icon + "</span></div>" +
      '<div class="slot-body">' +
        '<header class="slot-head">' +
          '<div><p class="micro">' + (on ? pad(no) : "··") + " — " + slot.label + "</p>" +
          "<h3>" + esc(s.name) + "</h3>" +
          '<p class="slot-town">' + esc(s.town) + (leg ? " · arrive " + fmtTime(leg.arrive) + " · leave " + fmtTime(leg.depart) : " · not in route") + "</p></div>" +
          '<button type="button" class="wish" data-wish="' + s.id + '" data-name="' + esc(s.name) + '" aria-pressed="false" aria-label="Save ' + esc(s.name) + ' to wishlist">♡</button>' +
        "</header>" +
        galleryHTML(gid, s.name, s.photos, badges) +
        '<p class="slot-blurb">' + esc(s.blurb) + "</p>" +
        photoNote(s.photos) +
        '<label class="switch"><input type="checkbox" data-toggle="' + s.id + '"' + (on ? " checked" : "") + '><span class="track" aria-hidden="true"><span class="knob"></span></span><span>Include in Maps route</span></label>' +
      "</div></article>";
  }
  function photoNote(list) {
    var own = list.ownCount, total = list.length;
    var rep = list.some(function (x) { return x.rep; });
    var bits = [];
    if (own < total) bits.push("Photos " + (own + 1) + "–" + total + " show other places on this corridor (named in each caption).");
    if (rep) bits.push("Food photos are representative of the dish, not of a specific eatery.");
    return bits.length ? '<p class="fine">' + esc(bits.join(" ")) + "</p>" : "";
  }
  function customCard(s, p, no) {
    var leg = legFor(p, s.id);
    return '<article class="slot glass is-on" data-type="custom">' +
      '<div class="slot-rail"><span class="slot-dot">📍</span></div>' +
      '<div class="slot-body"><header class="slot-head"><div>' +
        '<p class="micro">' + pad(no || 0) + " — " + (SLOT[s.stopType] || SLOT.custom).label + "</p>" +
        "<h3>" + esc(s.name) + "</h3>" +
        '<p class="slot-town">Custom stop' + (leg ? " · arrive " + fmtTime(leg.arrive) : "") + "</p></div>" +
        '<button type="button" class="btn-ghost sm" data-remove="' + s.id + '">Remove</button>' +
      "</header></div></article>";
  }
  function kmTo(p, id) {
    var km = 0;
    for (var i = 0; i < p.legs.length; i++) { km += p.legs[i].legKm; if (p.legs[i].stop.id === id) return km; }
    return null;
  }

  function renderDestination(p) {
    var c = state.corridor;
    var box = $("destCard");
    if (!c) { box.hidden = true; return; }
    box.hidden = false;
    $("destName").textContent = state.to.name;
    $("destBlurb").textContent = c.dest.blurb;
    $("destGallery").innerHTML = galleryHTML("g-dest", state.to.name, c.dest.photos,
      ["🏁 Arrive " + fmtTime(p.arrival), "🛣️ " + p.driveKm + " km"]);
    $("destNote").innerHTML = photoNote(c.dest.photos);
    var w = $("destWish"); w.setAttribute("data-wish", "dest-" + c.id); w.setAttribute("data-name", state.to.name);
    refreshWishButtons();
  }

  /* ---------------- Section 3: analytics board ---------------- */
  function renderAnalytics(p) {
    var c = state.corridor;
    var depart = departureDate();
    // Best time to leave
    var best = c ? c.bestLeave.time : "05:30";
    $("bestTime").textContent = fmtTime(nextMorning(best));
    var ins = TB.departureInsights(c || { region: "ghats" }, depart, p.arrival, state.to);
    $("insights").innerHTML = ins.map(function (x) {
      return '<li class="ins ins-' + x.status + '"><span class="ins-dot" aria-hidden="true"></span><div><p class="micro">' + esc(x.label.toUpperCase()) + "</p><p>" + esc(x.text) + "</p></div></li>";
    }).join("");
    // Cost
    if (!state.touched.km) $("cKm").value = routeKm();
    if (!state.touched.toll) $("cToll").value = c ? c.tollOneWay : 0;
    if (!state.touched.food) $("cFood").value = p.stops.reduce(function (sum, s) { return sum + (s.costPP || 0); }, 0) || 300;
    $("tollNote").textContent = c ? c.tollNote : "Add your expected toll for this route.";
    renderCost();
    // Reminder
    var at = new Date(depart.getTime() - 30 * 60000);
    $("remWhen").textContent = fmtDateTime(at);
    $("calLink").href = TB.buildCalendarUrl(
      "🚗 Leave for " + state.to.name + " in 30 min", at, 30,
      "Travel Buddy trip: " + routeChain(p) + "\nDeparture: " + fmtDateTime(depart), state.from.mapsQuery || state.from.name);
    var r = load(LS.reminder, null);
    $("remStatus").textContent = r && new Date(r.at) > new Date() ? "Device reminder set for " + fmtDateTime(new Date(r.at)) + "." : "";
  }

  function renderCost() {
    var n = travellers();
    var cost = TB.estimateCost({
      km: +$("cKm").value, mileageKmpl: +$("cMileage").value, fuelPricePerL: +$("cFuel").value,
      tollOneWay: +$("cToll").value, travellers: n, foodPerPerson: +$("cFood").value
    });
    $("costTotal").textContent = inr(cost.total);
    $("costPer").textContent = inr(cost.perPerson);
    $("costHeads").textContent = n;
    $("travCount").textContent = n;
    var max = Math.max(cost.fuel, cost.toll, cost.food, 1);
    [["Fuel", cost.fuel, cost.litres + " L"], ["Tolls", cost.toll, "one way"], ["Food", cost.food, n + " × " + inr(+$("cFood").value)]].forEach(function (r, i) {
      var row = $("bar" + i);
      row.querySelector(".bar-label").textContent = r[0];
      row.querySelector(".bar-val").textContent = inr(r[1]);
      row.querySelector(".bar-sub").textContent = r[2];
      row.querySelector(".bar-fill").style.width = Math.max(4, Math.round(r[1] / max * 100)) + "%";
    });
    state.lastCost = cost;
  }

  /* ---------------- Section 4: sync bar ---------------- */
  function routeChain(p) {
    var parts = [state.from.name].concat(p.stops.map(function (s) {
      var sl = SLOT[s.type] || SLOT.custom;
      return s.name.replace(/^(Lunch at|Breakfast at) /, "") + " (" + sl.short + ")";
    }), [state.to.name]);
    return parts.join(" → ");
  }
  function renderSyncBar(p) {
    var nodes = ['<span class="chain-node chain-end">' + esc(state.from.name) + "</span>"]
      .concat(p.stops.map(function (s) {
        var sl = SLOT[s.type] || SLOT.custom;
        return '<span class="chain-node">' + esc(s.name) + " <em>(" + sl.short + ")</em></span>";
      }), ['<span class="chain-node chain-end">' + esc(state.to.name) + "</span>"]);
    $("chain").innerHTML = nodes.join('<span class="chain-arrow" aria-hidden="true">→</span>');
    $("chainMeta").textContent = p.stops.length + " stops · " + p.driveKm + " km · arrive " + fmtTime(p.arrival);
  }

  /* ---------------- Wishlist & saved trips ---------------- */
  function getWish() { return load(LS.wish, []); }
  function refreshWishButtons() {
    var ids = getWish().map(function (w) { return w.id; });
    document.querySelectorAll("[data-wish]").forEach(function (b) {
      var on = ids.indexOf(b.getAttribute("data-wish")) !== -1;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "♥" : "♡";
    });
  }
  function toggleWish(id, name) {
    var list = getWish();
    var i = list.findIndex(function (w) { return w.id === id; });
    if (i === -1) { list.push({ id: id, name: name, corridor: state.corridor ? state.corridor.label : "", at: new Date().toISOString() }); toast("Saved " + name + " to your wishlist."); }
    else { list.splice(i, 1); toast("Removed " + name + " from your wishlist."); }
    save(LS.wish, list);
    refreshWishButtons(); renderNav(); renderVault();
  }
  function currentTrip() {
    var p = plan();
    var maps = TB.buildMapsUrl(state.from, state.to, p.stops);
    return {
      id: uid(), savedAt: new Date().toISOString(),
      corridorId: state.corridor ? state.corridor.id : null,
      from: state.from.name, to: state.to.name,
      fromText: $("from").value, toText: $("to").value,
      departure: departureDate().toISOString(), km: p.driveKm,
      stops: p.stops.map(function (s) { return { id: s.id, name: s.name, type: s.type, mapsQuery: s.mapsQuery || s.name }; }),
      estCost: state.lastCost || { total: 0 }, mapsUrl: maps.url, truncated: maps.truncated
    };
  }
  function saveTrip(trip) {
    var trips = load(LS.trips, []);
    trips.unshift(trip); save(LS.trips, trips.slice(0, 20));
    renderNav(); renderVault();
  }
  function renderNav() {
    $("wishCount").textContent = getWish().length;
    $("tripCount").textContent = load(LS.trips, []).length;
    var prof = load(LS.profile, null);
    $("profileLabel").textContent = prof && prof.name ? prof.name.split(" ")[0] : "Profile";
    $("profileBtn").setAttribute("aria-label", prof ? "Signed in as " + prof.name + ". Open profile" : "Sign in");
  }
  function renderVault() {
    var wish = getWish(), trips = load(LS.trips, []);
    $("wishList").innerHTML = wish.length ? wish.map(function (w) {
      return '<li><span>' + esc(w.name) + (w.corridor ? ' <small>' + esc(w.corridor) + "</small>" : "") + '</span><button type="button" class="btn-ghost sm" data-unwish="' + esc(w.id) + '" data-name="' + esc(w.name) + '">Remove</button></li>';
    }).join("") : '<li class="muted">Tap ♡ on any stop to keep it here.</li>';
    $("tripList").innerHTML = trips.length ? trips.map(function (t) {
      return '<li><span>' + esc(t.from + " → " + t.to) + " <small>" + esc(fmtDateTime(new Date(t.departure))) + " · " + t.stops.length + ' stops</small></span><span class="row-actions"><button type="button" class="btn-ghost sm" data-load="' + t.id + '">Load</button><a class="btn-ghost sm" href="' + esc(t.mapsUrl) + '" target="_blank" rel="noopener">Maps</a><button type="button" class="btn-ghost sm" data-deltrip="' + t.id + '">Delete</button></span></li>';
    }).join("") : '<li class="muted">Trips you open in Google Maps are saved here on this device.</li>';
  }
  function loadTrip(id) {
    var t = load(LS.trips, []).find(function (x) { return x.id === id; });
    if (!t) return;
    state.touched.depart = true;
    $("depart").value = toLocalInput(new Date(t.departure));
    applyRoute(t.fromText || t.from, t.toText || t.to);
    var ids = allStops().map(function (s) { return s.id; });
    state.selected = t.stops.filter(function (s) { return ids.indexOf(s.id) !== -1; }).map(function (s) { return s.id; });
    state.custom = t.stops.filter(function (s) { return ids.indexOf(s.id) === -1; }).map(function (s) { return { id: s.id, type: "custom", stopType: s.type, name: s.name, mapsQuery: s.mapsQuery }; });
    renderAll();
    $("plan").scrollIntoView({ behavior: "smooth" });
    toast("Loaded your trip to " + t.to + ".");
  }

  /* ---------------- Maps hand-off & Quick Login ---------------- */
  function openMaps(url) {
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url; // pop-up blocked (common in in-app browsers)
  }
  function onSyncClick() {
    var trip = currentTrip();
    if (trip.truncated) toast("Google Maps takes up to " + TB.MAX_WAYPOINTS + " stops in one link. The first " + TB.MAX_WAYPOINTS + " were added.");
    var profile = load(LS.profile, null);
    if (profile) {
      openMaps(trip.mapsUrl);
      saveTrip(trip);
      TB.sendToDrive(buildPayload("trip_opened", profile, trip));
      return;
    }
    state.pendingAfterLogin = "maps";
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
        estTotalINR: trip.estCost.total, travellers: travellers(),
        mapsUrl: trip.mapsUrl
      }
    };
  }

  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function onKeydown(e) {
    if (!$("lightbox").hidden) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") { lb.i++; renderLightbox(); }
      else if (e.key === "ArrowLeft") { lb.i--; renderLightbox(); }
      else if (e.key === "Tab") trapIn($("lightbox"), e);
      return;
    }
    if (!$("loginBackdrop").hidden) {
      if (e.key === "Escape") closeLogin();
      else if (e.key === "Tab") trapIn($("loginModal"), e);
    }
  }
  function trapIn(root, e) {
    var f = focusables(root); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function openLogin() {
    lastFocus = document.activeElement;
    var maps = state.pendingAfterLogin === "maps";
    $("loginTitle").textContent = maps ? "Quick Login to Sync to Google Maps" : "Quick Login";
    $("loginSubmit").textContent = maps ? "Sync & Open Google Maps →" : "Save my profile →";
    $("loginSub").textContent = maps ? "Instant handoff. Your selected stops will load directly into Google Maps." : "Save your details once; next time your route opens straight in Google Maps.";
    $("loginBackdrop").hidden = false;
    document.body.classList.add("no-scroll");
    setTimeout(function () { $("lName").focus(); }, 30);
  }
  function closeLogin() {
    $("loginBackdrop").hidden = true;
    document.body.classList.remove("no-scroll");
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
      var bad = $("loginForm").querySelector('[aria-invalid="true"]') || ($("lConsent").checked ? null : $("lConsent"));
      if (bad) bad.focus();
      return;
    }
    var profile = {
      name: data.name, phone: data.phone, email: data.email,
      consent: { given: true, at: new Date().toISOString(), version: "2026-12-v1",
        text: "Travel Buddy may save these details and this trip, and contact me about it." },
      createdAt: new Date().toISOString()
    };
    var trip = currentTrip();
    var toMaps = state.pendingAfterLogin === "maps";
    // 1) Open Maps synchronously inside the submit gesture so pop-up blockers allow it.
    if (toMaps) openMaps(trip.mapsUrl);
    // 2) Persist locally and sync in the background (non-blocking).
    save(LS.profile, profile);
    if (toMaps) saveTrip(trip);
    TB.sendToDrive(buildPayload(toMaps ? "login_and_trip" : "login", profile, trip));
    closeLogin();
    renderNav();
    toast(toMaps ? "Welcome, " + data.name.split(" ")[0] + "! Your route is open in Google Maps." : "Welcome, " + data.name.split(" ")[0] + "! You're signed in.");
  }
  function onProfileClick() {
    var prof = load(LS.profile, null);
    if (!prof) { state.pendingAfterLogin = "profile"; openLogin(); return; }
    if (window.confirm("Signed in as " + prof.name + " (" + prof.phone + ").\n\nSign out on this device?")) {
      localStorage.removeItem(LS.profile); renderNav(); toast("Signed out on this device.");
    }
  }

  /* ---------------- Reminder ---------------- */
  function armReminder(at, label) {
    clearTimeout(reminderTimer);
    var ms = at.getTime() - Date.now();
    if (ms <= 0 || ms > 2147483647) return;
    reminderTimer = setTimeout(function () {
      var msg = "Time to get ready: " + label + " leaves in 30 minutes.";
      try { if ("Notification" in window && Notification.permission === "granted") new Notification("Travel Buddy", { body: msg }); } catch (e) { /* ignore */ }
      toast(msg);
    }, ms);
  }
  function setReminder() {
    var at = new Date(departureDate().getTime() - 30 * 60000);
    if (at <= new Date()) { toast("Pick a departure at least 30 minutes from now."); return; }
    var label = state.from.name + " → " + state.to.name;
    var done = function () {
      save(LS.reminder, { at: at.toISOString(), label: label });
      armReminder(at, label);
      $("remStatus").textContent = "Device reminder set for " + fmtDateTime(at) + ". Keep this tab open, or add it to Google Calendar.";
    };
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().then(done, done);
    else done();
  }

  /* ---------------- Custom stops ---------------- */
  // Rough position along the drive by stop type, used only when we cannot
  // recognise the town in a custom stop's name.
  var TYPE_HINT = { breakfast: 0.2, scenic: 0.5, lunch: 0.65, tea: 0.8 };
  // Highway towns we can place on the line between origin and destination.
  var TOWNS = {
    hosur: [12.7409, 77.8253], krishnagiri: [12.5186, 78.2137], ambur: [12.7904, 78.7166],
    vellore: [12.9165, 79.1325], villupuram: [11.9401, 79.4861], tindivanam: [12.2340, 79.6550],
    tiruvannamalai: [12.2253, 79.0747], gingee: [12.2530, 79.4170], auroville: [12.0052, 79.8106],
    tumakuru: [13.3379, 77.1173], tumkur: [13.3379, 77.1173], kyatsandra: [13.3170, 77.1460], sira: [13.7450, 76.9090],
    hiriyur: [13.9446, 76.6170], chitradurga: [14.2251, 76.3980], davanagere: [14.4644, 75.9218],
    haveri: [14.7951, 75.3991], hubballi: [15.3647, 75.1240], hubli: [15.3647, 75.1240], dharwad: [15.4589, 75.0078],
    belagavi: [15.8497, 74.4977], belgaum: [15.8497, 74.4977],
    lonavala: [18.7546, 73.4062], khandala: [18.7600, 73.3800], pune: [18.5204, 73.8567],
    satara: [17.6805, 74.0183], wai: [17.9524, 73.8916], panchgani: [17.9250, 73.8000],
    gurugram: [28.4595, 77.0266], gurgaon: [28.4595, 77.0266], behror: [27.8886, 76.2860],
    neemrana: [27.9894, 76.3846], kotputli: [27.7027, 76.1997], shahpura: [27.3893, 75.9595], amer: [26.9855, 75.8513]
  };
  function guessTown(text) {
    var t = String(text || "").toLowerCase();
    var hit = Object.keys(TOWNS).find(function (k) { return new RegExp("\\b" + k + "\\b").test(t); });
    return hit ? { lat: TOWNS[hit][0], lng: TOWNS[hit][1] } : null;
  }
  function addCustom(e) {
    e.preventDefault();
    var name = $("customName").value.trim();
    if (name.length < 2) { toast("Type a place name, e.g. 'Hosur' or 'Murugan Idli Shop, Krishnagiri'."); return; }
    var type = $("customType").value;
    var c = resolveCity(name);
    var s = { id: "c-" + uid(), type: type, stopType: type, name: name, mapsQuery: c.place.mapsQuery || name };
    var g = c.key ? c.place : guessTown(name);
    if (g) { s.lat = g.lat; s.lng = g.lng; }
    else s.hint = TYPE_HINT[type] != null ? TYPE_HINT[type] : 0.9;
    state.custom.push(s);
    $("customName").value = "";
    renderAll();
    toast("Added " + name + " to your route. Check its order in Google Maps.");
  }

  /* ---------------- Events ---------------- */
  function bind() {
    $("routeForm").addEventListener("submit", function (e) { e.preventDefault(); applyRoute($("from").value, $("to").value, { keepCustom: true }); $("plan").scrollIntoView({ behavior: "smooth" }); });
    $("swapBtn").addEventListener("click", function () { var a = $("from").value; $("from").value = $("to").value; $("to").value = a; applyRoute($("from").value, $("to").value); });
    $("depart").addEventListener("change", function () { state.touched.depart = true; renderAll(); });
    $("travellers").addEventListener("change", function () { $("travellers").value = travellers(); renderCost(); });
    $("travMinus").addEventListener("click", function () { $("travellers").value = Math.max(1, travellers() - 1); renderCost(); });
    $("travPlus").addEventListener("click", function () { $("travellers").value = Math.min(12, travellers() + 1); renderCost(); });
    ["cKm", "cMileage", "cFuel", "cToll", "cFood"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        if (id === "cKm") { state.touched.km = true; renderAll(); return; }
        if (id === "cToll") state.touched.toll = true;
        if (id === "cFood") state.touched.food = true;
        renderCost();
      });
    });
    $("customForm").addEventListener("submit", addCustom);
    $("syncBtn").addEventListener("click", onSyncClick);
    $("saveTripBtn").addEventListener("click", function () { saveTrip(currentTrip()); toast("Trip saved on this device."); });
    $("loginForm").addEventListener("submit", onLoginSubmit);
    $("loginClose").addEventListener("click", closeLogin);
    $("loginBackdrop").addEventListener("click", function (e) { if (e.target === $("loginBackdrop")) closeLogin(); });
    $("profileBtn").addEventListener("click", onProfileClick);
    $("remBtn").addEventListener("click", setReminder);
    $("lbClose").addEventListener("click", closeLightbox);
    $("lbPrev").addEventListener("click", function () { lb.i--; renderLightbox(); });
    $("lbNext").addEventListener("click", function () { lb.i++; renderLightbox(); });
    $("lightbox").addEventListener("click", function (e) { if (e.target === $("lightbox") || e.target.classList.contains("lb-stage")) closeLightbox(); });
    document.addEventListener("keydown", onKeydown);

    // Swipe on the lightbox stage and inline galleries.
    var sx = null, sTarget = null;
    document.addEventListener("touchstart", function (e) { var st = e.target.closest(".g-stage, .lb-stage"); if (st) { sx = e.touches[0].clientX; sTarget = st; } }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (sx == null || !sTarget) return;
      var dx = e.changedTouches[0].clientX - sx; var t = sTarget; sx = null; sTarget = null;
      if (Math.abs(dx) < 40) return;
      var step = dx < 0 ? 1 : -1;
      if (t.classList.contains("lb-stage")) { lb.i += step; renderLightbox(); }
      else { var gid = t.parentNode.id; showInline(gid, galleries[gid].i + step); }
    }, { passive: true });

    document.addEventListener("click", function (e) {
      var el = e.target.closest("button, a"); if (!el) return;
      var d = el.dataset;
      if (d.corridor) { var c = CORRIDORS.find(function (x) { return x.id === d.corridor; }); state.touched.depart = false; applyRoute(c.from, c.to); $("plan").scrollIntoView({ behavior: "smooth" }); }
      else if (d.gid && d.step) showInline(d.gid, galleries[d.gid].i + (+d.step));
      else if (d.gid && d.i != null) showInline(d.gid, +d.i);
      else if (d.lightbox) openLightbox(d.lightbox, galleries[d.lightbox].i);
      else if (el.classList.contains("lb-thumb")) { lb.i = +d.k; renderLightbox(); }
      else if (d.wish) toggleWish(d.wish, d.name);
      else if (d.unwish) toggleWish(d.unwish, d.name);
      else if (d.remove) { state.custom = state.custom.filter(function (s) { return s.id !== d.remove; }); renderAll(); }
      else if (d.load) loadTrip(d.load);
      else if (d.deltrip) { save(LS.trips, load(LS.trips, []).filter(function (t) { return t.id !== d.deltrip; })); renderNav(); renderVault(); }
    });
    document.addEventListener("change", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-toggle");
      if (!id) return;
      var i = state.selected.indexOf(id);
      if (e.target.checked && i === -1) state.selected.push(id);
      if (!e.target.checked && i !== -1) state.selected.splice(i, 1);
      state.touched.food = false;
      renderAll();
    });
    window.addEventListener("online", function () { TB.flushQueue(); });
  }

  function renderCorridorPills() {
    $("corridorPills").innerHTML = CORRIDORS.map(function (c) {
      return '<button type="button" class="corridor-pill" data-corridor="' + c.id + '" aria-pressed="false">' +
        '<img src="' + wm(c.thumb, W.thumb) + '" alt="" loading="lazy" width="44" height="44">' +
        '<span><small>' + esc(c.code) + "</small>" + esc(c.label) + "</span></button>";
    }).join("");
    $("cityList").innerHTML = Object.keys(CITIES).map(function (k) { return '<option value="' + esc(k) + '">'; }).join("");
  }

  // Keep the sticky sync bar out of the way while the hero search is on screen.
  function tuckSyncBar() {
    var bar = document.querySelector(".syncbar"), hero = document.querySelector(".hero");
    if (!bar || !hero || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      bar.classList.toggle("is-tucked", e.isIntersecting && e.intersectionRatio > 0.45);
    }, { threshold: [0, 0.45, 1] }).observe(hero);
  }

  function init() {
    // Hero image may already have failed before this script ran.
    var hero = $("heroImg");
    if (hero && hero.complete && hero.naturalWidth === 0) hero.src = FALLBACK_IMG;
    $("cMileage").value = DEFAULTS.mileage;
    $("cFuel").value = DEFAULTS.fuel;
    $("travellers").value = DEFAULTS.travellers;
    renderCorridorPills();
    bind();
    tuckSyncBar();
    var q = new URLSearchParams(location.search);
    var from = q.get("from"), to = q.get("to");
    if (from && to) applyRoute(from, to); else applyRoute("Bengaluru", "Puducherry");
    renderVault();
    var r = load(LS.reminder, null);
    if (r && new Date(r.at) > new Date()) armReminder(new Date(r.at), r.label);
    TB.flushQueue();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
