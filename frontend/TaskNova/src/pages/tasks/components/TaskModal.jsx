import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal from "../../../components/ui/Modal";
import FormInput from "../../../components/ui/FormInput";
import FormSelect from "../../../components/ui/FormSelect";
import Button from "../../../components/ui/Button";
import Toggle from "../../../components/ui/Toggle";
import {
  useCategories,
  useCreateTask,
  useUpdateTask,
} from "../../../hooks/useTasks";

const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.string().default("todo"),
  priority: z.string().default("medium"),
  category: z.string().optional(),
  due_date: z.string().optional(),
  estimated_minutes: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined ? undefined : Number(val),
    z.number().positive().optional(),
  ),
  tags: z.string().optional(),
  is_recurring: z.boolean().default(false),
});

const TaskModal = ({
  isOpen,
  onClose,
  mode = "create",
  initialData = null,
}) => {
  const { data: categories } = useCategories();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");

  // useCategories now returns normalized array directly
  const categoryList = Array.isArray(categories) ? categories : [];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      status: "todo",
      priority: "medium",
      is_recurring: false,
    },
  });

  const isRecurring = watch("is_recurring");
  const estimatedMinutes = watch("estimated_minutes");
  const hours = estimatedMinutes
    ? Math.floor(Number(estimatedMinutes) / 60)
    : 0;
  const minutes = estimatedMinutes ? Number(estimatedMinutes) % 60 : 0;

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        reset({
          title: initialData.title || "",
          description: initialData.description || "",
          status: initialData.status || "todo",
          priority: initialData.priority || "medium",
          category: initialData.category?.id?.toString() || "",
          due_date: initialData.due_date
            ? initialData.due_date.slice(0, 16)
            : "",
          estimated_minutes: initialData.estimated_minutes || undefined,
          is_recurring: initialData.is_recurring || false,
        });
        setTags(
          Array.isArray(initialData.tags)
            ? initialData.tags
            : initialData.tags
              ? initialData.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [],
        );
      } else {
        reset({
          status: "todo",
          priority: "medium",
          is_recurring: false,
        });
        setTags([]);
        setTagInput("");
      }
    }
  }, [initialData, isOpen, reset]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      const newTags = [...tags, trimmed];
      setTags(newTags);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const onSubmit = async (data) => {
    try {
      const submitData = {
        ...data,
        tags: tags,
        category: data.category || null,
        estimated_minutes: data.estimated_minutes
          ? parseInt(data.estimated_minutes)
          : null,
        due_date: data.due_date || null,
      };

      if (mode === "create") {
        await createTaskMutation.mutateAsync(submitData);
      } else {
        await updateTaskMutation.mutateAsync({
          id: initialData.id,
          data: submitData,
        });
      }

      reset();
      setTags([]);
      setTagInput("");
      onClose();
    } catch (error) {
      console.error("Task submit error:", error);
    }
  };

  const statusOptions = [
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
  ];

  const categoryOptions = [
    { value: "", label: "No category" },
    ...categoryList.map((cat) => ({
      value: cat.id.toString(),
      label: cat.name,
    })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "create" ? "Create Task" : "Edit Task"}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
        {/* Title */}
        <FormInput
          label="Title"
          name="title"
          placeholder="What needs to be done?"
          register={register}
          error={errors.title?.message}
        />

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Add more details..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm resize-none"
          />
        </div>

        {/* Status + Priority row */}
        <div className="grid grid-cols-2 gap-4">
          <FormSelect
            label="Status"
            name="status"
            register={register}
            options={statusOptions}
            error={errors.status?.message}
          />
          <FormSelect
            label="Priority"
            name="priority"
            register={register}
            options={priorityOptions}
            error={errors.priority?.message}
          />
        </div>

        {/* Category */}
        <FormSelect
          label="Category"
          name="category"
          register={register}
          options={categoryOptions}
          error={errors.category?.message}
        />

        {/* Due Date */}
        <FormInput
          label="Due Date"
          name="due_date"
          type="datetime-local"
          register={register}
          error={errors.due_date?.message}
        />

        {/* Estimated Time */}
        <div>
          <FormInput
            label="Estimated Time (minutes)"
            name="estimated_minutes"
            type="number"
            placeholder="e.g. 90"
            register={register}
            error={errors.estimated_minutes?.message}
          />
          {estimatedMinutes > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              Approximately {hours}h {minutes}m
            </p>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Type a tag and press Enter or Add"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 text-sm"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
            >
              Add
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-indigo-500 hover:text-indigo-700 ml-1 font-bold"
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Recurring Toggle */}
        <div className="py-3 border-t border-gray-100">
          <Toggle
            label="Recurring Task"
            checked={isRecurring}
            onChange={(checked) => setValue("is_recurring", checked)}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            {mode === "create" ? "Create Task" : "Save Changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
