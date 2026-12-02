import type { MenuItemWithOptions } from "@/services/customer-menu";

const KNOWN_DISH_NAMES_MR: Record<string, string> = {
  rotti: "पोळी",
  roti: "पोळी",
  "butter naan": "बटर नान",
  "jeera rice": "जिरा राईस",
  "paneer butter masala": "पनीर बटर मसाला",
  "chicken handi": "चिकन हंडी",
  "veg biryani": "व्हेज बिर्याणी",
  "masala chai": "मसाला चहा",
  coffee: "कॉफी",
  "water bottle": "पाण्याची बाटली",
  "watter bottle": "पाण्याची बाटली",
  "paneer pizza": "पनीर पिझ्झा",
};

export function getMarathiDishDisplayName(
  item: Pick<MenuItemWithOptions, "name" | "name_mr">,
  translateFn?: (text: string) => string,
): string {
  const explicit = item.name_mr?.trim();
  if (explicit) return explicit;
  const known = KNOWN_DISH_NAMES_MR[item.name.trim().toLowerCase()];
  if (known) return known;
  return translateFn ? translateFn(item.name) : item.name;
}

export function getMarathiDishDescription(
  item: Pick<MenuItemWithOptions, "description" | "description_mr">,
  translateFn?: (text: string) => string,
): string {
  const explicit = item.description_mr?.trim();
  if (explicit) return explicit;
  if (!item.description?.trim()) return "";
  return translateFn ? translateFn(item.description) : item.description;
}

/**
 * Generates a natural-sounding Marathi female voice script directly from
 * the dish's actual database fields (no hardcoded dish examples).
 */
export function buildMarathiDishNarration(
  item: MenuItemWithOptions,
  translateFn?: (text: string) => string,
): string {
  const tr = translateFn ?? ((s: string) => s);
  const dishNameMr = getMarathiDishDisplayName(item, tr);
  const descMr = getMarathiDishDescription(item, tr);

  const startingPrice =
    item.variants.length > 0
      ? Math.min(...item.variants.map((v) => v.price))
      : item.base_price;

  const parts: string[] = [];

  // 1. Dish name & Veg/Non-Veg type (if specified)
  if (item.is_veg === true) {
    parts.push(`${dishNameMr}. हा एक शुद्ध शाकाहारी पदार्थ आहे.`);
  } else if (item.is_veg === false) {
    parts.push(`${dishNameMr}. हा एक मांसाहारी पदार्थ आहे.`);
  } else {
    parts.push(`${dishNameMr}.`);
  }

  // 2. What the dish is (description)
  if (descMr) {
    parts.push(descMr.endsWith(".") || descMr.endsWith("।") ? descMr : `${descMr}.`);
  }

  // 3. Main ingredients
  if (item.ingredients_mr?.trim()) {
    parts.push(`यामध्ये मुख्यत्वे ${item.ingredients_mr.trim()} वापरले जाते.`);
  }

  // 4. Taste & flavour
  if (item.flavour_mr?.trim()) {
    parts.push(`याची चव ${item.flavour_mr.trim()} अशी आहे.`);
  }

  // 5. Preparation style
  if (item.preparation_mr?.trim()) {
    parts.push(`हा पदार्थ ${item.preparation_mr.trim()} पद्धतीने तयार केला जातो.`);
  }

  // 6. Price
  const roundedPrice = Math.round(startingPrice);
  if (item.variants.length > 0) {
    const variantNames = item.variants
      .filter((v) => v.is_available)
      .map((v) => tr(v.name))
      .join(", ");
    parts.push(
      `याची किंमत ${roundedPrice} रुपये पासून सुरू होते${variantNames ? ` आणि ${variantNames} या पर्यायांमध्ये उपलब्ध आहे` : ""}.`,
    );
  } else {
    parts.push(`याची किंमत ${roundedPrice} रुपये आहे.`);
  }

  // 7. Serving suggestion
  if (item.is_recommended || item.is_popular) {
    parts.push("हा आमच्या शेफच्या पसंतीचा आणि लोकप्रिय पदार्थ आहे, गरमागरम सर्व्ह केला जातो.");
  }

  return parts.join(" ");
}

/**
 * Selects a Marathi (mr-IN) female voice from SpeechSynthesisVoice list.
 * Never returns an unrelated language voice.
 */
export function selectMarathiFemaleVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const marathiVoices = voices.filter((v) =>
    v.lang.toLowerCase().replace("_", "-").startsWith("mr"),
  );
  if (marathiVoices.length === 0) return null;

  const femaleMatch = marathiVoices.find((v) =>
    /female|woman|lekha|aarti|supriya|swara|sapna|heera|kalpana|google\s*मराठी|google\s*marathi/i.test(
      v.name,
    ),
  );
  return femaleMatch ?? marathiVoices[0];
}
