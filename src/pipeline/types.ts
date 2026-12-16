export type PresentationTheme = "dark" | "light";

export interface SlideIR {
  id: string;
  title: string;
  body: string;
  kind: "content" | "section";
  subtitle?: string;
  notes?: string;
}

export interface BoardIR {
  id: string;
  rawMarkdown: string;
  title: string;
  type: "presentation" | "document";
  subtitle?: string;
  intro?: string;
  theme?: PresentationTheme;
  assets?: string[];
  footer?: {
    left?: string;
    right?: string;
  };
  slides: SlideIR[];
}
