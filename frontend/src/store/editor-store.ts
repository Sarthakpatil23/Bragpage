import { create } from "zustand";
import { temporal } from "zundo";
import type {
  PortfolioDocument,
  PortfolioSection,
  PortfolioTheme,
} from "@/types/portfolio";

interface EditorState {
  document: PortfolioDocument;
  selectedSectionId: string | null;
  setDocument: (document: PortfolioDocument) => void;
  selectSection: (sectionId: string | null) => void;
  addSection: (section: PortfolioSection) => void;
  removeSection: (sectionId: string) => void;
  updateSectionProps: (
    sectionId: string,
    props: Record<string, unknown>
  ) => void;
  reorderSections: (activeId: string, overId: string) => void;
  updateTheme: (theme: Partial<PortfolioTheme>) => void;
}

const initialDocument: PortfolioDocument = {
  schemaVersion: 1,
  meta: {
    title: "My Portfolio",
    description: "Built with Bragpage",
  },
  theme: {
    preset: "minimal-dark",
    mode: "dark",
    accentColor: "#6366f1",
    fontFamily: "inter",
  },
  sections: [],
};

export const useEditorStore = create<EditorState>()(
  temporal(
    (set) => ({
      document: initialDocument,
      selectedSectionId: null,

      setDocument: (document) => set({ document }),

      selectSection: (selectedSectionId) => set({ selectedSectionId }),

      addSection: (section) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: [
              ...state.document.sections,
              { ...section, order: state.document.sections.length },
            ],
          },
        })),

      removeSection: (sectionId) =>
        set((state) => ({
          selectedSectionId:
            state.selectedSectionId === sectionId
              ? null
              : state.selectedSectionId,
          document: {
            ...state.document,
            sections: state.document.sections
              .filter((s) => s.id !== sectionId)
              .map((s, idx) => ({ ...s, order: idx })),
          },
        })),

      updateSectionProps: (sectionId, props) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: state.document.sections.map((s) =>
              s.id === sectionId ? { ...s, props: { ...s.props, ...props } } : s
            ),
          },
        })),

      reorderSections: (activeId, overId) =>
        set((state) => {
          const sections = [...state.document.sections];
          const oldIndex = sections.findIndex((s) => s.id === activeId);
          const newIndex = sections.findIndex((s) => s.id === overId);
          if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
            return state;
          }
          const [moved] = sections.splice(oldIndex, 1);
          sections.splice(newIndex, 0, moved);
          return {
            document: {
              ...state.document,
              sections: sections.map((s, idx) => ({ ...s, order: idx })),
            },
          };
        }),

      updateTheme: (theme) =>
        set((state) => ({
          document: {
            ...state.document,
            theme: { ...state.document.theme, ...theme },
          },
        })),
    }),
    {
      partialize: (state) => ({ document: state.document }),
      limit: 50,
    }
  )
);
