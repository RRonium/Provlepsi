import type { Metadata } from "next";
import { About } from "@/components/About";

export const metadata: Metadata = {
  title: "About us · Prόvlepsi AI",
  description: "The people building Prόvlepsi, a privacy-first time-series AutoML studio.",
};

export default function AboutPage() {
  return <About />;
}
