"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Modal,
} from "@nowquant/nqui";

type Color = ComponentProps<typeof Button>["color"];

/** Small modal asking for one destructive confirmation. */
export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  confirmLabel = "Delete",
  color = "error",
  isLoading,
  onConfirm,
  children,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  confirmLabel?: ReactNode;
  color?: Color;
  isLoading?: boolean;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="sm" isDismissable>
      <Dialog role="alertdialog">
        {({ close }) => (
          <>
            <DialogHeader title={title} />
            {children && <DialogBody>{children}</DialogBody>}
            <DialogFooter>
              <Button variant="ghost" onPress={close}>
                Cancel
              </Button>
              <Button color={color} isLoading={isLoading} onPress={onConfirm}>
                {confirmLabel}
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </Modal>
  );
}

/** A button whose action runs only after the dialog is confirmed. */
export default function ConfirmButton({
  onConfirm,
  title,
  confirmLabel,
  description,
  children,
  color = "error",
  ...button
}: Omit<ComponentProps<typeof Button>, "onPress" | "children"> & {
  children: ReactNode;
  onConfirm: () => Promise<void> | void;
  title: ReactNode;
  confirmLabel?: ReactNode;
  description?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <>
      <Button {...button} color={color} onPress={() => setOpen(true)}>
        {children}
      </Button>
      <ConfirmDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={title}
        confirmLabel={confirmLabel ?? children}
        color={color}
        isLoading={busy}
        onConfirm={async () => {
          setBusy(true);
          try {
            await onConfirm();
            setOpen(false);
          } finally {
            setBusy(false);
          }
        }}
      >
        {description}
      </ConfirmDialog>
    </>
  );
}
