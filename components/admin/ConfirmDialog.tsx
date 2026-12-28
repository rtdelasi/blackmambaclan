"use client";

import * as React from "react";
import { Button, Input, Modal } from "@/components/ui";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  pending?: boolean;
  requiredText?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  pending = false,
  requiredText,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const [typedText, setTypedText] = React.useState("");

  const canConfirm = !requiredText || typedText === requiredText;

  function handleCancel() {
    setTypedText("");
    onCancel();
  }

  function handleConfirm() {
    setTypedText("");
    onConfirm();
  }

  return (
    <Modal
      open={open}
      onClose={handleCancel}
      title={title}
      description={description}
    >
      <div className="space-y-4">
        {requiredText && (
          <Input
            label={`Type "${requiredText}" to confirm`}
            value={typedText}
            onChange={(event) => setTypedText(event.target.value)}
            autoComplete="off"
          />
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={pending}
            disabled={!canConfirm}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
