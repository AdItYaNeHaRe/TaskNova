const PasswordStrength = ({ password }) => {
  if (!password || password.length === 0) return null;

  const calculateStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const strength = calculateStrength();
  const strengthLabels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-green-600",
  ];
  const strengthPercentages = ["20%", "40%", "60%", "80%", "100%"];

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-gray-600">
          Password Strength
        </label>
        <span
          className={`text-xs font-semibold ${strengthColors[strength]?.replace("bg-", "text-")}`}
        >
          {strengthLabels[strength] || "Weak"}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${strengthColors[strength] || "bg-red-500"}`}
          style={{ width: strengthPercentages[strength] || "20%" }}
        />
      </div>
    </div>
  );
};

export default PasswordStrength;
