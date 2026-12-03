MapMinds – 3D Interactive Campus Navigation Map System · SPM Presentation
=========================================================================

A 16-slide high-end HTML deck for the MapMinds SPM final project (Zhengzhou University).

RUN LOCALLY
-----------
1. Extract the ZIP.
2. Serve the folder over HTTP (custom elements need a real server, not file://):
       python3 -m http.server 8000
3. Open http://localhost:8000/mapminds-presentation.html

Three.js loads from the jsDelivr CDN; keep internet on for the 3D background.
The Sakuga controls are local files in vendor/.

FILES
-----
mapminds-presentation.html   16-slide deck (inline CSS + JS, self-contained)
assets/logo.png              MapMinds compass logo (cover, top bar)
assets/icon-192.png          Favicon
assets/thankyou.png          Transparent cartoon holding a Thank You sign (closing slide)
vendor/input.js              <sakuga-input>   — verbatim, not rewritten
vendor/toggle.js             <sakuga-toggle>  — verbatim, not rewritten
vendor/button.js             <sakuga-button>  — verbatim, not rewritten
check.mjs                    Headless CDP verifier (Node 22 + Chromium)

SLIDE OUTLINE
-------------
 1. Title — team members & IDs, instructor, course, live demo link
 2. What is MapMinds? — original 3D vision; delivered as a 2D PWA prototype
 3. The Problem — finding a place, following a route, surroundings, weak internet
 4. Who Uses It & How It Helps — students, teachers, visitors, administrators
 5. Our Project Goals — cover campus, search & navigate, future friendly UI, with the live UI demo below the goals
 6. Project Scope — built vs not built
 7. Old Way vs New Way
 8. What Changed from the Proposal — 3D→2D, Three.js→Leaflet, local→OSRM/Valhalla, ZH + QR
 9. How We Managed the Project — Plan → Build → Test → Review & Deliver, simple weekly cycle
10. Requirements — functional + quality (NFR) needs
11. How It Works (Architecture) — browser → Leaflet/OSM → routing → Supabase → offline cache
12. How People Interact (Use Cases) — actors/actions in plain words + deployment link
13. UML Diagrams — class diagram + "search place and view route" activity diagram
14. Data & Interface — place records, QR mapping, six key screens
15. Testing, Limitations & Next Steps
16. Thank You — floating light card with the cartoon Thank You sign, tagline, team chips

WHAT IS ON THE DECK
-------------------
- Real MapMinds compass logo on cover and top bar; the closing slide features the cartoon Thank You sign on a floating light card.
- Brightened premium dark theme with high-contrast white headings and readable body text.
- Three.js navigation-road 3D background: glowing route tube, GPS pulse dot,
  waypoints, rotating compass ring, ambient particles.
- Slide 5 live Sakuga demo (friendly UI showcase, below the goal cards):
    <sakuga-input>  listens to `input`, reads el.value
    <sakuga-toggle> listens to `change`, reads el.checked (Offline cache,
                    Bilingual EN/中文, Show amenities)
    <sakuga-button> primary "Find on map" listens to click; el.done() only after
                    success; secondary "Clear" resets the form.
- A deployment-link button on slide 12 (use cases) opens the live prototype.
- Themed HTML/CSS recreations of the PDF class diagram, activity flow and
  layered architecture; phone-screen cards for the six key interfaces.
- Fullscreen (button or F key), keyboard / dot / swipe navigation, staggered
  slide reveals, responsive down to phone width.

VERIFIED
--------
Headless Chromium via CDP: elements upgrade, typing lands in el.value,
FormData carries place_q + checked toggles, toggle flips checked, submit shows
"Route ready" and the button check lands, clear resets the query, no horizontal
overflow at 1280px and 390px, zero JS exceptions. All checks passed.

Not checked: Safari / Firefox, screen readers. The Sakuga toggle's painted
frames do not respond to --sk-* colors (by design); other controls are themed
through the --sk-* CSS variables in :root.
