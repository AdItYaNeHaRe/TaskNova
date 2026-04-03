const FormInput = ({
  label,
  name,
  type = "text",
  placeholder,
  error,
  register,
  required,
  validate,
  pattern,
  rightElement,
  ...props
}) => {
  // Build validation rules for react-hook-form
  const validationRules = {};
  if (required) {
    validationRules.required = required;
  }
  if (validate) {
    validationRules.validate = validate;
  }
  if (pattern) {
    validationRules.pattern = pattern;
  }

  // Log for debugging
  if (name === "confirm_password") {
    console.log(`[FormInput] Registering field: ${name}`, {
      required,
      hasValidate: !!validate,
      hasPattern: !!pattern,
      validationRules,
    });
  }

  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          type={type}
          placeholder={placeholder}
          {...register(name, validationRules)}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            error
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:ring-indigo-200"
          }`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default FormInput;
