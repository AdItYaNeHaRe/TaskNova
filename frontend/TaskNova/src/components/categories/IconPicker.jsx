import { ICON_MAP, ICON_NAMES } from "../../utils/iconMap";

const IconPicker = ({ value = null, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Choose Icon (optional)
      </label>

      <div className="grid grid-cols-6 gap-2">
        {/* No Icon option */}
        <button
          onClick={() => onChange(null)}
          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg transition-all ${
            value === null
              ? "bg-blue-500 text-white ring-2 ring-blue-300"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          —
        </button>

        {/* Icon options */}
        {ICON_NAMES.map((iconName) => {
          const Icon = ICON_MAP[iconName];
          return (
            <button
              key={iconName}
              onClick={() => onChange(iconName)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                value === iconName
                  ? "bg-blue-500 text-white ring-2 ring-blue-300"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
              title={iconName}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default IconPicker;
