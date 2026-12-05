import {
  Apple, Baby, Bike, Car, Carrot, Croissant, Dumbbell, Flower2, Footprints,
  GlassWater, Headphones, House, Laptop, LayoutGrid, Leaf, Milk, Monitor,
  Refrigerator, Shirt, ShoppingBasket, Smartphone, Snowflake, Sofa, Sparkles,
  Speaker, Stethoscope, Tablet, Tag, Tent, Tv, Utensils, WashingMachine,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "🥬": ShoppingBasket, "🥤": GlassWater, "📱": Smartphone, "👕": Shirt,
  "👟": Footprints, "✨": Sparkles, "🏡": House, "🧸": Baby, "⚽": Dumbbell,
  "🚗": Car, "🩺": Stethoscope, "🧺": WashingMachine, "💻": Laptop,
  "🔊": Speaker, "📟": Tablet, "🎧": Headphones, "📺": Tv, "🖥": Monitor,
  "🍎": Apple, "🥛": Milk, "🥩": Utensils, "🥐": Croissant, "👔": Shirt,
  "👗": Shirt, "👶": Baby, "🧦": Tag, "🛋": Sofa, "🍳": Utensils,
  "🧹": Sparkles, "🌿": Leaf, "💆": Sparkles, "💄": Sparkles, "🌸": Flower2,
  "🧼": Sparkles, "❄": Snowflake, "🧊": Refrigerator, "🍽": Utensils,
  "🏋": Dumbbell, "🚲": Bike, "⛺": Tent, "🥕": Carrot,
};

export default function CategoryIcon({ icon }: { icon?: string | null }) {
  const Icon = icons[icon?.replace(/\uFE0F/g, "") ?? ""] ?? LayoutGrid;
  return <Icon aria-hidden="true" className="inline-block size-4 shrink-0 align-text-bottom" />;
}
