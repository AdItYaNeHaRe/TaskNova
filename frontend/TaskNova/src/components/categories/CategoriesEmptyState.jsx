import { FolderOpen } from "lucide-react";
import Button from "../ui/Button";

const CategoriesEmptyState = ({ onCreateClick }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <FolderOpen className="w-16 h-16 text-gray-300 mb-4" />
      <h3 className="text-xl font-semibold text-gray-800 mb-2">
        No categories yet
      </h3>
      <p className="text-gray-600 text-center mb-6 max-w-sm">
        Create categories to organize your tasks and boost your productivity
      </p>
      <Button size="lg" onClick={onCreateClick}>
        Create your first category
      </Button>
    </div>
  );
};

export default CategoriesEmptyState;
