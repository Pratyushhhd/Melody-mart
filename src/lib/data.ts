import type { Product } from "./types";

export const defaultProducts: Product[] = [
  {
    id: "1",
    name: "Fender Stratocaster",
    price: 85000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?w=500",
    description:
      "The legendary Stratocaster with iconic tone and playability.",
    stock: 12,
    specs: {
      "Body Material": "Alder",
      Neck: "Maple, Bolt-On",
      Fingerboard: "Rosewood, 22 frets",
      Pickups: "3 Single-Coil",
      "Scale Length": '25.5" (648 mm)',
      Weight: "3.6 kg",
    },
  },
  {
    id: "2",
    name: "Yamaha Drums",
    price: 120000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=500",
    description: "Professional drum kit for studio and live performance.",
    stock: 5,
    specs: {
      Shells: "Maple / Birch",
      "Bass Drum": '22" x 18"',
      "Tom Toms": '10" x 8", 12" x 9", 14" x 11"',
      "Floor Tom": '16" x 16"',
      "Snare Drum": '14" x 6.5"',
      Hardware: "Included",
    },
  },
  {
    id: "3",
    name: "Roland Keyboard",
    price: 65000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=500",
    description: "Digital piano with weighted keys and rich sound library.",
    stock: 8,
    specs: {
      Keys: "88 Weighted (PHA-4)",
      "Sound Engine": "SuperNATURAL Piano",
      Polyphony: "128 voices",
      Speakers: "2 x 25W",
      Connectivity: "USB, MIDI, Audio In/Out",
      Weight: "26.9 kg",
    },
  },
  {
    id: "4",
    name: "Sony Headphones",
    price: 15000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    description: "Premium noise-cancelling headphones for critical listening.",
    stock: 25,
    specs: {
      Driver: "40mm Dynamic",
      "Frequency Response": "4 Hz - 40,000 Hz",
      "Noise Cancelling": "Adaptive (ANC)",
      Bluetooth: "5.0 (SBC, AAC, LDAC)",
      "Battery Life": "30 hours (NC ON)",
      Weight: "254 g",
    },
  },
  {
    id: "5",
    name: "Fender Telecaster",
    price: 98000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=500",
    description:
      "Bright, twangy single-coil tone and a no-nonsense bolt-on neck.",
    stock: 10,
    specs: {
      "Body Material": "Alder",
      Neck: "Maple, Bolt-On",
      Fingerboard: "Maple, 21 frets",
      Pickups: "2 Single-Coil",
      "Scale Length": '25.5" (648 mm)',
      Weight: "3.5 kg",
    },
  },
  {
    id: "6",
    name: "Martin D-28 Acoustic Guitar",
    price: 175000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=500",
    description:
      "A legendary dreadnought with rich, balanced projection and premium tonewoods.",
    stock: 4,
    specs: {
      "Body Shape": "Dreadnought",
      "Top Wood": "Sitka Spruce",
      "Back & Sides": "East Indian Rosewood",
      Neck: "Select Hardwood",
      Fingerboard: "Ebony, 20 frets",
      "Scale Length": '25.4" (644 mm)',
    },
  },
  {
    id: "7",
    name: "Gibson Les Paul Standard",
    price: 145000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1520302630591-fd1c66edc19d?w=500",
    description:
      "Thick mahogany warmth with soaring humbuckers and classic sustain.",
    stock: 6,
    specs: {
      "Body Material": "Mahogany",
      Top: "Flamed Maple",
      Neck: "Mahogany, Set",
      Fingerboard: "Rosewood, 22 frets",
      Pickups: "2 Humbuckers (BurstBucker)",
      "Scale Length": '24.75" (628 mm)',
    },
  },
  {
    id: "8",
    name: "Ibanez RG Electric Guitar",
    price: 85000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1450297350677-623de575f31c?w=500",
    description:
      "A shred-ready superstrat with fast neck, locking tremolo and hot pickups.",
    stock: 9,
    specs: {
      "Body Material": "Basswood",
      Neck: "Wizard Maple",
      Fingerboard: "Jatoba, 24 frets",
      Pickups: "2 Humbuckers + Single-Coil",
      Bridge: "Double Locking Tremolo",
      "Scale Length": '25.5" (648 mm)',
    },
  },
  {
    id: "9",
    name: "Taylor 214ce Acoustic Guitar",
    price: 155000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1525201548942-d8732f6617a0?w=500",
    description:
      "Grand Concert body with ES2 electronics for stage-ready acoustic tone.",
    stock: 5,
    specs: {
      "Body Shape": "Grand Concert",
      "Top Wood": "Sitka Spruce",
      "Back & Sides": "Layered Rosewood",
      Neck: "Maple",
      Fingerboard: "Ebony, 20 frets",
      Electronics: "Expression System 2",
    },
  },
  {
    id: "10",
    name: "Jackson JS32 Dinky",
    price: 62000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1618904202471-2a0a552b43f1?w=500",
    description:
      "Aggressive metal machine with Floyd Rose tremolo and high-output humbuckers.",
    stock: 7,
    specs: {
      "Body Material": "Poplar",
      Neck: "Maple, Through-Body",
      Fingerboard: "Rosewood, 24 jumbo frets",
      Pickups: "2 High-Output Humbuckers",
      Bridge: "Floyd Rose Licensed",
      "Scale Length": '25.5" (648 mm)',
    },
  },
  {
    id: "11",
    name: "Yamaha FG800 Acoustic Guitar",
    price: 48000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1620323610423-7ac1cf365b6f?w=500",
    description:
      "Beginner-friendly dreadnought with solid spruce top and great tuning stability.",
    stock: 15,
    specs: {
      "Body Shape": "Dreadnought",
      "Top Wood": "Solid Spruce",
      "Back & Sides": "Nato / Mahogany",
      Neck: "Nato",
      Fingerboard: "Rosewood, 20 frets",
      "Scale Length": '25.56" (649 mm)',
    },
  },
  {
    id: "12",
    name: "Pearl Export Drum Kit",
    price: 135000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1755168603755-695154e0842a?w=500",
    description:
      "Workhorse poplar/mahogany shells with full hardware and versatile tone.",
    stock: 3,
    specs: {
      Shells: "Poplar / Mahogany",
      "Bass Drum": '22" x 18"',
      "Tom Toms": '10" x 7", 12" x 8", 14" x 14"',
      "Snare Drum": '14" x 5.5"',
      Hardware: "Double-Braced",
      Cymbals: "Brilliant Finish",
    },
  },
  {
    id: "13",
    name: "Tama Superstar Classic Kit",
    price: 140000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1755168603203-690bf84f4441?w=500",
    description:
      "Maple shells and die-cast hoops deliver warm attack and studio-grade punch.",
    stock: 3,
    specs: {
      Shells: "100% Maple",
      "Bass Drum": '22" x 16"',
      "Tom Toms": '10" x 7", 12" x 8", 16" x 16"',
      "Snare Drum": '14" x 6.5"',
      Hoops: "Die-Cast",
      Hardware: "Included",
    },
  },
  {
    id: "14",
    name: "Ludwig Classic Maple Kit",
    price: 165000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1755168603421-599e0dc9b500?w=500",
    description:
      "The iconic three-ply maple/poplar/maple recipe that shaped rock history.",
    stock: 2,
    specs: {
      Shells: "Maple / Poplar / Maple",
      "Bass Drum": '22" x 14"',
      "Tom Toms": '13" x 9", 16" x 16"',
      "Snare Drum": '14" x 6.5"',
      Hardware: "Retro-Style",
      Mounts: "Compact Rail",
    },
  },
  {
    id: "15",
    name: "DW Design Series Kit",
    price: 190000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1524143986875-3b098d78b363?w=500",
    description:
      "Premier maple shells with True Pitch tuning and premium lugs.",
    stock: 2,
    specs: {
      Shells: "North American Maple",
      "Bass Drum": '22" x 18"',
      "Tom Toms": '10" x 7", 12" x 8", 16" x 14"',
      "Snare Drum": '14" x 6.5"',
      Tension: "True Pitch",
      Hardware: "DW 9000 Series",
    },
  },
  {
    id: "16",
    name: "Gretsch Catalina Club Kit",
    price: 125000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=500",
    description:
      "Vintage-style warm tones from mahogany shells — a jazz and funk favorite.",
    stock: 4,
    specs: {
      Shells: "Mahogany",
      "Bass Drum": '18" x 14"',
      "Tom Toms": '12" x 8", 14" x 14"',
      "Snare Drum": '14" x 5"',
      Hardware: "Lightweight Double-Braced",
      Cymbals: "Not Included",
    },
  },
  {
    id: "17",
    name: "Mapex Armory Studio Kit",
    price: 118000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1516873240891-4bf014598ab4?w=500",
    description:
      "Versatile birch/maple blend tuned for recording and touring musicians.",
    stock: 4,
    specs: {
      Shells: "Birch / Maple",
      "Bass Drum": '20" x 18"',
      "Tom Toms": '10" x 7", 12" x 8", 16" x 16"',
      "Snare Drum": '14" x 5.5"',
      Hardware: "Armory Series",
      Cymbals: "SonicClear",
    },
  },
  {
    id: "18",
    name: "PDP Concept Maple Kit",
    price: 110000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1509281373149-e957c6296406?w=500",
    description:
      "Thick maple shells and versatile sizes for everything from funk to rock.",
    stock: 5,
    specs: {
      Shells: "Maple",
      "Bass Drum": '22" x 18"',
      "Tom Toms": '10" x 7", 12" x 8", 16" x 16"',
      "Snare Drum": '14" x 6.5"',
      Hardware: "Concept Series",
      Mounts: "Suspension System",
    },
  },
  {
    id: "19",
    name: "Casio Privia PX-S1100",
    price: 72000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1552422535-c45813c61732?w=500",
    description:
      "Ultra-slim digital piano with hammer-action keys and grand piano sound.",
    stock: 8,
    specs: {
      Keys: "88 Scaled Hammer Action II",
      Sound: "Multi-Dimensional Morphing",
      Polyphony: "192 voices",
      Speakers: "2 x 8W",
      Connectivity: "USB, Bluetooth MIDI",
      Weight: "11.2 kg",
    },
  },
  {
    id: "20",
    name: "Nord Stage 3",
    price: 285000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=500",
    description:
      "Flagship stage piano with seamless layers of piano, organ and synth engines.",
    stock: 2,
    specs: {
      Keys: "73 Weighted (HP)",
      Engines: "Piano, Organ, Synth",
      Polyphony: "2GB Piano Library",
      Effects: "Premium FX + Delay",
      Connectivity: "MIDI, USB, Audio",
      Weight: "10.8 kg",
    },
  },
  {
    id: "21",
    name: "Yamaha PSR-E373",
    price: 42000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1538402074774-8e624f3f7e5d?w=500",
    description:
      "Versatile arranger keyboard with hundreds of voices and styles.",
    stock: 12,
    specs: {
      Keys: "61 Touch-Sensitive",
      Voices: "622 Voices + 205 Styles",
      Polyphony: "48 voices",
      Speakers: "2 x 2.5W",
      Connectivity: "USB, Aux In",
      Weight: "4.6 kg",
    },
  },
  {
    id: "22",
    name: "Korg PA700 Arranger",
    price: 145000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1598653222000-6b7b7a552625?w=500",
    description:
      "Professional arranger with realistic accompaniment and wide speaker array.",
    stock: 4,
    specs: {
      Keys: "61 Semi-Weighted",
      Sound: "EDS-X Engine",
      Polyphony: "128 voices",
      Speakers: "2 x 25W + Tweeters",
      Connectivity: "USB, MIDI, Mic In",
      Weight: "9.2 kg",
    },
  },
  {
    id: "23",
    name: "Akai MPK Mini MK3",
    price: 32000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1601312378427-822b2b41da35?w=500",
    description:
      "Compact 25-key MIDI controller with pads and knobs for beat-making.",
    stock: 18,
    specs: {
      Keys: "25 Velocity-Sensitive",
      Pads: "8 MPC-Style Pads",
      Knobs: "8 Assignable",
      Connectivity: "USB-C, MIDI Out",
      Compatibility: "DAW + VST Plugins",
      Weight: "0.78 kg",
    },
  },
  {
    id: "24",
    name: "Alesis Virtue 88",
    price: 58000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1570698824041-22cbab696486?w=500",
    description:
      "88 hammer-action keys with premium grand piano and organ voices.",
    stock: 7,
    specs: {
      Keys: "88 Hammer-Action",
      Voices: "20 Sounds + 5 Reverbs",
      Polyphony: "128 voices",
      Speakers: "2 x 15W",
      Connectivity: "USB, Headphone",
      Weight: "13.6 kg",
    },
  },
  {
    id: "25",
    name: "Novation Launchkey 49",
    price: 38000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1627919617040-281311750887?w=500",
    description:
      "49-key MIDI keyboard with deep Ableton Live integration and pads.",
    stock: 10,
    specs: {
      Keys: "49 Velocity-Sensitive",
      Pads: "16 Velocity Pads",
      Controls: "8 Knobs + 9 Faders",
      Connectivity: "USB-C, MIDI Out",
      Compatibility: "Ableton Live Lite",
      Weight: "2.6 kg",
    },
  },
  {
    id: "26",
    name: "Audio-Technica ATH-M50X",
    price: 18000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500",
    description:
      "Studio favorite with clear mids, deep bass and foldable design.",
    stock: 22,
    specs: {
      Driver: "45mm Dynamic",
      "Frequency Response": "15 Hz - 28,000 Hz",
      "Noise Isolation": "Closed-Back",
      Cable: "Detachable (3 options)",
      Connector: "3.5mm + 6.3mm",
      Weight: "285 g",
    },
  },
  {
    id: "27",
    name: "Bose QuietComfort 45",
    price: 32000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500",
    description:
      "World-class noise cancelling with balanced, comfortable sound.",
    stock: 14,
    specs: {
      Driver: "40mm Dynamic",
      "Noise Cancelling": "Acoustic Noise Cancelling",
      Bluetooth: "5.1 (SBC, AAC)",
      "Battery Life": "24 hours (NC ON)",
      Mic: "Dual-Mic Array",
      Weight: "238 g",
    },
  },
  {
    id: "28",
    name: "Sennheiser HD 660 S",
    price: 46000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500",
    description:
      "Open-back reference headphones with breathtaking detail and imaging.",
    stock: 6,
    specs: {
      Driver: "38mm Open-Back",
      "Frequency Response": "10 Hz - 41,000 Hz",
      Impedance: "150 ohms",
      Connector: "6.3mm / 4.4mm",
      Cable: "Detachable",
      Weight: "260 g",
    },
  },
  {
    id: "29",
    name: "JBL Tune 510BT",
    price: 9500,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500",
    description:
      "Lightweight wireless on-ear headphones with punchy JBL bass.",
    stock: 30,
    specs: {
      Driver: "32mm Dynamic",
      "Frequency Response": "20 Hz - 20,000 Hz",
      Bluetooth: "5.0 (AAC, SBC)",
      "Battery Life": "40 hours",
      Charging: "USB-C",
      Weight: "160 g",
    },
  },
  {
    id: "30",
    name: "Beats Studio3 Wireless",
    price: 36000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?w=500",
    description:
      "Pure Adaptive Noise Cancelling with Apple-friendly connectivity.",
    stock: 11,
    specs: {
      Driver: "Custom 40mm",
      "Noise Cancelling": "Pure ANC",
      Bluetooth: "5.0 (Class 1)",
      "Battery Life": "22 hours (ANC ON)",
      Charging: "Micro-USB",
      Weight: "260 g",
    },
  },
  {
    id: "31",
    name: "Beyerdynamic DT 770 Pro",
    price: 28000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=500",
    description:
      "Closed-back studio standard with robust build and accurate monitoring.",
    stock: 16,
    specs: {
      Driver: "45mm Dynamic",
      "Frequency Response": "5 Hz - 35,000 Hz",
      Impedance: "80 ohms",
      "Noise Isolation": "Closed-Back",
      Cable: "Coiled, Detachable",
      Weight: "270 g",
    },
  },
  {
    id: "32",
    name: "Marshall Major IV",
    price: 22000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1545127398-14699f92334b?w=500",
    description:
      "Retro on-ear cans with bold rock tone and 80-hour battery life.",
    stock: 13,
    specs: {
      Driver: "40mm Dynamic",
      "Frequency Response": "20 Hz - 20,000 Hz",
      Bluetooth: "5.0 (SBC, AAC)",
      "Battery Life": "80 hours",
      Charging: "USB-C",
      Weight: "178 g",
    },
  },
  {
    id: "33",
    name: "Electro-Voice EVIVA12P Powered Loudspeaker",
    price: 171350,
    category: "PA Systems",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/08/EVIVA12P.jpg",
    description:
      "12\" 2-way powered loudspeaker with Bluetooth — room-filling sound for live gigs and events.",
    stock: 6,
    specs: {
      Woofer: "12\" (305 mm)",
      Tweeter: "1\" Compression Driver",
      Power: "1000W Peak Class-D",
      Bluetooth: "Built-in (5.0)",
      "Frequency Response": "48 Hz - 20 kHz",
      Inputs: "XLR / 1/4\" Combo + Stereo",
    },
  },
  {
    id: "34",
    name: "Electro-Voice EVIVA18SP Powered Subwoofer",
    price: 386400,
    category: "PA Systems",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/08/EVIVA18sp-NMG.jpg",
    description:
      "18\" powered subwoofer that adds deep, powerful low-end to any PA setup.",
    stock: 3,
    specs: {
      Driver: "18\" Woofer",
      Power: "2000W Peak Class-D",
      "Frequency Response": "30 Hz - 150 Hz",
      DSP: "Presets + Limiter",
      Inputs: "XLR In / Thru",
      Enclosure: "Plywood, Tour-Grade",
    },
  },
  {
    id: "35",
    name: "IK Multimedia TONEX Plug Headphone Amplifier",
    price: 30400,
    category: "Amplifiers",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/07/ik-multimedia-tonex-plug-1-org.webp",
    description:
      "Pocket-sized amp modeler and headphone amp that puts TONEX tones in your hands anywhere.",
    stock: 8,
    specs: {
      Modeling: "AI Machine Modeling",
      "Built-in Models": "25 (unlimited via app)",
      Connectivity: "USB-C, MIDI, Headphones",
      "Headphone Out": "Stereo 3.5mm",
      Latency: "Under 2 ms",
      Compatibility: "Mac, PC, iOS/Android",
    },
  },
  {
    id: "36",
    name: "NUX B-2 PLUS Wireless Guitar System",
    price: 10900,
    category: "Accessories",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/04/NXB2PLUS.jpg",
    description:
      "2.4GHz digital wireless guitar system for cable-free playing on stage and in the studio.",
    stock: 15,
    specs: {
      Band: "2.4 GHz (AFH)",
      Range: "Up to 30 m",
      Latency: "< 5.8 ms",
      "Battery Life": "10 hours",
      Charging: "USB-C",
      Compatibility: "Guitar / Bass",
    },
  },
  {
    id: "37",
    name: "Medeli MZ923 Electronic Drum Kit",
    price: 198000,
    category: "Drums",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/01/medeli-923.jpg",
    description:
      "Full mesh-head electronic kit with realistic response and a huge sound library.",
    stock: 2,
    specs: {
      Pads: "Mesh Snare + 3 Toms",
      Module: "MZ923 (500+ Sounds)",
      Cymbals: "3-Zone Hi-Hat + 3 Cymbals",
      Kits: "40 Preset + 99 User",
      Connectivity: "USB-MIDI, Aux In",
      "Built-in Songs": "50",
    },
  },
  {
    id: "38",
    name: "Medeli MZ729 Electronic Drum Kit",
    price: 157700,
    category: "Drums",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/01/medeli-mz729.jpg",
    description:
      "Compact electronic drum kit with quiet mesh heads and studio-grade sounds.",
    stock: 3,
    specs: {
      Pads: "Mesh Snare + 3 Toms",
      Module: "MZ729 (350+ Sounds)",
      Cymbals: "3 Cymbals + Hi-Hat",
      Kits: "35 Preset + 50 User",
      Connectivity: "USB-MIDI, Aux In",
      "Built-in Songs": "40",
    },
  },
  {
    id: "39",
    name: "Valeton GP-5 Guitar Multi-Effects",
    price: 13500,
    category: "Accessories",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/12/valeton-gp-5.jpg",
    description:
      "Compact multi-effects pedal with amp models, IR cab sims and an expression pedal.",
    stock: 12,
    specs: {
      Effects: "160+ (Drives, Mod, Delay, Reverb)",
      "Amp Models": "40+",
      "Cab Sims": "IR Loading",
      Expression: "Built-in Pedal",
      Connectivity: "USB, Stereo Out",
      Power: "9V DC Adapter",
    },
  },
  {
    id: "40",
    name: "Soundcraft EFX12 12-Channel Mixer",
    price: 90000,
    category: "Mixers",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/09/soundcraft-efx12.jpg",
    description:
      "Professional 12-channel mixer with 24 studio-grade effects for bands and live sound.",
    stock: 4,
    specs: {
      Channels: "12 (8 Mono + 2 Stereo)",
      Preamps: "GB30 Mic Preamps",
      Effects: "24 FX Presets",
      EQ: "3-Band Per Channel",
      Outputs: "Main + Aux + Groups",
      Connectivity: "XLR, 1/4\", RCA",
    },
  },
  {
    id: "41",
    name: "RØDE NT1 Signature Series Condenser Microphone",
    price: 42000,
    category: "Microphones",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/08/IMG_8579.jpeg",
    description:
      "Studio-grade condenser mic kit with shockmount and pop filter for ultra-quiet recordings.",
    stock: 10,
    specs: {
      Type: "Large Diaphragm Condenser",
      Capsule: "Gold-Sputtered 1\"",
      "Polar Pattern": "Cardioid",
      "Frequency Response": "20 Hz - 20 kHz",
      "Self Noise": "4 dBA",
      Included: "SM6 Shockmount + Pop Filter",
    },
  },
  {
    id: "42",
    name: "Authentic Nepali Professional Tabla Set",
    price: 30000,
    category: "Traditional",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/08/bronz-tabla-set-.jpeg",
    description:
      "Handcrafted professional tabla set — golden brass bayan and sheesham dayan with accessories.",
    stock: 5,
    specs: {
      "Bayan (Bass Drum)": "3.5 kg Golden Brass",
      "Dayan (Treble Drum)": "Sheesham Wood",
      Tuning: "Hand-Tuned Ghat",
      Accessories: "Bag + Tuning Hammer",
      Origin: "Handmade in Nepal",
    },
  },
  {
    id: "43",
    name: "Classic Bird Headed Sarangi (27\")",
    price: 30000,
    category: "Traditional",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/07/SARANGI_BIRD_NMG.jpg",
    description:
      "Traditional Nepali handmade sarangi with a classic bird-headed pegbox and carry bag.",
    stock: 4,
    specs: {
      Length: "27\"",
      Body: "Hand-Carved Wood",
      Strings: "3 Gut + Sympathetic",
      Bridge: "Ivory-Style Bone",
      Included: "Carry Bag + Bow",
      Origin: "Handmade in Nepal",
    },
  },
  {
    id: "44",
    name: "Safri Portable Harmonium with Coupler",
    price: 38000,
    category: "Traditional",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/04/harmonica-folding.jpeg",
    description:
      "Portable folding harmonium with coupler — the heart of Nepali devotional and folk music.",
    stock: 6,
    specs: {
      Reeds: "39/42 Reed Set",
      Stops: "Coupler + 4 Stops",
      Body: "Folding Portable Design",
      Finish: "Brown Teak",
      Included: "Carry Case",
      Origin: "India / Nepal Import",
    },
  },
  {
    id: "45",
    name: "EASTROCK 17-Key Kalimba Thumb Piano",
    price: 7200,
    category: "Traditional",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/03/eastrock-kalimba.jpg",
    description:
      "Beautifully resonant 17-key kalimba with solid wood body — perfect for beginners and pros.",
    stock: 18,
    specs: {
      Keys: "17 Steel Tines",
      Body: "Solid Mahogany",
      Tuning: "C Major (Key of C)",
      Included: "Tuning Hammer + Case",
      Extras: "Tabs + Carry Pouch",
    },
  },
  {
    id: "46",
    name: "BACCHUS BLP-BP/R RD-B Electric Guitar",
    price: 42372,
    category: "Guitars",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/04/BACCHUS-BLP-BP-RD-B.jpg",
    description:
      "Japanese-built LP-style electric guitar with coil-splittable humbuckers and stunning red finish.",
    stock: 3,
    specs: {
      "Body Material": "Mahogany",
      Neck: "Maple, Set",
      Fingerboard: "Rosewood, 22 Frets",
      Pickups: "2 Alnico Humbuckers",
      Electronics: "Coil-Split",
      Finish: "Transparent Red (RD-B)",
    },
  },
  {
    id: "47",
    name: "Medeli DD325 Electronic Drum Kit",
    price: 35000,
    category: "Drums",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/04/medeli-dd325-NMG.jpg",
    description:
      "Affordable entry-level electronic drum kit — quiet, space-saving and packed with sounds.",
    stock: 7,
    specs: {
      Pads: "8 Pad Setup (Rubber)",
      Module: "DD325 (200+ Sounds)",
      Kits: "20 Preset + 20 User",
      Connectivity: "MIDI, Aux In",
      "Built-in Songs": "25",
      Headphones: "Quiet Practice",
    },
  },
  {
    id: "48",
    name: "KALI AUDIO LP-6 V2 Studio Monitor",
    price: 77000,
    category: "Mixers",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/03/kali-lp6v2-front.jpg",
    description:
      "6.5\" powered studio monitor pair with boundary EQ — transparent, mix-accurate sound.",
    stock: 5,
    specs: {
      Woofer: "6.5\" (165 mm)",
      Tweeter: "1\" Textile Dome",
      Power: "80W Bi-Amp",
      "Frequency Response": "39 Hz - 25 kHz",
      Inputs: "XLR, 1/4\", RCA",
      "Boundary EQ": "4-Step Switch",
    },
  },
  {
    id: "49",
    name: "Shure SE215 Professional In-Ear Monitors",
    price: 20500,
    category: "Headphones",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/02/SE215-CL-EFS.jpg",
    description:
      "Detachable-cable in-ear monitors with rich bass and superb noise isolation for stage use.",
    stock: 9,
    specs: {
      Driver: "MicroDrivers",
      "Frequency Response": "22 Hz - 17.5 kHz",
      Isolation: "Up to 37 dB",
      Cable: "Detachable (MMCX)",
      Fit: "Over-Ear, Secure",
      Included: "Foam + Silicone Tips",
    },
  },
  {
    id: "50",
    name: "Vic Firth American Classic 5A Drumsticks",
    price: 1450,
    category: "Accessories",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/02/VIC-FIRTH-5A.NMG_.jpg",
    description:
      "The world's most popular drumstick — versatile hickory 5A for every genre.",
    stock: 40,
    specs: {
      Model: "5A",
      Material: "Hickory",
      Length: "16\" (406 mm)",
      Diameter: "0.565\" (14.3 mm)",
      Tip: "Tear Drop (Wood)",
      Pair: "Sold Per Pair",
    },
  },
  {
    id: "51",
    name: "DJI Mic Mini (2 TX + 1 RX)",
    price: 19000,
    category: "Microphones",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2025/09/IMG_9371.jpeg",
    description:
      "Ultra-compact wireless microphone system with two transmitters, receiver and charging case.",
    stock: 8,
    specs: {
      Transmitters: "2 (with Internal Mic)",
      Receiver: "1 (Dual-Channel)",
      Range: "Up to 400 m (Line of Sight)",
      Battery: "Charging Case Included",
      Connectivity: "USB-C, 3.5mm TRS",
      Compatibility: "Phone, Camera, Laptop",
    },
  },
  {
    id: "52",
    name: "Donner DDP-80 Digital Piano",
    price: 85000,
    category: "Keyboards",
    image:
      "https://musicgallery.com.np/wp-content/uploads/2026/07/Donner-ddp-80.jpg",
    description:
      "88-key weighted digital piano with premium grand piano sound, bench and stand included.",
    stock: 5,
    specs: {
      Keys: "88 Hammer-Action Weighted",
      "Sound Engine": "High-Quality Sampling",
      Polyphony: "256 Voices",
      Modes: "Dual + Split + Metronome",
      Speakers: "2 x 20W",
      Included: "Stand + Bench",
    },
  },
];

export function getCategoriesFromProducts(products: Product[]) {
  return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
}
