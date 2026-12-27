"use client";

import type { ReactNode } from "react";
import { Button, Card, CardBody, CardHeader, CardTitle, Chip, Form } from "@nowquant/nqui";

/** The form half of every admin manager: a card that creates a record, or
 * edits the one named in the header chip. */
export default function ManagerForm({
  what,
  editing,
  busy,
  onSubmit,
  onCancel,
  extraActions,
  children,
}: {
  /** Singular noun, e.g. "blog". */
  what: string;
  /** True while an existing record is loaded. */
  editing: boolean;
  busy: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onCancel?: () => void;
  /** Controls beside the submit button. */
  extraActions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{editing ? `Edit ${what}` : `New ${what}`}</CardTitle>
        {editing && (
          <Chip color="warning" size="sm">
            Editing
          </Chip>
        )}
      </CardHeader>
      <CardBody>
        <Form onSubmit={onSubmit} className="space-y-4">
          {children}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" color="primary" isLoading={busy}>
              {editing ? "Save" : "Create"}
            </Button>
            {extraActions}
            {editing && onCancel && (
              <Button variant="ghost" onPress={onCancel} isDisabled={busy}>
                Cancel
              </Button>
            )}
          </div>
        </Form>
      </CardBody>
    </Card>
  );
}
