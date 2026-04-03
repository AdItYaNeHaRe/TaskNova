import { useState } from "react";
import { Plus, Search, ArrowUpDown } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/common/LoadingSpinner";
import CategoryCard from "../components/categories/CategoryCard";
import CategoryFormModal from "../components/categories/CategoryFormModal";
import CategoryDeleteDialog from "../components/categories/CategoryDeleteDialog";
import CategoriesEmptyState from "../components/categories/CategoriesEmptyState";
import {
  useCategories,
  useCategoriesSummary,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../hooks/useCategories";
import toast from "react-hot-toast";

const CategoriesPage = () => {
  usePageTitle();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Queries
  const { data: categories = [], isLoading, error } = useCategories();
  const { data: summary = {} } = useCategoriesSummary();

  // Mutations
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  // Filter and sort
  const categoriesToDisplay = Array.isArray(categories) ? categories : [];
  const filteredCategories = categoriesToDisplay
    .filter((cat) => cat.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (sortBy === "tasks") {
        return (b.task_count || 0) - (a.task_count || 0);
      } else if (sortBy === "date") {
        return new Date(b.created_at) - new Date(a.created_at);
      }
      return 0;
    });

  // Handlers
  const handleCreateCategory = async (formData) => {
    try {
      await createMutation.mutateAsync(formData);
      toast.success("Category created successfully!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create category");
      throw err;
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleUpdateCategory = async (formData) => {
    try {
      await updateMutation.mutateAsync({
        id: editingCategory.id,
        data: formData,
      });
      toast.success("Category updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update category");
      throw err;
    }
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async (taskAction) => {
    try {
      await deleteMutation.mutateAsync({
        id: categoryToDelete.id,
        taskAction,
      });
      toast.success("Category deleted successfully!");
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to delete category");
      throw err;
    }
  };

  const handleModalSubmit = async (formData, categoryId) => {
    if (categoryId) {
      await handleUpdateCategory(formData);
    } else {
      await handleCreateCategory(formData);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          Failed to load categories. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-600 mt-1">Organize your tasks by category</p>
        </div>
        <Button
          size="lg"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus size={20} />
          New Category
        </Button>
      </div>

      {/* Search and Sort */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown size={20} className="text-gray-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="name">Sort by Name</option>
            <option value="tasks">Sort by Tasks</option>
            <option value="date">Sort by Date</option>
          </select>
        </div>
      </div>

      {/* Summary Bar */}
      {categoriesToDisplay.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Total Categories</p>
            <p className="text-3xl font-bold text-gray-900">
              {summary.total_categories || 0}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Total Tasks</p>
            <p className="text-3xl font-bold text-gray-900">
              {summary.total_tasks || 0}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Most Used</p>
            <p className="text-lg font-bold text-gray-900">
              {summary.most_used_category || "—"}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-gray-600 text-sm">Completion Rate</p>
            <p className="text-3xl font-bold text-gray-900">
              {summary.overall_completion_rate || 0}%
            </p>
          </div>
        </div>
      )}

      {/* Category Grid or Empty State */}
      {filteredCategories.length === 0 && categoriesToDisplay.length === 0 ? (
        <CategoriesEmptyState onCreateClick={() => setIsModalOpen(true)} />
      ) : filteredCategories.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">
            No categories match your search. Try adjusting your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onEdit={handleEditCategory}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Modal and Dialogs */}
      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        category={editingCategory}
        onSuccess={handleModalSubmit}
      />

      <CategoryDeleteDialog
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setCategoryToDelete(null);
        }}
        category={categoryToDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default CategoriesPage;
