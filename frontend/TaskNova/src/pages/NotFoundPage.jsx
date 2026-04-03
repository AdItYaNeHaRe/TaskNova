import { useNavigate, Link } from "react-router-dom";
import { Zap } from "lucide-react";
import Button from "../components/ui/Button";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <div className="max-w-md w-full text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <Zap className="w-8 h-8 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-900">TaskNova</h1>
        </div>

        {/* Error Code */}
        <div className="mb-6">
          <div className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-800 mb-4">
            404
          </div>
        </div>

        {/* Heading */}
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Page not found
        </h2>

        {/* Description */}
        <p className="text-gray-600 text-lg mb-8">
          The page you're looking for doesn't exist. It might have been moved or
          deleted.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="flex-1 sm:flex-none">
            <Button variant="primary" fullWidth>
              Go to Dashboard
            </Button>
          </Link>
          <button onClick={() => navigate(-1)} className="flex-1 sm:flex-none">
            <Button variant="secondary" fullWidth>
              Go Back
            </Button>
          </button>
        </div>

        {/* Footer */}
        <p className="text-gray-500 text-sm mt-8">
          Need help?{" "}
          <Link
            to="/"
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
};

export default NotFoundPage;
