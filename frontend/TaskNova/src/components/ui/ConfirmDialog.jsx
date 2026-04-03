import { AlertCircle, AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  isDangerous = false,
  isLoading = false,
}) => {
  const Icon = isDangerous ? AlertTriangle : AlertCircle;
  const iconColor = isDangerous ? "text-red-600" : "text-blue-600";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="p-6">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <Icon className={`w-12 h-12 ${iconColor}`} />
        </div>

        {/* Message */}
        <p className="text-center text-gray-700 mb-6">{message}</p>

        {/* Buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant={isDangerous ? "danger" : confirmVariant}
            fullWidth
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
