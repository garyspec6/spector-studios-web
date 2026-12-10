export type NeedId =
  | "sensory"
  | "mobility"
  | "grip"
  | "communication"
  | "vision"
  | "daily-living"
  | "camera";

export type UseFor = "person" | "set";

export type KitId = "basics" | "support" | "creator" | "full-access";

export interface AccessItem {
  id: string;
  name: string;
  priceLabel: string;
  priceMin: number;
  priceMax: number;
  source: string;
  sourceUrl?: string;
  contact?: string;
  notes: string;
  needs: NeedId[];
  useFor: UseFor;
  kitIds: KitId[];
}

export const NEED_LABELS: Record<NeedId, string> = {
  sensory: "Sensory",
  mobility: "Mobility",
  grip: "Grip / motor",
  communication: "Communication",
  vision: "Vision",
  "daily-living": "Daily living",
  camera: "Camera support",
};

export const ACCESS_ITEMS: AccessItem[] = [
  {
    id: "comm-board",
    name: "Laminated Picture Communication Board",
    priceLabel: "$0 to $2",
    priceMin: 0,
    priceMax: 2,
    source: "Dollarama / local print",
    notes:
      "Quick visual communication (yes/no, pain scale, water, restroom, alphabet) for non-speaking, Deaf, or hard-of-hearing people. No electronics.",
    needs: ["communication"],
    useFor: "person",
    kitIds: ["basics"],
  },
  {
    id: "foam-grips",
    name: "Foam Tubing / Grip Sleeves",
    priceLabel: "$2 to $4",
    priceMin: 2,
    priceMax: 4,
    source: "Dollarama / hardware store",
    notes:
      "Thicker grip reduces hand fatigue and pain for arthritis, tremors, or limited fine motor control.",
    needs: ["grip"],
    useFor: "person",
    kitIds: ["basics"],
  },
  {
    id: "straws-lids",
    name: "Bendable Straws & Silicone Lids",
    priceLabel: "$3",
    priceMin: 3,
    priceMax: 3,
    source: "Dollarama / Walmart Canada",
    notes: "Drink safely without tilting the head back or lifting a heavy cup.",
    needs: ["daily-living", "mobility"],
    useFor: "person",
    kitIds: ["basics"],
  },
  {
    id: "earplugs-masks",
    name: "Earplugs & Disposable Masks",
    priceLabel: "$3",
    priceMin: 3,
    priceMax: 3,
    source: "Dollarama / pharmacy",
    notes:
      "Lightweight backup for auditory sensory regulation and hygiene if over-ear muffs are too tight.",
    needs: ["sensory"],
    useFor: "person",
    kitIds: ["basics"],
  },
  {
    id: "bold-paper",
    name: "Bold-Line Paper & Thick Felt-Tip Markers",
    priceLabel: "$3",
    priceMin: 3,
    priceMax: 3,
    source: "Dollarama / Staples Canada",
    notes: "High contrast and spacing for notes and forms when vision is low.",
    needs: ["vision"],
    useFor: "person",
    kitIds: ["basics"],
  },
  {
    id: "magnifier",
    name: "Large Reading Magnifier (3X)",
    priceLabel: "$3.98 to $6.88",
    priceMin: 3.98,
    priceMax: 6.88,
    source: "Walmart Canada",
    notes: "Enlarges menus, forms, and medication labels.",
    needs: ["vision"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "fidgets",
    name: "Sensory Texture Stickers / Fidgets",
    priceLabel: "$5.99 to $9.25",
    priceMin: 5.99,
    priceMax: 9.25,
    source: "Adaptability Store Canada",
    notes: "Quiet tactile input for anxiety, ADHD, or sensory regulation.",
    needs: ["sensory"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "utensil",
    name: "Adaptive Strap / Weighted Utensil",
    priceLabel: "$7.44 to $15.99",
    priceMin: 7.44,
    priceMax: 15.99,
    source: "Walmart Canada",
    notes: "Wide, textured, or strapped handles for arthritis, tremors, or limited grip.",
    needs: ["grip", "daily-living"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "whiteboard",
    name: "Small Dry-Erase Whiteboard",
    priceLabel: "$10 to $15",
    priceMin: 10,
    priceMax: 15,
    source: "Walmart Canada",
    notes: "Written communication for non-speaking, Deaf, or hard-of-hearing people.",
    needs: ["communication"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "dressing-aid",
    name: "Flexible Sock & Dressing Aid",
    priceLabel: "$12.99",
    priceMin: 12.99,
    priceMax: 12.99,
    source: "Walmart Canada",
    notes: "Pull on socks without bending at the waist.",
    needs: ["daily-living", "mobility"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "grabber",
    name: "32\" Foldable Reacher Grabber",
    priceLabel: "$17.99",
    priceMin: 17.99,
    priceMax: 17.99,
    source: "Walmart Canada",
    notes: "Pick up dropped items or reach high shelves without bending or straining.",
    needs: ["mobility"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "nfc-tag",
    name: "NFC Emergency Contact Tag",
    priceLabel: "$19.99",
    priceMin: 19.99,
    priceMax: 19.99,
    source: "Adaptability Store Canada",
    notes: "Stores medical notes or emergency contacts, scannable by a smartphone.",
    needs: ["daily-living"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "earmuffs",
    name: "Noise-Reducing Earmuffs",
    priceLabel: "$20 to $25",
    priceMin: 20,
    priceMax: 25,
    source: "Walmart Canada",
    notes: "Protects autistic, neurodivergent, or migraine-prone people from overwhelming noise.",
    needs: ["sensory"],
    useFor: "person",
    kitIds: ["support"],
  },
  {
    id: "phone-holder",
    name: "iPhone Holder",
    priceLabel: "$26.99",
    priceMin: 26.99,
    priceMax: 26.99,
    source: "Amazon.ca",
    sourceUrl: "https://www.amazon.ca",
    notes:
      "Takes strain off the hands. A fixed screen helps with Voice Control, Voice Access, or eye-tracking.",
    needs: ["grip", "camera"],
    useFor: "set",
    kitIds: ["support", "creator"],
  },
  {
    id: "zoom-grip",
    name: "Zoom Lens Bluetooth Remote Grip (JJC)",
    priceLabel: "$59.99",
    priceMin: 59.99,
    priceMax: 59.99,
    source: "Amazon.ca",
    sourceUrl: "https://www.amazon.ca/JJC-Wireless-Shooting-HG-100TBR-PowerShot/dp/B08MKX6SW3",
    notes:
      "Control the camera from up to 10 m away; doubles as a tabletop tripod. Helps with weak grip, tremors, or limited wrist rotation.",
    needs: ["grip", "camera"],
    useFor: "set",
    kitIds: ["creator"],
  },
  {
    id: "camera-clip",
    name: "Capture Camera Clip V3",
    priceLabel: "$87.96 CAD",
    priceMin: 87.96,
    priceMax: 87.96,
    source: "Gosselin Photo",
    sourceUrl: "https://gosselinphoto.ca",
    contact: "1-844-882-3999 · info@gosselinphoto.ca",
    notes: "Clip the camera to a belt or bag so it does not have to be held between shots.",
    needs: ["camera", "grip"],
    useFor: "set",
    kitIds: ["creator"],
  },
  {
    id: "lavs",
    name: "Lav Mics (Hollyland Lark M2)",
    priceLabel: "$108.20 CAD",
    priceMin: 108.2,
    priceMax: 108.2,
    source: "Hollyland",
    sourceUrl: "https://store.hollyland.com",
    contact: "support.us@hollyland.com",
    notes: "Wireless lavs so talent and crew are not tied to a handheld mic.",
    needs: ["camera", "communication"],
    useFor: "set",
    kitIds: ["creator"],
  },
  {
    id: "tripod",
    name: "SmallRig x Potato Jet TRIBEX Hydraulic Tripod",
    priceLabel: "$426.98 CAD",
    priceMin: 426.98,
    priceMax: 426.98,
    source: "Film Gear Canada",
    sourceUrl: "https://filmgearcanada.com",
    contact: "604-269-4161 · info@filmgearcanada.com",
    notes: "Stable support so the camera does not have to be shouldered for long takes.",
    needs: ["camera", "mobility"],
    useFor: "set",
    kitIds: ["creator"],
  },
  {
    id: "lighting",
    name: "3 Point Lighting Kit",
    priceLabel: "$570.52",
    priceMin: 570.52,
    priceMax: 570.52,
    source: "Amazon.ca",
    sourceUrl: "https://www.amazon.ca",
    notes:
      "Two thin edge-lit LED panels (700 g each) with wireless remotes to change brightness and colour from a chair.",
    needs: ["camera", "grip"],
    useFor: "set",
    kitIds: ["creator"],
  },
  {
    id: "caption-eyewear",
    name: "QSC/USL CCH-100 Closed Caption Eyewear",
    priceLabel: "$685 USD",
    priceMin: 685,
    priceMax: 685,
    source: "store.film-tech.com",
    sourceUrl: "https://store.film-tech.com",
    notes: "Closed-caption eyewear. Made in the US; does not ship to Canada.",
    needs: ["communication"],
    useFor: "set",
    kitIds: ["full-access"],
  },
  {
    id: "minimax",
    name: "MiniMax Flex (wearable camera support)",
    priceLabel: "$1,689 CAD",
    priceMin: 1689,
    priceMax: 1689,
    source: "Economik",
    sourceUrl: "https://www.economik.com",
    contact: "+1 514-937-2000 · info@economik.com",
    notes: "Wearable camera support so the operator is not holding the full load.",
    needs: ["camera", "mobility"],
    useFor: "set",
    kitIds: ["full-access"],
  },
  {
    id: "easyrig",
    name: "Easyrig Minimax Quick Release MM100Q",
    priceLabel: "$3,345",
    priceMin: 3345,
    priceMax: 3345,
    source: "Downtown Camera",
    notes:
      "Body-worn vest and top arm (2 to 7 kg) takes weight off arms and shoulders while seated or moving.",
    needs: ["camera", "mobility", "grip"],
    useFor: "set",
    kitIds: ["full-access"],
  },
  {
    id: "sony-a7v",
    name: "Sony A7 V Mirrorless Camera",
    priceLabel: "$3,699 to $3,700",
    priceMin: 3699,
    priceMax: 3700,
    source: "Sony / Amazon / Henry's",
    notes:
      "Built-in screen reader, magnifier, tactile buttons, and autoframing for solo shooting.",
    needs: ["camera", "vision"],
    useFor: "set",
    kitIds: ["full-access"],
  },
];

export interface KitDef {
  id: KitId;
  name: string;
  band: string;
  blurb: string;
  who: string;
}

export const KITS: KitDef[] = [
  {
    id: "basics",
    name: "On-set basics",
    band: "Under $25",
    blurb: "Communication, grip, sensory, and vision tools you can pick up at a dollar store.",
    who: "Every set. Low cost, high coverage.",
  },
  {
    id: "support",
    name: "Set support",
    band: "$25 to $150",
    blurb: "Reach, noise, vision, written communication, and a phone mount that stays put.",
    who: "Longer days, more crew, more bodies on the floor.",
  },
  {
    id: "creator",
    name: "Creator rig",
    band: "$150 to $1,300",
    blurb: "Camera clip, lavs, remote grip, lights, and a tripod you can run from a chair.",
    who: "Shoots that need accessible camera and sound, not only craft-table tools.",
  },
  {
    id: "full-access",
    name: "Full access production",
    band: "$1,500+",
    blurb: "Wearable support, an accessible camera body, and caption eyewear.",
    who: "When the camera department itself has to be accessible.",
  },
];

export function itemsForKit(kitId: KitId): AccessItem[] {
  return ACCESS_ITEMS.filter((item) => item.kitIds.includes(kitId));
}

export function kitTotalLabel(kitId: KitId): string {
  const items = itemsForKit(kitId);
  const min = items.reduce((sum, item) => sum + item.priceMin, 0);
  const max = items.reduce((sum, item) => sum + item.priceMax, 0);
  const fmt = (n: number) =>
    n.toLocaleString("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
  if (Math.round(min) === Math.round(max)) return `About ${fmt(min)}`;
  return `About ${fmt(min)} to ${fmt(max)}`;
}
