/* ==========================================================================
   Travel Buddy — taskBrain.js
   Route intelligence: stop ordering, ETAs, daylight + season advice, cost
   maths, Google Maps / Calendar URLs, and the Google Drive (Apps Script)
   webhook with a localStorage retry queue. No DOM access in this file.
   v2 (Dec 2026): adds tea stops, sunTimes() and departureInsights().
   ========================================================================== */
(function (global) {
  "use strict";

  var DRIVE_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbzzaC2K_4RhaamxZVjuvQdTv7ewO1XyFONEGX0f9eTiNiZ4iM0eknQ1jjqrEpmzhRgI/exec";

  var QUEUE_KEY = "tb_webhook_queue_v1";
  var MAX_QUEUE = 25;
  var ROAD_FACTOR = 1.25; // straight-line km -> typical Indian highway km
  var MAX_WAYPOINTS = 9; // Google Maps URL (api=1) supports up to 9 waypoints

  var DWELL_MIN = { breakfast: 35, lunch: 50, tea: 20, coffee: 20, scenic: 40, custom: 20 };

  /* ---------------- Geometry ---------------- */
  function toRad(d) { return (d * Math.PI) / 180; }

  function haversineKm(a, b) {
    var R = 6371;
    var dLat = toRad(b.lat - a.lat);
    var dLng = toRad(b.lng - a.lng);
    var s =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }

  function roadKm(a, b) { return haversineKm(a, b) * ROAD_FACTOR; }

  /* Position (0..1+) of a point projected on the origin→destination line. */
  function progressAlong(origin, dest, p) {
    var k = Math.cos(toRad((origin.lat + dest.lat) / 2));
    var vx = (dest.lng - origin.lng) * k, vy = dest.lat - origin.lat;
    var px = (p.lng - origin.lng) * k, py = p.lat - origin.lat;
    var len2 = vx * vx + vy * vy || 1;
    return (px * vx + py * vy) / len2;
  }

  /* ---------------- Stop ordering ---------------- */
  function orderStops(origin, dest, stops) {
    var withGeo = [], noGeo = [];
    (stops || []).forEach(function (s) {
      if (s && typeof s.lat === "number" && typeof s.lng === "number") withGeo.push(s);
      else noGeo.push(s);
    });
    withGeo.sort(function (a, b) {
      return progressAlong(origin, dest, a) - progressAlong(origin, dest, b);
    });
    // Custom stops without coordinates: if they carry a progress hint (0..1,
    // from the stop type), slot them in at that point; otherwise keep the
    // order the traveller added them, just before the destination.
    var hinted = noGeo.filter(function (s) { return s && typeof s.hint === "number"; });
    var rest = noGeo.filter(function (s) { return !(s && typeof s.hint === "number"); });
    if (!hinted.length) return withGeo.concat(rest);
    var keyed = withGeo.map(function (s) { return { s: s, k: progressAlong(origin, dest, s) }; })
      .concat(hinted.map(function (s) { return { s: s, k: s.hint }; }));
    keyed.sort(function (a, b) { return a.k - b.k; });
    return keyed.map(function (x) { return x.s; }).concat(rest);
  }

  /* ---------------- ETAs ---------------- */
  /**
   * @param {Date} departure
   * @param {{lat,lng,name}} origin
   * @param {{lat,lng,name}} dest
   * @param {Array} orderedStops
   * @param {{avgSpeedKmph:number, totalKm?:number}} opts
   * @returns {{legs:Array, arrival:Date, driveKm:number, driveMinutes:number, dwellMinutes:number}}
   */
  function computeETAs(departure, origin, dest, orderedStops, opts) {
    var speed = (opts && opts.avgSpeedKmph) || 55;
    var points = [origin].concat(orderedStops, [dest]);
    var rawKm = [];
    var geoSum = 0;
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      var km = (a && b && typeof a.lat === "number" && typeof b.lat === "number") ? roadKm(a, b) : 0;
      rawKm.push(km);
      geoSum += km;
    }
    // If a known corridor distance exists, scale legs so totals match reality.
    var scale = opts && opts.totalKm && geoSum > 0 ? opts.totalKm / geoSum : 1;

    var t = departure.getTime();
    var legs = [];
    var driveKm = 0, driveMin = 0, dwellMin = 0;
    for (var j = 0; j < rawKm.length; j++) {
      var legKm = rawKm[j] * scale;
      var legMin = (legKm / speed) * 60;
      t += legMin * 60000;
      driveKm += legKm; driveMin += legMin;
      var stop = points[j + 1];
      var isDest = j === rawKm.length - 1;
      var dwell = isDest ? 0 : (DWELL_MIN[stop.type] || DWELL_MIN.custom);
      legs.push({
        stop: stop,
        legKm: Math.round(legKm),
        arrive: new Date(t),
        depart: new Date(t + dwell * 60000),
        dwellMin: dwell,
        isDestination: isDest
      });
      t += dwell * 60000;
      dwellMin += dwell;
    }
    return {
      legs: legs,
      arrival: new Date(t),
      driveKm: Math.round(driveKm),
      driveMinutes: Math.round(driveMin),
      dwellMinutes: dwellMin
    };
  }

  /* ---------------- Best time to leave ---------------- */
  /**
   * Rule-based advice. Bengaluru exits jam from ~7:30 AM; ghats are best in
   * daylight; arriving before dark is the safety baseline.
   */
  function bestTimeToLeave(corridor, totalHours) {
    var hint = corridor && corridor.bestLeave;
    var leave = hint ? hint.time : "05:30";
    var reason = hint ? hint.reason
      : "Leave before 6 AM to clear city traffic and finish the drive in daylight.";
    if (totalHours > 11) {
      reason += " This is a long day; consider splitting it with an overnight halt.";
    }
    return { time: leave, reason: reason };
  }


  /* ---------------- Daylight (approximate solar maths, IST) ---------------- */
  /**
   * Sunrise/sunset for a lat/lng on a date, returned as Date objects.
   * NOAA-style approximation, accurate to a few minutes; good enough for
   * "will we arrive before dark?" advice.
   */
  function sunTimes(date, lat, lng) {
    var rad = Math.PI / 180;
    var start = Date.UTC(date.getFullYear(), 0, 0);
    var day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
    var g = 2 * Math.PI / 365 * (day - 1);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) -
      0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) -
      0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var cosH = (Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl))) - Math.tan(lat * rad) * Math.tan(decl);
    cosH = Math.max(-1, Math.min(1, cosH));
    var ha = Math.acos(cosH) / rad;
    var riseUTCmin = 720 - 4 * (lng + ha) - eqt;
    var setUTCmin = 720 - 4 * (lng - ha) - eqt;
    var base = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return { sunrise: new Date(base + riseUTCmin * 60000), sunset: new Date(base + setUTCmin * 60000) };
  }

  /* ---------------- Departure insights (rule-based, not live data) ---------------- */
  var SEASON = {
    ghats: [
      [[5, 6, 7, 8], "warn", "Monsoon in the Western Ghats: heavy rain, fog and occasional landslide closures. Drive in daylight only and check road status before leaving."],
      [[9, 10, 11, 0, 1], "good", "Post-monsoon to winter: clear skies, green hills and comfortable driving weather."],
      [[2, 3, 4], "ok", "Summer: hot afternoons on the plains. Start early and carry water."]
    ],
    tn_coast: [
      [[9, 10, 11], "warn", "North-east monsoon on the Tamil Nadu coast (Oct–Dec): heavy showers and cyclone alerts are possible. Check IMD warnings."],
      [[0, 1], "good", "Winter: the most pleasant months for this drive."],
      [[2, 3, 4], "ok", "Summer: very hot after 11 AM on the plains. Breakfast early, rest at lunch."],
      [[5, 6, 7, 8], "ok", "South-west monsoon brings light showers inland; the coast stays mostly dry."]
    ],
    north_plains: [
      [[11, 0], "warn", "Winter fog on NH 48 is common at dawn. If visibility is poor, delay departure until about 7:30 AM."],
      [[1, 2, 9, 10], "good", "Mild weather: the best season for a Delhi–Jaipur drive."],
      [[3, 4, 5], "warn", "Peak summer: 40 °C+ by noon. Leave early and plan an indoor lunch."],
      [[6, 7, 8], "ok", "Monsoon showers: roads stay open; watch for waterlogging near city exits."]
    ]
  };

  function seasonAdvice(region, date) {
    var rows = SEASON[region] || SEASON.ghats;
    var m = date.getMonth();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i][0].indexOf(m) !== -1) return { status: rows[i][1], text: rows[i][2] };
    }
    return { status: "ok", text: "Check the local forecast before you leave." };
  }

  /**
   * @returns {Array<{key:string,label:string,status:"good"|"ok"|"warn",text:string}>}
   */
  function departureInsights(corridor, departure, arrival, dest) {
    var out = [];
    var h = departure.getHours() + departure.getMinutes() / 60;
    var rush = (h >= 7.5 && h < 10.5) || (h >= 17 && h < 20.5);
    var traffic = corridor && corridor.traffic ? corridor.traffic :
      "City exits are slowest 7:30–10:30 AM and 5–8:30 PM.";
    out.push({
      key: "traffic", label: "Traffic",
      status: rush ? "warn" : (h < 6.5 ? "good" : "ok"),
      text: (rush ? "Your departure falls in peak city traffic. " : (h < 6.5 ? "Early start: you clear the city before the rush. " : "")) + traffic
    });
    var s = seasonAdvice(corridor && corridor.region, departure);
    out.push({ key: "weather", label: "Season & weather", status: s.status, text: s.text });
    if (dest && typeof dest.lat === "number") {
      var st = sunTimes(arrival, dest.lat, dest.lng);
      var sr = sunTimes(departure, dest.lat, dest.lng).sunrise;
      var margin = Math.round((st.sunset - arrival) / 60000);
      var darkStart = departure < sr;
      var txt = "Sunset at your destination is about " + fmtClock(st.sunset) + ". ";
      if (margin >= 90) txt += "You arrive with roughly " + Math.floor(margin / 60) + " h of daylight to spare.";
      else if (margin >= 0) txt += "Arrival is close to sunset. Trim a stop to keep a buffer.";
      else txt += "You would arrive after dark. Leave earlier or drop a stop.";
      if (darkStart) txt += " The first stretch is before sunrise (" + fmtClock(sr) + "), so keep it to the expressway.";
      out.push({ key: "light", label: "Daylight", status: margin >= 90 ? "good" : (margin >= 0 ? "ok" : "warn"), text: txt });
    }
    return out;
  }

  function fmtClock(d) {
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
  }

  /* ---------------- Cost ---------------- */
  /**
   * All inputs are editable assumptions shown to the user as estimates.
   */
  function estimateCost(p) {
    var km = Math.max(0, +p.km || 0);
    var mileage = Math.max(1, +p.mileageKmpl || 15);
    var price = Math.max(0, +p.fuelPricePerL || 0);
    var travellers = Math.max(1, Math.round(+p.travellers || 1));
    var fuel = (km / mileage) * price;
    var toll = Math.max(0, +p.tollOneWay || 0);
    var foodPP = Math.max(0, +p.foodPerPerson || 0);
    var food = foodPP * travellers;
    var total = fuel + toll + food;
    return {
      fuel: Math.round(fuel),
      toll: Math.round(toll),
      food: Math.round(food),
      total: Math.round(total),
      perPerson: Math.round(total / travellers),
      litres: Math.round((km / mileage) * 10) / 10
    };
  }

  /* ---------------- Google Maps URL ---------------- */
  function placeQuery(p) {
    if (!p) return "";
    if (p.mapsQuery) return p.mapsQuery;
    return p.name || "";
  }

  function buildMapsUrl(origin, dest, orderedStops) {
    var wps = (orderedStops || []).slice(0, MAX_WAYPOINTS).map(placeQuery).filter(Boolean);
    var params = [
      "api=1",
      "origin=" + encodeURIComponent(placeQuery(origin)),
      "destination=" + encodeURIComponent(placeQuery(dest)),
      "travelmode=driving"
    ];
    if (wps.length) params.splice(3, 0, "waypoints=" + encodeURIComponent(wps.join("|")));
    return {
      url: "https://www.google.com/maps/dir/?" + params.join("&"),
      truncated: (orderedStops || []).length > MAX_WAYPOINTS
    };
  }

  /* ---------------- Google Calendar link ---------------- */
  function toGCalStamp(d) {
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }
  function buildCalendarUrl(title, start, minutes, details, location) {
    var end = new Date(start.getTime() + (minutes || 30) * 60000);
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(title) +
      "&dates=" + toGCalStamp(start) + "/" + toGCalStamp(end) +
      "&details=" + encodeURIComponent(details || "") +
      "&location=" + encodeURIComponent(location || "");
  }

  /* ---------------- Drive webhook + retry queue ---------------- */
  function readQueue() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; }
  }
  function writeQueue(q) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE))); } catch (e) { /* storage full or blocked */ }
  }

  /**
   * Fire-and-forget POST. With mode "no-cors" the response is opaque, so we can
   * only detect network-level failures (offline, DNS, blocked). Those payloads
   * are queued and retried on next load / when the browser comes back online.
   */
  function postToDrive(payload) {
    if (typeof fetch !== "function") return Promise.resolve(false);
    return fetch(DRIVE_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function () { return true; }, function () { return false; });
  }

  function sendToDrive(payload) {
    var item = { id: payload.eventId || String(Date.now()), payload: payload, tries: 0 };
    return postToDrive(payload).then(function (ok) {
      if (!ok) { var q = readQueue(); q.push(item); writeQueue(q); }
      return ok;
    });
  }

  function flushQueue() {
    var q = readQueue();
    if (!q.length || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      return Promise.resolve(0);
    }
    writeQueue([]);
    var remaining = [];
    var sent = 0;
    return q.reduce(function (chain, item) {
      return chain.then(function () {
        item.tries = (item.tries || 0) + 1;
        return postToDrive(item.payload).then(function (ok) {
          if (ok) sent++;
          else if (item.tries < 6) remaining.push(item);
        });
      });
    }, Promise.resolve()).then(function () {
      if (remaining.length) writeQueue(readQueue().concat(remaining));
      return sent;
    });
  }

  function pendingCount() { return readQueue().length; }

  global.TaskBrain = {
    DRIVE_WEBHOOK_URL: DRIVE_WEBHOOK_URL,
    MAX_WAYPOINTS: MAX_WAYPOINTS,
    haversineKm: haversineKm,
    roadKm: roadKm,
    orderStops: orderStops,
    computeETAs: computeETAs,
    bestTimeToLeave: bestTimeToLeave,
    estimateCost: estimateCost,
    sunTimes: sunTimes,
    departureInsights: departureInsights,
    buildMapsUrl: buildMapsUrl,
    buildCalendarUrl: buildCalendarUrl,
    sendToDrive: sendToDrive,
    flushQueue: flushQueue,
    pendingCount: pendingCount
  };
})(window);
