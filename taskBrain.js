/* ==========================================================================
   Travel Buddy — taskBrain.js
   Route intelligence: stop ordering, ETAs, cost maths, Google Maps URL,
   departure advice, and the Google Drive (Apps Script) webhook with a
   localStorage retry queue. No DOM access in this file.
   ========================================================================== */
(function (global) {
  "use strict";

  var DRIVE_WEBHOOK_URL =
    "https://script.google.com/macros/s/AKfycbzzaC2K_4RhaamxZVjuvQdTv7ewO1XyFONEGX0f9eTiNiZ4iM0eknQ1jjqrEpmzhRgI/exec";

  var QUEUE_KEY = "tb_webhook_queue_v1";
  var MAX_QUEUE = 25;
  var ROAD_FACTOR = 1.25; // straight-line km -> typical Indian highway km
  var MAX_WAYPOINTS = 9; // Google Maps URL (api=1) supports up to 9 waypoints

  var DWELL_MIN = { breakfast: 35, lunch: 50, coffee: 20, scenic: 30, custom: 20 };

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
    // Custom stops without coordinates keep the order the traveller added them,
    // placed just before the destination.
    return withGeo.concat(noGeo);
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
    buildMapsUrl: buildMapsUrl,
    buildCalendarUrl: buildCalendarUrl,
    sendToDrive: sendToDrive,
    flushQueue: flushQueue,
    pendingCount: pendingCount
  };
})(window);
