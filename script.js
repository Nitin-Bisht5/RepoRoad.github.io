/* =====================================================
   RepoRoad - script.js  (the ONE script for the whole website)
   Every page loads this file. Each page only runs ITS OWN part:
   a part starts only if an element that exists on that page is found.
   Sections: 1 Shared data, 2 Shared helpers, 3 Home page,
             4 Map page, 5 Report page, 6 Start (decides what runs)
   ===================================================== */


/* ---------- 1. SHARED DATA ----------
   The list of reports. ALL of these are made-up SAMPLES. Later this list will come from the database.
   cat     = category: pothole, water, damage, light, manhole
   place   = the street or area (later: the text typed in the Report form's location box)
   created = when it was reported. daysAgo(n) means "n days before today", so the samples always look fresh. */

// 86400000 ms = 1 day. The extra 6 hours (21600000 ms) make even "0 days ago" samples a little older than
// "right now", so a report someone submits today always counts as the newest.
const daysAgo = n => new Date(Date.now() - n * 86400000 - 21600000).toISOString();

const reports = [
  { id: 2456, cat: 'pothole', title: 'Large pothole near market',     place: 'Market Road',      status: 'Work in progress', upvotes: 12, lat: 28.5742, lng: 77.3265, desc: 'Can be dangerous for two-wheelers.',                        created: daysAgo(2) },
  { id: 2460, cat: 'pothole', title: 'Deep pothole on service road',  place: 'Service Road',     status: 'Reported',         upvotes: 7,  lat: 28.5651, lng: 77.3158, desc: 'Deep hole near the turning. Vehicles slow down suddenly.', created: daysAgo(1) },
  { id: 2441, cat: 'pothole', title: 'Pothole at the crossing',       place: 'Main Crossing',    status: 'Review',           upvotes: 5,  lat: 28.5788, lng: 77.3149, desc: 'Right in the middle of the crossing.',                      created: daysAgo(6) },
  { id: 2430, cat: 'pothole', title: 'Potholes after the flyover',    place: 'Flyover Road',     status: 'Resolved',         upvotes: 15, lat: 28.5599, lng: 77.3302, desc: 'Repaired. Before and after photos added.',                  created: daysAgo(12) },
  { id: 2422, cat: 'pothole', title: 'Pothole near bus stop',         place: 'Bus Stop Road',    status: 'Reported',         upvotes: 3,  lat: 28.5826, lng: 77.3331, desc: 'Passengers have to step around it.',                        created: daysAgo(9) },
  { id: 2451, cat: 'water',   title: 'Water collects after rain',     place: 'Main Road',        status: 'Reported',         upvotes: 4,  lat: 28.5702, lng: 77.3190, desc: 'Half the road is blocked after every rain.',                created: daysAgo(0) },
  { id: 2438, cat: 'water',   title: 'Waterlogging under the bridge', place: 'Under the Bridge', status: 'Review',           upvotes: 9,  lat: 28.5614, lng: 77.3234, desc: 'Knee-deep water in the monsoon.',                           created: daysAgo(4) },
  { id: 2425, cat: 'water',   title: 'Blocked drain on main road',    place: 'Main Road',        status: 'Work in progress', upvotes: 6,  lat: 28.5769, lng: 77.3095, desc: 'The drain is full of waste and does not clear.',            created: daysAgo(8) },
  { id: 2440, cat: 'damage',  title: 'Road edge has crumbled',        place: 'Bus Stop Road',    status: 'Review',           upvotes: 9,  lat: 28.5684, lng: 77.3302, desc: 'The edge near the bus stop is breaking away.',              created: daysAgo(5) },
  { id: 2433, cat: 'damage',  title: 'Broken divider on the bypass',  place: 'Bypass Road',      status: 'Reported',         upvotes: 2,  lat: 28.5548, lng: 77.3170, desc: 'Pieces of the divider lie on the road.',                    created: daysAgo(10) },
  { id: 2447, cat: 'light',   title: 'Streetlight not working',       place: 'Park Road',        status: 'Review',           upvotes: 7,  lat: 28.5724, lng: 77.3118, desc: 'This stretch is very dark at night.',                       created: daysAgo(3) },
  { id: 2419, cat: 'light',   title: 'Dark stretch near the park',    place: 'Park Road',        status: 'Reported',         upvotes: 4,  lat: 28.5855, lng: 77.3220, desc: 'Three lights in a row are off.',                            created: daysAgo(14) },
  { id: 2444, cat: 'manhole', title: 'Open manhole, no cover',        place: 'Side Lane',        status: 'Reported',         upvotes: 3,  lat: 28.5663, lng: 77.3274, desc: 'An open manhole on the side lane.',                         created: daysAgo(7) },
  { id: 2417, cat: 'manhole', title: 'Loose manhole cover',           place: 'Service Road',     status: 'Work in progress', upvotes: 5,  lat: 28.5791, lng: 77.3203, desc: 'The cover rocks when a vehicle passes.',                    created: daysAgo(11) }
];


/* ---------- 1b. REPORTS SAVED IN THIS BROWSER (demo only) ----------
   Until we have a real database, new reports and upvotes are kept in the browser's
   localStorage (a small notebook that each browser keeps for this website).
   They survive a refresh and show on every page, but ONLY in this browser. */
const SAVED_KEY = 'reporoad_new_reports';     // where new reports are kept
const UPVOTED_KEY = 'reporoad_upvoted';       // which reports this browser has upvoted
const JUST_KEY = 'reporoad_just_reported';    // the id of the report that was just submitted (so the map can open it)

// DEMO RESET: open any page with ?reset at the end of the address (e.g. map.html?reset)
// to wipe the reports and upvotes saved in this browser and start the demo from scratch.
if (/[?&]reset\b/.test(window.location.search)) {
  try { [SAVED_KEY, UPVOTED_KEY, JUST_KEY].forEach(k => localStorage.removeItem(k)); } catch (e) {}
}

// Read something from localStorage. If it is empty or broken, give back "fallback".
function loadStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch (e) { return fallback; }
}

// Write something to localStorage. Gives back false if the browser refused.
function saveStored(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}

// Add the reports people submitted in this browser to the sample list
reports.push(...loadStored(SAVED_KEY, []));

// Every report this browser upvoted gets +1
const upvotedIds = loadStored(UPVOTED_KEY, {});
reports.forEach(r => { if (upvotedIds[r.id]) r.upvotes += 1; });


/* ---------- 2. SHARED HELPERS ---------- */

// Makes one HTML element: el('p', 'meta', 'hello') gives <p class="meta">hello</p>.
// textContent treats text as plain text, so text typed by users can never run as code.
function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}


// The names you already use for the colour classes in map.css
const CLASS = { pothole: 'Pothole', water: 'water', damage: 'Road', light: 'Street', manhole: 'Hole' };
// The names shown to people
const NAME  = { pothole: 'Pothole', water: 'Waterlogging', damage: 'Road damage', light: 'Streetlight', manhole: 'Manhole' };

// The point the distances are measured from (also where the map starts).
// Later we can replace this with the user's real GPS position.
const START = [28.5700, 77.3210];

// The pin picture. It is a <span class="pin Pothole"> styled by map.css.
// iconAnchor says which point of the icon sits on the map position: the tip of the pin.
function makeIcon(r) {
  return L.divIcon({
    className: 'pin-icon',
    html: '<span class="pin ' + CLASS[r.cat] + '"></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 34],
    popupAnchor: [0, -32]
  });
}


/* ---------- 3. HOME PAGE: the "Recent Reports" card ---------- */
function initHome() {

  // Which CSS class colours each status pill. The class names are in home.css.
  const STATUS_CLASS = {
    'Reported': 'reported',
    'Review': 'review',
    'Work in progress': 'progress',
    'Resolved': 'resolved'
  };

  // Turns a date into words: "Today", "Yesterday", "5 days ago"
  function timeAgo(iso) {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return days + ' days ago';
  }

  // Builds one card with the same structure as the one you wrote in index.html
  function makeRecentItem(r) {
    const item = el('div', 'report-item');

    const info = el('div', 'report-info');
    info.append(
      el('h3', '', r.title),
      el('p', '', '\u{1F4CD} ' + r.place),                                    // the pin emoji
      el('p', '', '\u{1F465} ' + r.upvotes + ' upvotes \u00B7 ' + timeAgo(r.created))   // the people emoji, a dot, and the time
    );

    const status = el('span', 'status ' + (STATUS_CLASS[r.status] || ''), r.status);

    item.append(info, status);
    return item;
  }

  // Newest first. [...reports] makes a COPY, so sorting does not change the original list.
  const recent = [...reports]
    .sort((a, b) => new Date(b.created) - new Date(a.created))
    .slice(0, 3);                                      // keep only the first 3

  // Replace the fallback cards in the page with the real ones
  document.getElementById('recent-list').replaceChildren(...recent.map(makeRecentItem));
}


/* ---------- 4. MAP PAGE: Leaflet map, pins, cards and filters ---------- */
function initMap() {

  /* ---------- 4a. MAP AND PINS ---------- */

  // Create the map inside <div id="map"> and look at the start point (zoom 14 = city level)
  const map = L.map('map').setView(START, 14);

  // The map pictures come from OpenStreetMap as small square tiles.
  // The credit text in "attribution" is required by their licence, so keep it.
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  // Work out how far each report is from START, in km, then sort nearest first
  reports.forEach(r => { r.km = map.distance(START, [r.lat, r.lng]) / 1000; });
  reports.sort((a, b) => a.km - b.km);

  const markers = {};        // markers[id] gives the pin for that report (like a Python dict)
  let selectedId = null;     // the report whose popup is open, or null

  // The report that was just submitted on the Report page (or null). We open its popup after the first draw.
  const justId = loadStored(JUST_KEY, null);

  // The content of the popup that opens above a pin
  function makePopup(r) {
    const box = el('div');
    if (r.photo) {                                   // a photo added in the Report form
      const img = el('img');
      img.src = r.photo;
      img.alt = 'Photo of the reported hazard';
      img.style.cssText = 'width:100%;max-height:140px;object-fit:cover;border-radius:8px;margin-bottom:6px;';
      box.append(img);
    }
    const cat = el('span');
    cat.append(el('i', CLASS[r.cat] + ' dot'), ' ' + NAME[r.cat]);
    const meta = el('p', 'meta');
    meta.append(el('span', 'badge', r.id === justId ? 'Just reported' : r.status), cat);
    box.append(el('p', 'popup-title', r.title), meta, el('p', 'popup-text', r.desc + ' ' + r.upvotes + ' upvotes.'));
    return box;
  }

  // One pin per report
  reports.forEach(r => {
    const marker = L.marker([r.lat, r.lng], { icon: makeIcon(r), title: r.title });
    marker.bindPopup(makePopup(r), { maxWidth: 260 });

    // "popupopen" fires whenever this pin's popup opens, whether you clicked the pin
    // or a card. So this one place keeps the selection in sync.
    marker.on('popupopen', () => { selectedId = r.id; highlight(true); });
    marker.on('popupclose', () => { if (selectedId === r.id) { selectedId = null; highlight(false); } });

    markers[r.id] = marker;
  });

  // Mark the selected card (green outline) and the selected pin (white ring)
  function highlight(scrollToCard) {
    document.querySelectorAll('.report').forEach(li => {
      if (Number(li.dataset.id) === selectedId) {
        li.setAttribute('aria-current', 'true');
        // On phones the list is below the map, so don't scroll the page there
        if (scrollToCard && window.matchMedia('(min-width: 721px)').matches) {
          li.scrollIntoView({ block: 'nearest' });
        }
      } else {
        li.removeAttribute('aria-current');
      }
    });
    reports.forEach(r => {
      const pin = markers[r.id].getElement();       // null while the pin is hidden by a filter
      if (pin) pin.classList.toggle('is-selected', r.id === selectedId);
    });
  }

  // Move the map to a report and open its popup (used when a card is clicked)
  function select(id) {
    const r = reports.find(x => x.id === id);
    map.setView([r.lat, r.lng], Math.max(map.getZoom(), 15), { animate: false });
    markers[id].openPopup();
  }


  /* ---------- 4b. CARDS (the "Nearby reports" list) ---------- */
  const list = document.querySelector('.reportlist');

  function makeCard(r) {
    const li = el('li', 'report');
    li.dataset.id = r.id;       // becomes data-id="2456" in the HTML, so we can find this card later
    li.tabIndex = 0;            // lets keyboard users Tab to the card

    const h3 = el('h3');
    h3.append(el('i', CLASS[r.cat] + ' dot'), r.title);

    const meta = el('p', 'meta');
    meta.append(el('span', 'badge', r.status), el('span', '', r.upvotes + ' upvotes'), el('span', '', r.km.toFixed(1) + ' km'));

    li.append(h3, meta);
    li.addEventListener('click', () => select(r.id));
    li.addEventListener('keydown', e => { if (e.key === 'Enter') select(r.id); });
    return li;
  }


  /* ---------- 4c. FILTERING ---------- */
  let filter = 'all';     // which capsule is chosen
  let query = '';         // what is typed in the search box

  // true if a report passes both the capsule filter and the search text
  function matches(r) {
    const okCategory = filter === 'all' || r.cat === filter;
    const text = (r.title + ' ' + r.desc + ' ' + NAME[r.cat]).toLowerCase();
    return okCategory && text.includes(query);
  }

  // Redraw everything from the data: pins, cards, and the map view
  function render() {
    const visible = reports.filter(matches);

    // Show the pins that match, hide the others
    reports.forEach(r => {
      if (visible.includes(r)) markers[r.id].addTo(map);
      else markers[r.id].remove();
    });

    // Rebuild the cards. The "..." spreads the array into separate arguments.
    const cards = visible.map(makeCard);
    if (cards.length === 0) cards.push(el('li', 'report-empty', 'No reports match.'));
    list.replaceChildren(...cards);

    // Zoom the map so all visible pins fit on the screen
    if (visible.length > 0) {
      map.fitBounds(L.latLngBounds(visible.map(r => [r.lat, r.lng])), { padding: [40, 40], maxZoom: 16 });
    }
    highlight(false);
  }

  // The capsules: set the real count on each one, and listen for changes
  document.querySelectorAll('input[name="filter"]').forEach(radio => {
    const count = radio.value === 'all' ? reports.length : reports.filter(r => r.cat === radio.value).length;
    document.querySelector('label[for="' + radio.id + '"] b').textContent = count;

    // "change" fires when the user picks a different capsule
    radio.addEventListener('change', () => { filter = radio.value; render(); });
  });

  // The search box: "input" fires on every keystroke
  document.getElementById('search').addEventListener('input', e => {
    query = e.target.value.trim().toLowerCase();
    render();
  });


  /* ---------- 4d. DRAW THE MAP PAGE FOR THE FIRST TIME ---------- */
  render();

  // Just came from the Report page? Zoom to the new report and open its popup (once only).
  if (justId && markers[justId]) {
    try { localStorage.removeItem(JUST_KEY); } catch (e) {}
    select(justId);
  }
}


/* ---------- 5. REPORT PAGE: small map, GPS, photo preview, duplicate check, saving ---------- */
function initReport() {

  const RADIUS = 150;     // metres. A report of the SAME category within this distance counts as "similar"

  // ----- The page elements we need (found by their id in report.html) -----
  const form      = document.getElementById('report-form');
  const msg       = document.getElementById('form-msg');
  const titleBox  = document.getElementById('title');
  const locBox    = document.getElementById('location');
  const descBox   = document.getElementById('desc');
  const latBox    = document.getElementById('lat');
  const lngBox    = document.getElementById('lng');
  const gpsBtn    = document.getElementById('use-location');
  const photoBoxes = form.querySelectorAll('input[type="file"][name="photo"]');
const preview = document.getElementById('photo-preview');
const removePhoto = document.getElementById('remove-photo');
  const similar   = document.getElementById('similar');
  const upvoteBtn = document.getElementById('similar-upvote');
  const diffBtn   = document.getElementById('similar-different');

  const say = text => { msg.textContent = text; };                 // writes into the message line under the form
  const chosenCat = () => form.elements['cat'].value;              // the value of the selected category radio


  /* ----- 5a. The small map ----- */
  const pickMap = L.map('pick-map').setView(START, 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(pickMap);
  const mapCard = document.getElementById('location-map-card');
const desktopSlot = mapCard.parentElement;
const mobileSlot = document.getElementById('mobile-map-slot');

const mobileView = window.matchMedia('(max-width: 931px)');

function moveMap() {
    if (mobileView.matches) {
        mobileSlot.appendChild(mapCard);
    } else {
        desktopSlot.prepend(mapCard);
    }

    requestAnimationFrame(() => {
        pickMap.invalidateSize();
    });
}

moveMap();

mobileView.addEventListener('change', moveMap);
  // Show the existing reports as small coloured dots, so people can see what is already reported.
  // The colours are read from the CSS variables, e.g. "--c-pothole" (the same ones the pins use).
  const css = getComputedStyle(document.documentElement);
  reports.forEach(r => {
    L.circleMarker([r.lat, r.lng], {
      radius: 6, weight: 2, color: '#0B2B26', fillOpacity: 1,
      fillColor: css.getPropertyValue('--c-' + r.cat).trim()
    }).bindTooltip(r.title).addTo(pickMap);
  });

  let pin = null;               // the draggable pin. It does not exist until the first click.
  let ring = null;              // dashed circle showing the area searched for similar reports
  let autoFilled = false;       // true while the location box holds text WE wrote (not the user)

  // Put the pin at a position (creating it the first time) and save the numbers in the hidden boxes
  function setPin(latlng) {
    if (!pin) {
      pin = L.marker(latlng, { draggable: true, icon: makeIcon({ cat: chosenCat() }), title: 'Drag me to the exact spot' }).addTo(pickMap);
      pin.on('dragend', () => setPin(pin.getLatLng()));            // when the user lets go of the pin
    } else {
      pin.setLatLng(latlng);
    }
    if (!ring) {
      ring = L.circle(latlng, { radius: RADIUS, color: '#0B2B26', weight: 1.5, dashArray: '5 5', fillOpacity: 0.08, interactive: false }).addTo(pickMap);
    } else {
      ring.setLatLng(latlng);
    }
    latBox.value = latlng.lat.toFixed(6);
    lngBox.value = latlng.lng.toFixed(6);

    // Fill the location box only if it is empty or still has our own text. Never erase what the user typed.
    if (locBox.value === '' || autoFilled) {
      locBox.value = 'Pinned location (' + latlng.lat.toFixed(4) + ', ' + latlng.lng.toFixed(4) + ')';
      autoFilled = true;
    }
    checkDuplicate();
  }

  pickMap.on('click', e => setPin(e.latlng));                      // click anywhere on the map = move the pin there
  locBox.addEventListener('input', () => { autoFilled = false; }); // the user is typing, so keep their text

  // Changing the category recolours the pin and checks for duplicates again
  form.querySelectorAll('input[name="cat"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (pin) pin.setIcon(makeIcon({ cat: chosenCat() }));
      checkDuplicate();
    });
  });


  /* ----- 5a-2. Type an address and press Enter to find it (needs internet) ----- */
  locBox.placeholder = 'Type an address and press Enter, or click the map';
  locBox.addEventListener('keydown', async e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();                                              // Enter must not submit the form
    const q = locBox.value.trim();
    if (!q) return;
    say('Searching...');
    try {
      // viewbox nudges results towards the area our sample data is in
      const box = [START[1] - 0.3, START[0] + 0.3, START[1] + 0.3, START[0] - 0.3].join(',');
      const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&viewbox=' + box + '&q=' + encodeURIComponent(q));
      const data = await res.json();
      if (!data.length) { say('Could not find that place. Click the map to place the pin instead.'); return; }
      const here = L.latLng(Number(data[0].lat), Number(data[0].lon));
      pickMap.setView(here, 17);
      setPin(here);                                                  // keeps the text the user typed
      say('Found it. Drag the pin if it is a little off.');
    } catch (err) {
      say('Search needs internet. Click the map to place the pin instead.');
    }
  });


  /* ----- 5b. "Use my location" (GPS) ----- */
  gpsBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      say('This browser cannot find your location. Click the map to place the pin instead.');
      return;
    }
    gpsBtn.disabled = true;
    gpsBtn.textContent = 'Finding you...';
    say('');

    function finished() { gpsBtn.disabled = false; gpsBtn.textContent = 'Use my location'; }

    // getCurrentPosition asks the browser (and the user) for the position, then calls ONE of the two functions
    navigator.geolocation.getCurrentPosition(
      pos => {                                                      // success
        finished();
        const here = L.latLng(pos.coords.latitude, pos.coords.longitude);
        pickMap.setView(here, 17);
        setPin(here);
        say('Location found. Drag the pin if it is a little off.');
      },
      err => {                                                      // failure
        finished();
        say(err.code === 1
          ? 'Location permission was denied. Click the map to place the pin instead.'
          : 'Could not get your location. Click the map to place the pin instead.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });


 /* ----- 5c. Photo preview ----- */

let previewUrl = null;
let selectedPhoto = null;

function clearPhoto() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    selectedPhoto = null;

    photoBoxes.forEach(input => {
        input.value = '';
    });

    preview.removeAttribute('src');
    preview.hidden = true;
    removePhoto.hidden = true;
}

photoBoxes.forEach(input => {
    input.addEventListener('change', () => {
        const file = input.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            input.value = '';
            say('Please choose an image file (JPG or PNG).');
            return;
        }

        clearPhoto();

        selectedPhoto = file;
        previewUrl = URL.createObjectURL(file);

        preview.src = previewUrl;
        preview.hidden = false;
        removePhoto.hidden = false;

        say('');
    });
});

removePhoto.addEventListener('click', () => {
    clearPhoto();
    say('');
});


  /* ----- 5d. Duplicate detection ----- */
  let similarId = null;         // the report shown in the "Similar report nearby" card
  let dismissedId = null;       // a report the user said "Mine is different" about

  function checkDuplicate() {
    if (!pin) return;
    const here = pin.getLatLng();
    let best = null;
    let bestDist = Infinity;

    reports.forEach(r => {
      // skip other categories, reports that are already fixed, and ones the user dismissed
      if (r.cat !== chosenCat() || r.status === 'Resolved' || r.id === dismissedId) return;
      const d = pickMap.distance(here, [r.lat, r.lng]);             // distance in metres
      if (d <= RADIUS && d < bestDist) { best = r; bestDist = d; }  // keep the nearest one
    });

    if (!best) {
      similar.hidden = true;
      similarId = null;
      return;
    }
    const isNew = similar.hidden || similarId !== best.id;
    similarId = best.id;
    document.getElementById('similar-title').textContent = best.title;
    const away = bestDist < 1000 ? Math.round(bestDist) + ' m away' : (bestDist / 1000).toFixed(1) + ' km away';
    document.getElementById('similar-meta').textContent = NAME[best.cat] + ' | ' + away + ' | ' + best.upvotes + ' upvotes';
    similar.hidden = false;
    if (isNew) similar.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  upvoteBtn.addEventListener('click', e => {
    e.preventDefault();                                              // the link is "#", so stop the page jumping
    const r = reports.find(x => x.id === similarId);
    if (!r) return;
    const done = loadStored(UPVOTED_KEY, {});
    if (done[r.id]) { say('You already upvoted that report.'); return; }
    done[r.id] = true;
    saveStored(UPVOTED_KEY, done);
    r.upvotes += 1;
    checkDuplicate();                                                // redraw the card with the new count
    say('Thanks! Your upvote was added, so you do not need a second report.');
  });

  diffBtn.addEventListener('click', e => {
    e.preventDefault();
    dismissedId = similarId;
    similar.hidden = true;
  });


  /* ----- 5e-0. Shrink the chosen photo so it fits in localStorage (demo only) ----- */
  function shrinkPhoto(file) {
    return new Promise(resolve => {
      if (!file) { resolve(null); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 640 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }


  /* ----- 5e. Submit: save the report ----- */
  form.addEventListener('submit', async e => {
    e.preventDefault();                                              // stop the page reloading
    if (!latBox.value) {
      say('Please place the pin on the map, or press "Use my location".');
      return;
    }
    const report = {
      id: Date.now(),                                                // the current time in ms: a unique number for now
      cat: chosenCat(),
      title: titleBox.value.trim(),
      place: locBox.value.trim(),
      status: 'Reported',                                            // every new report starts here
      upvotes: 0,
      lat: Number(latBox.value),
      lng: Number(lngBox.value),
      desc: descBox.value.trim() || 'No description added.',
      created: new Date().toISOString()
    };
    form.querySelector('.submit').disabled = true;                   // stop double submits while the photo is processed
    const photo = await shrinkPhoto(selectedPhoto);
    if (photo) report.photo = photo;

    const saved = loadStored(SAVED_KEY, []);
    saved.push(report);
    if (!saveStored(SAVED_KEY, saved)) {
      // probably too big because of the photo: try again without it
      delete report.photo;
      saved[saved.length - 1] = report;
      if (!saveStored(SAVED_KEY, saved)) {
        form.querySelector('.submit').disabled = false;
        say('Sorry, this browser would not let us save the report.');
        return;
      }
    }
    saveStored(JUST_KEY, report.id);                                 // so the map page opens this report
    say('Report saved! Taking you to the map...');
    setTimeout(() => { window.location.href = 'map.html'; }, 1200);
  });
}


/* ---------- 6. START ----------
   getElementById gives back null when the element is not on the page.
   So each part runs only on the page that has its element. */
if (document.getElementById('recent-list')) initHome();   // only index.html has this
if (document.getElementById('map')) initMap();            // only map.html has this
if (document.getElementById('report-form')) initReport(); // only report.html has this