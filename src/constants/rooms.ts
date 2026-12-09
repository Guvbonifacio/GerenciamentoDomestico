// Lista de cômodos: Cozinha, Sala, Quarto, Banheiro, Área de Serviço e Geral.

import type { ComponentProps } from "react";
import type { MaterialCommunityIcons } from "@expo/vector-icons";

import type { RoomId } from "@/types/task";

/** Nome de qualquer ícone do pacote MaterialCommunityIcons. */
export type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

export interface Room {
  id: RoomId;
  label: string;
  icon: IconName;
  /** Cor de destaque do cômodo (usada nas etiquetas). */
  color: string;
}

export const ROOMS: Room[] = [
  { id: "cozinha", label: "Cozinha", icon: "silverware-fork-knife", color: "#F59E0B" },
  { id: "sala", label: "Sala", icon: "sofa", color: "#DB2777" },
  { id: "quarto", label: "Quarto", icon: "bed", color: "#3B82F6" },
  { id: "banheiro", label: "Banheiro", icon: "shower", color: "#06B6D4" },
  { id: "area_servico", label: "Área de Serviço", icon: "washing-machine", color: "#10B981" },
  { id: "varanda", label: "Varanda", icon: "balcony", color: "#558B2F" },
  { id: "geral", label: "Geral", icon: "home", color: "#64748B" },
];

/** Busca um cômodo pelo id. Se não encontrar, devolve "Geral". */
export function getRoom(id: RoomId): Room {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[ROOMS.length - 1];
}
