"use client";
import { useTransition } from "react";
import { toggleItem } from "@/app/actions";

export function ItemCheck({ week, day, idx, checked, label }: { week: number; day: number; idx: number; checked: boolean; label: string }) {
  const [pending, start] = useTransition();
  return (
    <input type="checkbox" aria-label={`Đã xong: ${label}`} defaultChecked={checked} disabled={pending}
      onChange={(e) => { const v = e.target.checked; start(() => toggleItem(week, day, idx, v)); }} />
  );
}
