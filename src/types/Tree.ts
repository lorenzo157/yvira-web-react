import { Coordinate } from "./Location/Coordinate";

export enum WindExposure {
  EXPUESTO = "expuesto",
  PARCIALMENTE_EXPUESTO = "parcialmente expuesto",
  PROTEGIDO = "protegido",
  TUNEL_DE_VIENTO = "tunel de viento",
}

export enum VigorType {
  EXCELENTE = "excelente",
  NORMAL = "normal",
  POBRE = "pobre",
}

export enum CanopyDensityType {
  ESCASA = "escasa",
  NORMAL = "normal",
  DENSA = "densa",
}

export enum GrowthSpaceType {
  SIN_CAZUELA = "sin cazuela",
  CAZUELA_IGUAL_1_A_2_M2 = "cazuela = 1 - 2 m2",
  CAZUELA_MENOR_A_2_M2 = "cazuela > 2 m2",
  VEREDA_JARDIN = "vereda jardín",
}

export enum TreeValueType {
  HISTORICO = "historico",
  MONUMENTAL = "monumental",
  SINGULAR = "singular",
  NOTABLE = "notable",
  PLAZA_O_PARQUE_ORNAMENTAL = "plaza/parque (ornamental)",
  RECLAMO = "reclamo",
}

export interface Defect {
  defectName: string;
  defectValue: number;
  textDefectValue: string;
  branches: number;
}

export enum StreetMaterialityType {
  TIERRA = "tierra",
  MEJORADO_PETROLEO = "mejorado petroleo",
  ASFALTO = "asfalto",
  CONCRETO = "concreto",
  CORDON_CUNETA = "cordon cuneta",
}

export interface DefectDto {
  defectName: string;
  defectValue: number;
  textDefectValue: string;
  branches: number | null;
}

export class Tree {
  // No opcionales, para de vista rapida de datos de arbol, sin detalles
  idTree: number;
  latitude: number;
  longitude: number;
  address: string;
  datetime: Date;
  risk?: number | null;

  // Sirven para vista en detalle
  idNeighborhood?: number;
  neighborhoodName?: string;
  isDead?: boolean;
  isMissing?: boolean;
  height?: number;
  perimeter?: number;
  dch?: number;
  vigor?: string;
  treesInTheBlock?: number;
  useUnderTheTree?: string;
  frequencyUse?: number;
  potentialDamage?: number;
  isMovable?: boolean;
  isRestrictable?: boolean;
  exposedRoots?: boolean;
  windExposure?: string;
  canopyDensity?: string;
  growthSpace?: string;
  treeValue?: string;
  streetMateriality?: string;
  conflictsNames?: string[];
  defects?: Defect[];
  diseasesNames?: string[];
  interventionsNames?: string[];
  pestsNames?: string[];
  treeInfoCollectionTime?: number;
  treeTypeName?: string;
  gender?: string;
  species?: string;
  scientificName?: string;
  color?: string;
  pathPhoto?: string;
  defectDto?: DefectDto[];
  cityBlock?: number;
  incline?: number;
  coordinate?: Coordinate;

  constructor() {
    this.idTree = 0;
    this.latitude = 0;
    this.longitude = 0;
    this.address = "";
    this.datetime = new Date();
    this.treeTypeName = "";
    this.conflictsNames = [];
    this.diseasesNames = [];
    this.interventionsNames = [];
    this.pestsNames = [];
    this.pathPhoto = "";
  }
}
