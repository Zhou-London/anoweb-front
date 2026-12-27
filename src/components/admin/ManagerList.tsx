"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil } from "lucide-react";
import { Button, CardRow, CardStack, EmptyState, IconButton } from "@nowquant/nqui";
import DeleteButton from "./DeleteButton";

export interface ManagerRow {
  id: number;
  title: ReactNode;
  description?: ReactNode;
}

/** The list half of every admin manager: one row per record with edit,
 * delete and (when `onMove` is given) reorder controls. */
export default function ManagerList({
  rows,
  empty,
  what,
  busy,
  onEdit,
  onDelete,
  onMove,
}: {
  rows: ManagerRow[];
  empty: string;
  /** Named in the delete dialog. */
  what: string;
  busy?: boolean;
  onEdit?: (row: ManagerRow, index: number) => void;
  onDelete: (id: number) => Promise<void>;
  onMove?: (index: number, dir: -1 | 1) => void;
}) {
  if (rows.length === 0) return <EmptyState size="sm" title={empty} />;

  return (
    <CardStack gap="sm">
      {rows.map((row, i) => (
        <CardRow
          key={row.id}
          size="sm"
          title={row.title}
          description={row.description}
          endContent={
            <>
              {onMove && (
                <>
                  <IconButton
                    aria-label="Move up"
                    size="sm"
                    isDisabled={busy || i === 0}
                    onPress={() => onMove(i, -1)}
                  >
                    <ArrowUp />
                  </IconButton>
                  <IconButton
                    aria-label="Move down"
                    size="sm"
                    isDisabled={busy || i === rows.length - 1}
                    onPress={() => onMove(i, 1)}
                  >
                    <ArrowDown />
                  </IconButton>
                </>
              )}
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  isDisabled={busy}
                  onPress={() => onEdit(row, i)}
                  startContent={<Pencil />}
                >
                  Edit
                </Button>
              )}
              <DeleteButton what={what} isDisabled={busy} onDelete={() => onDelete(row.id)} />
            </>
          }
        />
      ))}
    </CardStack>
  );
}
