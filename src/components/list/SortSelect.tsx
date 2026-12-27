"use client";

import { ArrowUpDown } from "lucide-react";
import { Select, SelectItem } from "@nowquant/nqui";
import { useNavigate } from "@/components/Providers";

export interface SortOption {
  id: string;
  href: string;
  label: string;
}

/** Sort picker; choosing an option navigates to its URL. */
export default function SortSelect({
  options,
  selected,
}: {
  options: SortOption[];
  selected: string;
}) {
  const navigate = useNavigate();
  return (
    <Select
      aria-label="Sort"
      size="sm"
      selectedKey={selected}
      onSelectionChange={(key) => {
        const option = options.find((o) => o.id === key);
        if (option && option.id !== selected) navigate(option.href);
      }}
      startContent={<ArrowUpDown />}
      className="w-32"
    >
      {options.map((o) => (
        <SelectItem key={o.id} id={o.id}>
          {o.label}
        </SelectItem>
      ))}
    </Select>
  );
}
