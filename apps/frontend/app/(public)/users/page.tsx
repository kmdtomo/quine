import type { Metadata } from "next";

import { UsersView } from "@/features/users/components/UsersView";

export const metadata: Metadata = {
  title: "Discover Engineers — Quine",
  description: "技術スタックを起点にエンジニアを探せます。",
};

export default function UsersPage() {
  return <UsersView />;
}
