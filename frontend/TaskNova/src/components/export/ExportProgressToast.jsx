import { CheckCircle, AlertCircle, Loader } from "lucide-react";

const ExportProgressToast = ({ status, filename, onDismiss }) => {
  if (!status) return null;

  const isSuccess = status === "success";
  const isError = status === "error";
  const isLoading = status === "preparing" || status === "downloading";

  return (
    <div className="fixed bottom-6 right-6 z-[9999] animate-slide-up">
      <div className="bg-white shadow-xl rounded-xl p-4 border border-gray-100 min-w-[280px] flex items-start gap-3">
        {/* Icon */}
        {isLoading && (
          <Loader className="w-5 h-5 text-indigo-600 animate-spin mt-0.5 flex-shrink-0" />
        )}
        {isSuccess && (
          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
        )}
        {isError && (
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
        )}

        {/* Content */}
        <div className="flex-1">
          {isLoading && (
            <>
              <p className="text-sm font-medium text-gray-900">
                {status === "preparing"
                  ? "Preparing export..."
                  : "Downloading..."}
              </p>
              <p className="text-xs text-gray-600 mt-1">Please wait...</p>
            </>
          )}
          {isSuccess && (
            <>
              <p className="text-sm font-medium text-gray-900">
                Download complete!
              </p>
              <p className="text-xs text-gray-600 mt-1">{filename}</p>
            </>
          )}
          {isError && (
            <>
              <p className="text-sm font-medium text-gray-900">Export failed</p>
              <p className="text-xs text-gray-600 mt-1">Please try again</p>
            </>
          )}
        </div>

        {/* Close button for success/error */}
        {(isSuccess || isError) && (
          <button
            onClick={onDismiss}
            className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 pt-0.5"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default ExportProgressToast;
