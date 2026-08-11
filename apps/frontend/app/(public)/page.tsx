import type { Metadata } from "next";

import { LpView } from "@/features/lp/components/LpView";

export const metadata: Metadata = {
  title: "Quine — Built in stack. Found by stack.",
  description: "技術スタック起点のエンジニアポートフォリオ",
};

export default function LandingPage() {
  return <LpView />;
}
