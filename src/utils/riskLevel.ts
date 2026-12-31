// The risk goes from 1 to 13. This is the only scale: the lists, the details and the report use it,
// and the mobile app has the same one in src/utils/risk-level.ts
export const RISK_LEVELS = [
  { name: "Bajo", range: "1 a 4", from: 0, color: "#2e7d32" },
  { name: "Medio", range: "5 a 9", from: 5, color: "#f57c00" },
  { name: "Alto", range: "10 o más", from: 10, color: "#c62828" },
];

export const NO_RISK_COLOR = "#9e9e9e";

export const getRiskLevel = (risk?: number | string | null) => {
  if (risk === null || risk === undefined || risk === "" || isNaN(Number(risk))) return undefined;
  return RISK_LEVELS.filter((level) => Number(risk) >= level.from).pop();
};

// "7 (Medio)"
export const riskWithLevel = (risk?: number | string | null): string => {
  const level = getRiskLevel(risk);
  return level ? `${risk} (${level.name})` : "N/A";
};
