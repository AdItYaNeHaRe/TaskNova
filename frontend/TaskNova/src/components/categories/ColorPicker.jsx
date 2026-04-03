import { Check } from "lucide-react";
import { useState } from "react";

const PRESET_COLORS = [
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#10B981",
  "#14B8A6",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#F43F5E",
  "#FB923C",
  "#FBBF24",
  "#4ADE80",
  "#34D399",
  "#2DD4BF",
  "#60A5FA",
  "#818CF8",
  "#A78BFA",
  "#F472B6",
];

const ColorPicker = ({ value = "#3B82F6", onChange }) => {
  const [customColor, setCustomColor] = useState(value);

  const handleColorChange = (color) => {
    onChange(color);
    setCustomColor(color);
  };

  const handleCustomColorChange = (e) => {
    const color = e.target.value;
    setCustomColor(color);
    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
      onChange(color);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Choose Color <span className="text-red-500">*</span>
      </label>

      {/* Color Preview */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-lg border-2 border-gray-200 transition-all"
          style={{ backgroundColor: value }}
        />
        <span className="text-sm font-mono text-gray-600">{value}</span>
      </div>

      {/* Color Grid */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            onClick={() => handleColorChange(color)}
            className={`w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110 ${
              value === color ? "ring-2 ring-offset-2 ring-gray-400" : ""
            }`}
            style={{ backgroundColor: color }}
          >
            {value === color && (
              <Check className="w-4 h-4 text-white mx-auto" />
            )}
          </button>
        ))}
      </div>

      {/* Custom Color Input */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-2">
          Custom Hex Color
        </label>
        <input
          type="text"
          value={customColor}
          onChange={handleCustomColorChange}
          placeholder="#000000"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />
      </div>
    </div>
  );
};

export default ColorPicker;
