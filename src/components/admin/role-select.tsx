"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@prisma/client";
import { Select } from "@/components/ui/input";

export function RoleSelect({ userId, role }: { userId: string; role: Role }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Select
      disabled={pending}
      defaultValue={role}
      className="h-8 w-36 text-xs"
      onChange={(e) => {
        const value = e.currentTarget.value as Role;
        start(async () => {
          const res = await fetch(`/api/admin/users/${userId}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ role: value }),
          });
          if (!res.ok) {
            alert("Не удалось изменить роль");
          }
          router.refresh();
        });
      }}
    >
      <option value="USER">USER</option>
      <option value="PLAYER">PLAYER</option>
      <option value="MANAGER">MANAGER</option>
      <option value="ADMIN">ADMIN</option>
    </Select>
  );
}
