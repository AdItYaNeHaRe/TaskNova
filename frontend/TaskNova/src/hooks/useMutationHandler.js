import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

/**
 * Custom hook for handling mutations with common success/error handling
 * @param {Function} mutationFn - The mutation function to execute
 * @param {Object} options - Additional options (onSuccess, onError, etc)
 */
export const useMutationHandler = (mutationFn, options = {}) => {
  const {
    successMessage = null,
    errorMessage = "An error occurred",
    onSuccess = null,
    onError = null,
    ...restOptions
  } = options;

  return useMutation({
    mutationFn,
    onSuccess: (data, variables, context) => {
      if (successMessage) {
        toast.success(successMessage);
      }
      onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      const message =
        error?.response?.data?.detail || error?.message || errorMessage;
      toast.error(message);
      onError?.(error, variables, context);
    },
    ...restOptions,
  });
};

export default useMutationHandler;
