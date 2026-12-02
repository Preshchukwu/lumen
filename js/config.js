/* Everything you'd want to edit without touching code.
   LUMEN is a fictional brand: all names, specs and prices are placeholders. */
window.SITE = {
  brand: {
    name: "LUMEN",
    market: "Motors",
    logo: "",                          // e.g. "assets/logo.svg"; empty = text mark
    dealerEmail: "sales@example.com",  // placeholder
    endpoint: ""                       // POST target for the form; empty = mailto fallback
  },

  nav: ["Models", "Technology", "Interior", "Dealers", "Support"],

  cars: [
    {
      id: "gt",
      name: "LUMEN GT",
      sub: "Grand Tourer · V8 Coupe",
      accent: "#ff3b30",
      glow: "#26e0ff",
      price: "From $ 000,000",
      assets: {
        poster: "assets/gt/exterior.jpg",   // = first frame of fly.mp4
        fly: "assets/gt/fly.mp4",           // exterior -> x-ray (scrubbed by scroll)
        end: "assets/gt/xray.png"           // = last frame of fly.mp4
      },
      zones: [
        { id: "front", x: 42, y: 62, w: 34, h: 26, label: "Front", tag: "Design",
          title: "The face", text: "A hand-finished grille and signature light units that you recognise at a quarter-mile." },
        { id: "cabin", x: 28, y: 36, w: 36, h: 18, label: "Cabin", tag: "Interior",
          title: "Driver-first cabin", text: "Hand-stitched leather, carbon trim and a cockpit that wraps around you." },
        { id: "wheel", x: 20, y: 66, w: 14, h: 22, label: "Wheels", tag: "Chassis",
          title: "Forged wheels", text: "Lightweight forged alloys with carbon-ceramic brakes behind them." },
        { id: "hood", x: 36, y: 50, w: 28, h: 12, label: "Hood", tag: "Powertrain",
          title: "Engine bay", text: "Naturally-breathing V8, tuned for sound as much as speed." }
      ],
      hotspots: [
        { id: "engine", label: "Engine", x: 70, y: 52,
          clip: "assets/gt/room-engine.mp4", still: "assets/gt/room-engine.jpg",
          title: "Heart of the GT.",
          text: "A front-mid mounted V8 with a rev ceiling that rewards you for using it.",
          bullets: ["4.7 L V8 (placeholder)", "460 hp (placeholder)", "0-100 km/h in 4.8 s (placeholder)"] },
        { id: "chassis", label: "Chassis", x: 46, y: 60,
          clip: "assets/gt/room-chassis.mp4", still: "assets/gt/room-chassis.jpg",
          title: "Balanced to the gram.",
          text: "Near 50/50 weight distribution, adaptive dampers and carbon-ceramic brakes.",
          bullets: ["50:50 weight split", "Adaptive dampers", "Carbon-ceramic brakes"] },
        { id: "cabin", label: "Cabin", x: 56, y: 38,
          clip: "assets/gt/room-cabin.mp4", still: "assets/gt/room-cabin.jpg",
          title: "Built around you.",
          text: "A perforated-leather wheel, analogue dials with a digital core, and ambient light that follows the road.",
          bullets: ["Perforated leather", "Digital + analogue cluster", "Ambient light strip"] }
      ],
      stats: [
        { n: 4.8, d: 1, suffix: "s", label: "0-100 km/h" },
        { n: 460, d: 0, suffix: "hp", label: "Power" },
        { n: 295, d: 0, suffix: "km/h", label: "Top speed" },
        { n: 50, d: 0, suffix: "/50", label: "Weight split" }
      ],
      features: [
        { tag: "Powertrain", title: "A V8 that sounds like it means it.", img: "assets/gt/f-engine.png" },
        { tag: "Chassis", title: "50:50 balance, adaptive dampers, carbon-ceramic brakes.", img: "assets/gt/f-wheel.png" },
        { tag: "Cabin", title: "Hand-stitched leather and a driver-first cockpit.", img: "assets/gt/interior.jpg" },
        { tag: "On the road", title: "Made for long, fast, quiet-in-the-cabin miles.", img: "assets/gt/g1.jpg" }
      ],
      gallery: ["assets/gt/g1.jpg"],
      interiorImg: "assets/gt/interior.jpg"
    },

    {
      id: "suv",
      name: "LUMEN X",
      sub: "Luxury SUV · Five seats",
      accent: "#ff3b30",
      glow: "#26e0ff",
      price: "From $ 000,000",
      assets: {
        poster: "assets/suv/exterior.png",
        fly: "assets/suv/fly.mp4",
        end: "assets/suv/xray.jpg"
      },
      zones: [
        { id: "front", x: 60, y: 52, w: 32, h: 30, label: "Front", tag: "Design",
          title: "Presence", text: "A wide grille, slim matrix lights and a full-length skid plate." },
        { id: "cabin", x: 26, y: 26, w: 40, h: 22, label: "Cabin", tag: "Interior",
          title: "Quiet space", text: "Five seats, a panoramic roof and an acoustic-glass cabin." },
        { id: "wheel", x: 38, y: 62, w: 18, h: 28, label: "Wheels", tag: "Chassis",
          title: "Air-suspension", text: "Raise it for rough roads, lower it for the highway." }
      ],
      hotspots: [
        { id: "drive", label: "Drivetrain", x: 66, y: 56,
          clip: "assets/suv/room-drive.mp4", still: "assets/suv/room-drive.jpg",
          title: "Effortless torque.",
          text: "Placeholder: describe the engine / motor and drive layout here.",
          bullets: ["Spec one", "Spec two", "Spec three"] },
        { id: "chassis", label: "Suspension", x: 44, y: 62,
          clip: "assets/suv/room-chassis.mp4", still: "assets/suv/room-chassis.jpg",
          title: "Rides like a lounge.",
          text: "Placeholder: air suspension and terrain modes.",
          bullets: ["Air suspension", "Terrain modes", "Adaptive dampers"] },
        { id: "cabin", label: "Cabin", x: 52, y: 36,
          clip: "assets/suv/room-cabin.mp4", still: "assets/suv/room-cabin.jpg",
          title: "Room for everything.",
          text: "Placeholder: seats, screens, luggage space.",
          bullets: ["5 seats", "Panoramic roof", "Wide central screen"] }
      ],
      stats: [
        { n: 6.2, d: 1, suffix: "s", label: "0-100 km/h" },
        { n: 380, d: 0, suffix: "hp", label: "Power" },
        { n: 600, d: 0, suffix: "km", label: "Range" },
        { n: 5, d: 0, suffix: "", label: "Seats" }
      ],
      features: [
        { tag: "Comfort", title: "Air suspension that adapts to every road.", img: "" },
        { tag: "Space", title: "Five seats, 600 L of luggage.", img: "" },
        { tag: "Tech", title: "One wide screen, everything within reach.", img: "assets/gt/interior.jpg" }
      ],
      gallery: [],
      interiorImg: "assets/gt/interior.jpg"
    }
  ]
};
