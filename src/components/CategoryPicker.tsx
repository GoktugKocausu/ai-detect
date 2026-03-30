"use client";

import { CATEGORIES, type ImageCategory } from "@/data/images";

interface CategoryPickerProps {
  selected: ImageCategory | "karisik";
  onChange: (cat: ImageCategory | "karisik") => void;
}

export default function CategoryPicker({ selected, onChange }: CategoryPickerProps) {
  return (
    <div
      className="flex flex-wrap gap-2 justify-center overflow-x-auto pb-1"
      style={{ scrollbarWidth: "none" }}
    >
      {CATEGORIES.map((cat) => {
        const isSelected = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className="shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all"
            style={{
              background: isSelected ? cat.color : "var(--bg-glass)",
              color: isSelected ? "#000" : "var(--text-secondary)",
              border: `1px solid ${isSelected ? cat.color : "var(--border-subtle)"}`,
            }}
          >
            {cat.icon} {cat.label}
          </button>
        );
      })}
    </div>
  );
}
