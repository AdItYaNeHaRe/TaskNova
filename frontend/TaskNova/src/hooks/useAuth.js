import { useAuth as useAuthContext } from "../context/AuthContext";

/**
 * Custom hook to use Auth context
 * Throws error if used outside AuthProvider
 */
export const useAuth = () => {
  return useAuthContext();
};

export default useAuth;
