import type { Metadata } from "next";
import { Editor } from "@/components/editor/Editor";

export const metadata: Metadata = {
  title: "Editor | MockSocial",
  description: "Customize and export high-fidelity chat mockups in real-time.",
};

export default function EditorPage() {
  return <Editor />;
}
