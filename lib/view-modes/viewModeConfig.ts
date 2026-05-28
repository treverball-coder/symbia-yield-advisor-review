import { ALLOWED_VIEW_MODES } from "@/lib/constants/allowed-values";

export type ViewMode = (typeof ALLOWED_VIEW_MODES)[number];

export const VIEW_MODE_CONFIG: Record<ViewMode, { label: string; description: string }> = {
  operator: {
    label: "Operator View",
    description: "Plain-language pathway and scenario context for reviewer orientation."
  },
  technical_reviewer: {
    label: "Technical Reviewer View",
    description: "Reviewer-safe technical detail without protected mechanics."
  }
};

export const DEFAULT_VIEW_MODE: ViewMode = "operator";
