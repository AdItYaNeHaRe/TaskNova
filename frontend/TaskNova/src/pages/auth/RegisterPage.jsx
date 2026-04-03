import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Zap, Rocket, Target } from "lucide-react";
import FormInput from "../../components/ui/FormInput";
import Button from "../../components/ui/Button";
import PasswordStrength from "../../components/ui/PasswordStrength";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const registerSchema = z
  .object({
    first_name: z.string().min(2, "First name must be at least 2 characters"),
    last_name: z.string().min(2, "Last name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirm_password: z.string(),
    terms: z.boolean().refine((val) => val === true, {
      message: "You must accept the Terms of Service and Privacy Policy",
    }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      await registerUser({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        confirm_password: data.confirm_password,
      });
      toast.success("Welcome to TaskNova! Let's get started.");
      navigate("/dashboard");
    } catch (error) {
      const errorData = error?.response?.data;
      if (errorData?.email) {
        setError("email", {
          message: errorData.email[0] || "Email already exists",
        });
        toast.error("Email already exists");
      } else if (errorData?.password) {
        setError("password", {
          message: errorData.password[0] || "Invalid password",
        });
        toast.error("Invalid password");
      } else if (errorData?.confirm_password) {
        setError("confirm_password", {
          message: errorData.confirm_password[0] || "Passwords do not match",
        });
        toast.error("Passwords do not match");
      } else {
        const errorMessage =
          errorData?.detail ||
          errorData?.non_field_errors?.[0] ||
          "Registration failed. Please try again.";
        setError("root", { message: errorMessage });
        toast.error(errorMessage);
      }
    }
  };

  const features = [
    {
      icon: Rocket,
      title: "Get Started Quickly",
      description: "Set up your first tasks in seconds",
    },
    {
      icon: Target,
      title: "Achieve Your Goals",
      description: "Organized tasks lead to better results",
    },
    {
      icon: Zap,
      title: "Work Smarter",
      description: "AI-powered insights optimize your work",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 to-indigo-800 p-12 flex-col justify-between text-white">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8" />
            <h1 className="text-3xl font-bold">TaskNova</h1>
          </div>
          <p className="text-indigo-100 text-lg">Your tasks, optimized.</p>
        </div>

        <div>
          <div className="space-y-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <Icon className="w-6 h-6 text-indigo-200" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-indigo-100 text-sm">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-indigo-100 text-sm">
          2024 TaskNova. All rights reserved.
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex lg:w-1/2 items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Zap className="w-7 h-7 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">TaskNova</h1>
            </div>
            <p className="text-gray-600">Create your account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 hidden lg:block">
              Create account
            </h2>

            {errors.root && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errors.root.message}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <FormInput
                label="First Name"
                name="first_name"
                placeholder="John"
                register={register}
                error={errors.first_name?.message}
              />
              <FormInput
                label="Last Name"
                name="last_name"
                placeholder="Doe"
                register={register}
                error={errors.last_name?.message}
              />
            </div>

            <FormInput
              label="Email"
              name="email"
              type="email"
              placeholder="john@example.com"
              register={register}
              error={errors.email?.message}
            />

            <FormInput
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 characters with a number"
              register={register}
              error={errors.password?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              }
            />

            <div className="mb-4">
              <PasswordStrength password={password || ""} />
            </div>

            <FormInput
              label="Confirm Password"
              name="confirm_password"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm your password"
              register={register}
              error={errors.confirm_password?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {showConfirm ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              }
            />

            {/* Terms and Conditions */}
            <div className="mb-6">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  {...register("terms")}
                  className="w-4 h-4 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer mt-1 flex-shrink-0"
                />
                <span className="text-sm text-gray-600">
                  I agree to the{" "}
                  <a
                    href="#"
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Terms of Service
                  </a>
                  {" and "}
                  <a
                    href="#"
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Privacy Policy
                  </a>
                </span>
              </label>
              {errors.terms && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.terms.message}
                </p>
              )}
            </div>

            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
