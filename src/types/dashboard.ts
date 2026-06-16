// src/types/dashboard.ts
export interface DashboardStatistics {
  totalAgents: number;
  totalDirections: number;
  totalGrades: number;
  totalFonctions: number;
  agentsByDirection: Record<string, number>;
  agentsByGrade: Record<string, number>;
  agentsByFonction: Record<string, number>;
  agentsByStatut: Record<string, number>;
  agentsBySexe: Record<string, number>;
  hireEvolution: { year: number; count: number }[];
  birthdaysThisYear: { month: number; count: number }[];
  activeAgents: number;
  inactiveAgents: number;
}