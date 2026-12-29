import { create } from "zustand";
import { temporal } from "zundo";
import {
  DEFAULT_PORTFOLIO_LAYOUT,
  normalizePortfolioLayout,
  type PortfolioDocument,
  type PortfolioLayout,
  type PortfolioMeta,
  type PortfolioSection,
  type PortfolioTheme,
} from "@/types/portfolio";

interface EditorState {
  document: PortfolioDocument;
  selectedSectionId: string | null;
  hoveredSectionId: string | null;

  setDocument: (document: PortfolioDocument) => void;
  selectSection: (sectionId: string | null) => void;
  setHoveredSection: (sectionId: string | null) => void;

  addSection: (section: PortfolioSection) => void;
  insertSectionAt: (section: PortfolioSection, index: number) => void;
  fillSlot: (
    sectionId: string,
    variant: string,
    defaultProps?: Record<string, unknown>,
    defaultVariantOptions?: Record<string, unknown>
  ) => void;
  swapVariant: (
    sectionId: string,
    variant: string,
    defaultVariantOptions?: Record<string, unknown>
  ) => void;
  clearSlot: (sectionId: string) => void;
  removeSection: (sectionId: string) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  updateSectionProps: (
    sectionId: string,
    props: Record<string, unknown>
  ) => void;
  updateVariantOptions: (
    sectionId: string,
    options: Record<string, unknown>
  ) => void;
  reorderSections: (activeId: string, overId: string) => void;
  updateLayout: (layout: Partial<PortfolioLayout>) => void;
  updateTheme: (theme: Partial<PortfolioTheme>) => void;
  updateMeta: (meta: Partial<PortfolioMeta>) => void;
}

function reindexSections(sections: PortfolioSection[]): PortfolioSection[] {
  return sections.map((section, idx) => ({
    ...section,
    order: idx,
  }));
}

export const INITIAL_V2_DOCUMENT: PortfolioDocument = {
  schemaVersion: 2,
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
  layout: { ...DEFAULT_PORTFOLIO_LAYOUT },
  sections: [],
};

export const useEditorStore = create<EditorState>()(
  temporal(
    (set) => ({
      document: INITIAL_V2_DOCUMENT,
      selectedSectionId: null,
      hoveredSectionId: null,

      setDocument: (document) =>
        set({
          document: {
            ...document,
            layout: normalizePortfolioLayout(document.layout),
            sections: reindexSections(
              [...document.sections].sort((a, b) => a.order - b.order)
            ),
          },
        }),

      selectSection: (selectedSectionId) => set({ selectedSectionId }),

      setHoveredSection: (hoveredSectionId) => set({ hoveredSectionId }),

      addSection: (section) =>
        set((state) => ({
          selectedSectionId: section.id,
          document: {
            ...state.document,
            sections: reindexSections([...state.document.sections, section]),
          },
        })),

      insertSectionAt: (section, index) =>
        set((state) => {
          const next = [...state.document.sections];
          const clamped = Math.max(0, Math.min(index, next.length));
          next.splice(clamped, 0, section);
          return {
            selectedSectionId: section.id,
            document: {
              ...state.document,
              sections: reindexSections(next),
            },
          };
        }),

      fillSlot: (sectionId, variant, defaultProps, defaultVariantOptions) =>
        set((state) => ({
          selectedSectionId: sectionId,
          document: {
            ...state.document,
            sections: state.document.sections.map((section) => {
              if (section.id !== sectionId) return section;
              const hasExistingProps =
                section.props && Object.keys(section.props).length > 0;
              return {
                ...section,
                variant,
                visible: true,
                props: hasExistingProps
                  ? section.props
                  : { ...(defaultProps ?? {}) },
                variantOptions: {
                  ...(defaultVariantOptions ?? {}),
                  ...(section.variantOptions ?? {}),
                },
              };
            }),
          },
        })),

      swapVariant: (sectionId, variant, defaultVariantOptions) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: state.document.sections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    variant,
                    // Canonical props are preserved intact for lossless swapping
                    variantOptions: {
                      ...(defaultVariantOptions ?? {}),
                      ...(section.variantOptions ?? {}),
                    },
                  }
                : section
            ),
          },
        })),

      clearSlot: (sectionId) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: state.document.sections.map((section) =>
              section.id === sectionId
                ? {
                    ...section,
                    variant: null,
                    variantOptions: {},
                  }
                : section
            ),
          },
        })),

      removeSection: (sectionId) =>
        set((state) => ({
          selectedSectionId:
            state.selectedSectionId === sectionId
              ? null
              : state.selectedSectionId,
          hoveredSectionId:
            state.hoveredSectionId === sectionId
              ? null
              : state.hoveredSectionId,
          document: {
            ...state.document,
            sections: reindexSections(
              state.document.sections.filter((s) => s.id !== sectionId)
            ),
          },
        })),

      toggleSectionVisibility: (sectionId) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: state.document.sections.map((s) =>
              s.id === sectionId ? { ...s, visible: !s.visible } : s
            ),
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

      updateVariantOptions: (sectionId, options) =>
        set((state) => ({
          document: {
            ...state.document,
            sections: state.document.sections.map((s) =>
              s.id === sectionId
                ? {
                    ...s,
                    variantOptions: {
                      ...(s.variantOptions ?? {}),
                      ...options,
                    },
                  }
                : s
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
              sections: reindexSections(sections),
            },
          };
        }),

      updateLayout: (layout) =>
        set((state) => ({
          document: {
            ...state.document,
            layout: {
              ...normalizePortfolioLayout(state.document.layout),
              ...layout,
            },
          },
        })),

      updateTheme: (theme) =>
        set((state) => ({
          document: {
            ...state.document,
            theme: { ...state.document.theme, ...theme },
          },
        })),

      updateMeta: (meta) =>
        set((state) => ({
          document: {
            ...state.document,
            meta: { ...state.document.meta, ...meta },
          },
        })),
    }),
    {
      partialize: (state) => ({ document: state.document }),
      limit: 50,
    }
  )
);
