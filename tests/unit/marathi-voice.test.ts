import { describe, expect, it } from "vitest";
import {
  buildMarathiDishNarration,
  getMarathiDishDisplayName,
  selectMarathiFemaleVoice,
} from "@/lib/i18n/marathi-voice";
import type { MenuItemWithOptions } from "@/services/customer-menu";

function makeItem(overrides: Partial<MenuItemWithOptions>): MenuItemWithOptions {
  return {
    id: "item-1",
    restaurant_id: "rest-1",
    category_id: "cat-1",
    name: "Sample Dish",
    description: null,
    name_mr: null,
    description_mr: null,
    ingredients_mr: null,
    flavour_mr: null,
    preparation_mr: null,
    image_url: null,
    base_price: 100,
    gst_percent: 5,
    is_veg: true,
    is_recommended: false,
    is_popular: false,
    is_available: true,
    is_archived: false,
    stock_qty: null,
    low_stock_threshold: 5,
    prep_time_mins: 15,
    sort_order: 1,
    created_at: "",
    updated_at: "",
    variants: [],
    addons: [],
    ...overrides,
  };
}

describe("Marathi Female Voice Food Assistant", () => {
  it("generates Marathi narration for Rotti (पोळी)", () => {
    const rotti = makeItem({
      name: "Rotti",
      base_price: 20,
      is_veg: true,
    });
    expect(getMarathiDishDisplayName(rotti)).toBe("पोळी");
    const script = buildMarathiDishNarration(rotti);
    expect(script).toContain("पोळी");
    expect(script).toContain("शुद्ध शाकाहारी");
    expect(script).toContain("20 रुपये");
  });

  it("generates Marathi narration for Butter Naan (बटर नान) with ingredients & flavour", () => {
    const naan = makeItem({
      name: "Butter Naan",
      base_price: 55,
      is_veg: true,
      description_mr: "तंदूरमध्ये भाजलेला मऊ आणि बटर लावलेला नान",
      ingredients_mr: "मैदा, दही आणि शुद्ध बटर",
      flavour_mr: "सौम्य आणि मखमली",
      preparation_mr: "गरम तंदूरमध्ये भाजलेले",
    });
    const script = buildMarathiDishNarration(naan);
    expect(script).toContain("बटर नान");
    expect(script).toContain("तंदूरमध्ये भाजलेला मऊ आणि बटर लावलेला नान");
    expect(script).toContain("मैदा, दही आणि शुद्ध बटर");
    expect(script).toContain("सौम्य आणि मखमली");
    expect(script).toContain("गरम तंदूरमध्ये भाजलेले");
    expect(script).toContain("55 रुपये");
  });

  it("identifies Non-Veg dishes accurately in Marathi", () => {
    const handi = makeItem({
      name: "Chicken Handi",
      base_price: 320,
      is_veg: false,
      is_popular: true,
    });
    const script = buildMarathiDishNarration(handi);
    expect(script).toContain("चिकन हंडी");
    expect(script).toContain("मांसाहारी");
    expect(script).toContain("गरमागरम सर्व्ह केला जातो");
  });

  it("handles dish without explicit Marathi description cleanly", () => {
    const dish = makeItem({
      name: "Special Pasta",
      description: "Creamy white sauce pasta",
      base_price: 180,
    });
    const script = buildMarathiDishNarration(dish, (s) => `MR:${s}`);
    expect(script).toContain("MR:Special Pasta");
    expect(script).toContain("MR:Creamy white sauce pasta");
  });

  it("selects Marathi female voice (mr-IN) and never falls back to unrelated languages", () => {
    const voicesWithMr = [
      { name: "Google US English", lang: "en-US" } as SpeechSynthesisVoice,
      { name: "Microsoft Aarav", lang: "mr-IN" } as SpeechSynthesisVoice,
      { name: "Google मराठी Female", lang: "mr-IN" } as SpeechSynthesisVoice,
    ];
    const picked = selectMarathiFemaleVoice(voicesWithMr);
    expect(picked?.name).toBe("Google मराठी Female");

    const voicesWithoutMr = [
      { name: "Google US English", lang: "en-US" } as SpeechSynthesisVoice,
      { name: "Google हिन्दी", lang: "hi-IN" } as SpeechSynthesisVoice,
    ];
    expect(selectMarathiFemaleVoice(voicesWithoutMr)).toBeNull();
  });
});
