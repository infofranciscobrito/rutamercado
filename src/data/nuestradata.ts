export const periodo = {
  desde: "25 may 2026",
  hasta: "7 dic 2026",
  fuente: "Meta Business Suite",
  actualizado: "8 dic 2026",
};

export const resumen = {
  visualizaciones: 340850,
  cuentasAlcanzadas: 93496,
  interacciones: 9503,
  nuevosSeguidores: 3543,
  seguidoresActuales: 3479,
  seguidoresIG: 2981,
  seguidoresFB: 498,
  mejorMes: "Oct 2026",
  mejorMesVisualizaciones: 82700,
  tasaInteraccionIG: 0.1076,
  referenciaTasa: 0.1,
  visitasPerfil: 8458,
  clicsEnlace: 1766,
  promedioMensualVisualizaciones: 50872,
};

export type Mes = {
  mes: string;
  parcial?: string;
  total: number;
  ig: {
    visualizaciones: number;
    alcance: number;
    interacciones: number;
    nuevosSeguidores: number;
    visitasPerfil: number;
    clicsEnlace: number;
    tasaInteraccion: number;
  };
  fb: {
    visualizaciones: number;
    alcance: number;
    interacciones: number;
    nuevosSeguidores: number;
    visitas: number;
    clicsEnlace: number;
  };
};

export const historico: Mes[] = [
  {
    mes: "May",
    parcial: "desde el 25",
    total: 11564,
    ig: { visualizaciones: 864, alcance: 350, interacciones: 20, nuevosSeguidores: 19, visitasPerfil: 26, clicsEnlace: 0, tasaInteraccion: 0.0571 },
    fb: { visualizaciones: 10700, alcance: 5500, interacciones: 83, nuevosSeguidores: 443, visitas: 1100, clicsEnlace: 96 },
  },
  {
    mes: "Jun",
    total: 26000,
    ig: { visualizaciones: 21600, alcance: 5300, interacciones: 336, nuevosSeguidores: 567, visitasPerfil: 1100, clicsEnlace: 625, tasaInteraccion: 0.0634 },
    fb: { visualizaciones: 4400, alcance: 1700, interacciones: 111, nuevosSeguidores: 28, visitas: 231, clicsEnlace: 150 },
  },
  {
    mes: "Jul",
    total: 52900,
    ig: { visualizaciones: 51000, alcance: 11800, interacciones: 860, nuevosSeguidores: 693, visitasPerfil: 1500, clicsEnlace: 782, tasaInteraccion: 0.0729 },
    fb: { visualizaciones: 1900, alcance: 563, interacciones: 83, nuevosSeguidores: 7, visitas: 167, clicsEnlace: 0 },
  },
  {
    mes: "Ago",
    total: 35381,
    ig: { visualizaciones: 34700, alcance: 7700, interacciones: 835, nuevosSeguidores: 251, visitasPerfil: 826, clicsEnlace: 68, tasaInteraccion: 0.1084 },
    fb: { visualizaciones: 681, alcance: 102, interacciones: 21, nuevosSeguidores: 4, visitas: 67, clicsEnlace: 2 },
  },
  {
    mes: "Sep",
    total: 51573,
    ig: { visualizaciones: 50800, alcance: 13100, interacciones: 1500, nuevosSeguidores: 518, visitasPerfil: 1100, clicsEnlace: 35, tasaInteraccion: 0.1145 },
    fb: { visualizaciones: 773, alcance: 279, interacciones: 52, nuevosSeguidores: 4, visitas: 74, clicsEnlace: 1 },
  },
  {
    mes: "Oct",
    total: 82700,
    ig: { visualizaciones: 81600, alcance: 22200, interacciones: 2700, nuevosSeguidores: 525, visitasPerfil: 1100, clicsEnlace: 4, tasaInteraccion: 0.1216 },
    fb: { visualizaciones: 1100, alcance: 527, interacciones: 38, nuevosSeguidores: 5, visitas: 78, clicsEnlace: 0 },
  },
  {
    mes: "Nov",
    total: 56680,
    ig: { visualizaciones: 56000, alcance: 14700, interacciones: 1700, nuevosSeguidores: 239, visitasPerfil: 711, clicsEnlace: 1, tasaInteraccion: 0.1156 },
    fb: { visualizaciones: 680, alcance: 323, interacciones: 47, nuevosSeguidores: 4, visitas: 29, clicsEnlace: 0 },
  },
  {
    mes: "Dic",
    parcial: "1–7",
    total: 24052,
    ig: { visualizaciones: 23400, alcance: 9000, interacciones: 1100, nuevosSeguidores: 236, visitasPerfil: 327, clicsEnlace: 1, tasaInteraccion: 0.1222 },
    fb: { visualizaciones: 652, alcance: 352, interacciones: 17, nuevosSeguidores: 0, visitas: 22, clicsEnlace: 1 },
  },
];

export const audiencia = {
  seguidores: 2981,
  red: "Instagram",
  fecha: "7 dic 2026",
  genero: { mujeres: 0.826, hombres: 0.174 },
  edad: [
    { rango: "18-24", mujeres: 0.019, hombres: 0.003 },
    { rango: "25-34", mujeres: 0.148, hombres: 0.033 },
    { rango: "35-44", mujeres: 0.219, hombres: 0.056 },
    { rango: "45-54", mujeres: 0.260, hombres: 0.048 },
    { rango: "55-64", mujeres: 0.132, hombres: 0.024 },
    { rango: "65+", mujeres: 0.048, hombres: 0.010 },
  ],
  ciudades: [
    { ciudad: "San Juan", pct: 0.339 },
    { ciudad: "Bayamón", pct: 0.114 },
    { ciudad: "Carolina", pct: 0.078 },
    { ciudad: "Guaynabo", pct: 0.060 },
    { ciudad: "Caguas", pct: 0.041 },
    { ciudad: "Trujillo Alto", pct: 0.031 },
    { ciudad: "Dorado", pct: 0.017 },
    { ciudad: "Ponce", pct: 0.017 },
    { ciudad: "Vega Baja", pct: 0.015 },
  ],
  paises: { puertoRico: 0.973, estadosUnidos: 0.022 },
  rangosDestacados: ["35-44", "45-54"],
  areaMetro: ["San Juan", "Bayamón", "Carolina", "Guaynabo", "Trujillo Alto"],
};

export const notaMetodologia =
  "Fuente: Meta Business Suite (Insights). Meta redondea las cifras mensuales (por ejemplo, 21.6K). 'Cuentas alcanzadas' suma los meses, así que una misma persona puede contarse en varios meses. Mayo (desde el 25) y diciembre (1–7) son meses parciales.";
