export type AppTab = 'painel' | 'calculadoras' | 'onde-medir' | 'conteudo';

export type AgravoKey = 'has' | 'dm';
export type VigitelDimension = 'geral' | 'sexo' | 'faixa_etaria' | 'escolaridade';

export interface CapitalMeta {
  id: string;
  nome: string;
  uf: string;
  regiao: string;
}

export interface VigitelRecord {
  ano: number;
  local_id: string;
  dim: VigitelDimension;
  cat_id: string;
  cat_label: string;
  has: number;
  dm: number;
  n: number;
}

export interface VigitelDataset {
  fonte: string;
  url: string;
  nota_metodologica: string;
  anos: number[];
  capitais: CapitalMeta[];
  registros: VigitelRecord[];
}

export interface PnsRecord {
  agravo: 'hipertensao' | 'diabetes';
  ano: number;
  local_id: string;
  local_nome: string;
  dim: 'sexo' | 'faixa_etaria' | 'escolaridade';
  cat_label: string;
  val: number | null;
  ic_inf: number | null;
  ic_sup: number | null;
}

export interface PnsDataset {
  fonte: string;
  tabelas: string[];
  anos: number[];
  registros: PnsRecord[];
}

export interface MunicipioSummary {
  ibge: string;
  nome: string;
  uf: string;
  regiao: string;
  total_ubs: number;
}

export interface UbsRecord {
  cnes: string;
  nome: string;
  logradouro: string;
  numero: string | null;
  bairro: string | null;
  cep: string | null;
  ibge: string;
  municipio: string;
  uf: string;
  regiao: string;
  telefone: string | null;
  turno: string | null;
  situacao: string;
  lat: number | null;
  lng: number | null;
}

export interface UbsSearchResponse {
  fonte: string;
  municipio: {
    ibge: string;
    nome: string;
    uf: string;
    regiao: string;
  } | null;
  total_municipio: number;
  total_filtrado: number;
  unidades: UbsRecord[];
  truncado: boolean;
}
