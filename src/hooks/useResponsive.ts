// Detecta se o aparelho é celular ou tablet para ajustar o layout.

import { useWindowDimensions } from "react-native";

/** A partir desta largura (em pontos) a tela é considerada "de tablet". */
const TABLET_MIN_SIDE = 600;
/** A partir desta largura os filtros aparecem numa coluna lateral. */
const SIDEBAR_MIN_WIDTH = 768;
/** A partir desta largura a lista de tarefas usa 2 colunas. */
const TWO_COLUMNS_MIN_WIDTH = 1100;

export interface Responsive {
  width: number;
  height: number;
  /** true em tablets (o menor lado da tela tem 600pt ou mais). */
  isTablet: boolean;
  isLandscape: boolean;
  /** Mostrar filtros numa coluna lateral em vez de no topo. */
  showSidebar: boolean;
  /** Quantas colunas a lista de tarefas deve ter. */
  listColumns: 1 | 2;
  /** Largura máxima do conteúdo, para não esticar demais em telas grandes. */
  contentMaxWidth: number;
  /** Margem lateral das telas. */
  horizontalPadding: number;
}

export function useResponsive(): Responsive {
  // Atualiza sozinho quando a tela gira ou muda de tamanho.
  const { width, height } = useWindowDimensions();

  const isTablet = Math.min(width, height) >= TABLET_MIN_SIDE;

  return {
    width,
    height,
    isTablet,
    isLandscape: width > height,
    showSidebar: width >= SIDEBAR_MIN_WIDTH,
    listColumns: width >= TWO_COLUMNS_MIN_WIDTH ? 2 : 1,
    contentMaxWidth: isTablet ? 1200 : width,
    horizontalPadding: isTablet ? 24 : 16,
  };
}
