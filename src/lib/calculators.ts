export type ImcAgeProfile = 'adulto' | 'idoso';
export type SexoBiologico = 'masculino' | 'feminino';
export type SeverityLevel = 'normal' | 'atencao' | 'elevado';

export interface ImcReferenceBand {
  id: string;
  label: string;
  faixaTexto: string;
  severity: SeverityLevel;
}

export interface ImcResult {
  imc: number;
  imcFormatado: string;
  perfil: ImcAgeProfile;
  classificacaoId: string;
  classificacao: string;
  severity: SeverityLevel;
  orientacao: string;
  fonte: string;
  faixas: ImcReferenceBand[];
}

export interface WaistReferenceBand {
  id: string;
  label: string;
  faixaTexto: string;
  severity: SeverityLevel;
}

export interface WaistResult {
  circunferenciaCm: number;
  sexo: SexoBiologico;
  classificacaoId: string;
  classificacao: string;
  severity: SeverityLevel;
  orientacao: string;
  fonte: string;
  faixas: WaistReferenceBand[];
}

export const IMC_ADULTO_FONTE =
  'Organização Mundial da Saúde (OMS) e Ministério da Saúde — Caderno de Atenção Básica nº 38 (Estratégias para o cuidado da pessoa com doença crônica: obesidade).';

export const IMC_IDOSO_FONTE =
  'Lipschitz (1994), adotado pelo Ministério da Saúde / SISVAN — Caderneta de Saúde da Pessoa Idosa e Caderno de Atenção Básica nº 38.';

export const CIRCUNFERENCIA_FONTE =
  'Organização Mundial da Saúde (OMS), ABESO e Ministério da Saúde — Cadernos de Atenção Básica nº 37 (Hipertensão Arterial Sistêmica) e nº 38 (Obesidade).';

export const IMC_FAIXAS_ADULTO: ImcReferenceBand[] = [
  { id: 'baixo_peso', label: 'Baixo peso', faixaTexto: '< 18,5 kg/m²', severity: 'atencao' },
  { id: 'eutrofia', label: 'Peso adequado (eutrofia)', faixaTexto: '18,5 a 24,9 kg/m²', severity: 'normal' },
  { id: 'sobrepeso', label: 'Sobrepeso', faixaTexto: '25,0 a 29,9 kg/m²', severity: 'atencao' },
  { id: 'obesidade_1', label: 'Obesidade grau I', faixaTexto: '30,0 a 34,9 kg/m²', severity: 'elevado' },
  { id: 'obesidade_2', label: 'Obesidade grau II', faixaTexto: '35,0 a 39,9 kg/m²', severity: 'elevado' },
  { id: 'obesidade_3', label: 'Obesidade grau III', faixaTexto: '≥ 40,0 kg/m²', severity: 'elevado' },
];

export const IMC_FAIXAS_IDOSO: ImcReferenceBand[] = [
  { id: 'baixo_peso_idoso', label: 'Baixo peso', faixaTexto: '< 22,0 kg/m²', severity: 'atencao' },
  { id: 'adequado_idoso', label: 'Peso adequado (eutrófico)', faixaTexto: '22,0 a 27,0 kg/m²', severity: 'normal' },
  { id: 'sobrepeso_idoso', label: 'Sobrepeso', faixaTexto: '> 27,0 kg/m²', severity: 'elevado' },
];

export const WAIST_FAIXAS_MASCULINO: WaistReferenceBand[] = [
  { id: 'sem_risco_m', label: 'Sem risco elevado adicional', faixaTexto: '< 94,0 cm', severity: 'normal' },
  { id: 'risco_aumentado_m', label: 'Risco aumentado', faixaTexto: '94,0 a 101,9 cm', severity: 'atencao' },
  { id: 'risco_muito_m', label: 'Risco muito aumentado', faixaTexto: '≥ 102,0 cm', severity: 'elevado' },
];

export const WAIST_FAIXAS_FEMININO: WaistReferenceBand[] = [
  { id: 'sem_risco_f', label: 'Sem risco elevado adicional', faixaTexto: '< 80,0 cm', severity: 'normal' },
  { id: 'risco_aumentado_f', label: 'Risco aumentado', faixaTexto: '80,0 a 87,9 cm', severity: 'atencao' },
  { id: 'risco_muito_f', label: 'Risco muito aumentado', faixaTexto: '≥ 88,0 cm', severity: 'elevado' },
];

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatPtNumber(value: number, decimals = 1): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function calculateImc(
  weightKg: number,
  heightCm: number,
  perfil: ImcAgeProfile
): ImcResult {
  if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 350) {
    throw new Error('Informe um peso válido entre 20 kg e 350 kg.');
  }
  if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 240) {
    throw new Error('Informe uma altura válida entre 100 cm e 240 cm.');
  }

  const heightM = heightCm / 100;
  const rawImc = weightKg / (heightM * heightM);
  const imc = roundOneDecimal(rawImc);
  const imcFormatado = formatPtNumber(imc, 1);

  if (perfil === 'idoso') {
    let classificacaoId = 'adequado_idoso';
    let classificacao = 'Peso adequado (eutrófico)';
    let severity: SeverityLevel = 'normal';
    let orientacao =
      'O valor está dentro da faixa de referência para pessoas com 60 anos ou mais. Mantenha acompanhamento regular na Unidade Básica de Saúde (UBS) e alimentação equilibrada.';

    if (imc < 22.0) {
      classificacaoId = 'baixo_peso_idoso';
      classificacao = 'Baixo peso';
      severity = 'atencao';
      orientacao =
        'Na pessoa idosa, valores abaixo de 22,0 kg/m² requerem atenção para prevenir perda de massa muscular (sarcopenia) e desnutrição. Converse com a equipe da UBS.';
    } else if (imc > 27.0) {
      classificacaoId = 'sobrepeso_idoso';
      classificacao = 'Sobrepeso';
      severity = 'elevado';
      orientacao =
        'Valores acima de 27,0 kg/m² estão associados a maior risco cardiometabólico. Recomenda-se avaliação individualizada na UBS, considerando composição corporal e atividade física.';
    }

    return {
      imc,
      imcFormatado,
      perfil,
      classificacaoId,
      classificacao,
      severity,
      orientacao,
      fonte: IMC_IDOSO_FONTE,
      faixas: IMC_FAIXAS_IDOSO,
    };
  }

  let classificacaoId = 'eutrofia';
  let classificacao = 'Peso adequado (eutrofia)';
  let severity: SeverityLevel = 'normal';
  let orientacao =
    'O valor encontra-se na faixa de eutrofia para adultos (18 a 59 anos). Ainda assim, é importante avaliar a circunferência abdominal e manter hábitos saudáveis.';

  if (imc < 18.5) {
    classificacaoId = 'baixo_peso';
    classificacao = 'Baixo peso';
    severity = 'atencao';
    orientacao =
      'Valores abaixo de 18,5 kg/m² podem indicar déficit nutricional ou outras condições de saúde. Procure orientação de profissional de saúde na UBS.';
  } else if (imc >= 25.0 && imc < 30.0) {
    classificacaoId = 'sobrepeso';
    classificacao = 'Sobrepeso';
    severity = 'atencao';
    orientacao =
      'O sobrepeso pode aumentar gradualmente o risco de hipertensão arterial e diabetes tipo 2. Alimentação balanceada, prática regular de atividade física e acompanhamento na UBS ajudam na prevenção.';
  } else if (imc >= 30.0 && imc < 35.0) {
    classificacaoId = 'obesidade_1';
    classificacao = 'Obesidade grau I';
    severity = 'elevado';
    orientacao =
      'Esta faixa está associada a maior risco cardiovascular e metabólico. Busque orientação na Unidade Básica de Saúde para avaliação clínica completa e plano de cuidado individualizado.';
  } else if (imc >= 35.0 && imc < 40.0) {
    classificacaoId = 'obesidade_2';
    classificacao = 'Obesidade grau II';
    severity = 'elevado';
    orientacao =
      'Faixa com risco cardiovascular e metabólico acentuado. O acompanhamento multiprofissional na rede de saúde é fundamental para cuidar da pressão arterial, glicemia e bem-estar geral.';
  } else if (imc >= 40.0) {
    classificacaoId = 'obesidade_3';
    classificacao = 'Obesidade grau III';
    severity = 'elevado';
    orientacao =
      'Faixa de maior risco para complicações cardiovasculares e metabólicas. Procure acompanhamento médico e multiprofissional contínuo na atenção básica ou especializada do SUS.';
  }

  return {
    imc,
    imcFormatado,
    perfil,
    classificacaoId,
    classificacao,
    severity,
    orientacao,
    fonte: IMC_ADULTO_FONTE,
    faixas: IMC_FAIXAS_ADULTO,
  };
}

export function calculateWaistRisk(
  circumferenceCm: number,
  sexo: SexoBiologico
): WaistResult {
  if (!Number.isFinite(circumferenceCm) || circumferenceCm < 40 || circumferenceCm > 220) {
    throw new Error('Informe uma circunferência abdominal válida entre 40 cm e 220 cm.');
  }

  const circunferenciaCm = roundOneDecimal(circumferenceCm);

  if (sexo === 'masculino') {
    let classificacaoId = 'sem_risco_m';
    let classificacao = 'Sem risco elevado adicional';
    let severity: SeverityLevel = 'normal';
    let orientacao =
      'Medida abaixo do ponto de corte de 94,0 cm para homens. Mantenha hábitos saudáveis e verificação periódica da pressão arterial.';

    if (circunferenciaCm >= 102.0) {
      classificacaoId = 'risco_muito_m';
      classificacao = 'Risco muito aumentado';
      severity = 'elevado';
      orientacao =
        'Medida igual ou superior a 102,0 cm indica maior acúmulo de gordura visceral e risco metabólico e cardiovascular muito aumentado. Recomenda-se avaliação na UBS para aferição de pressão arterial e glicemia.';
    } else if (circunferenciaCm >= 94.0) {
      classificacaoId = 'risco_aumentado_m';
      classificacao = 'Risco aumentado';
      severity = 'atencao';
      orientacao =
        'Medida entre 94,0 cm e 101,9 cm indica risco aumentado para hipertensão, diabetes tipo 2 e doenças cardiovasculares. Atividade física regular e reeducação alimentar auxiliam na redução desse risco.';
    }

    return {
      circunferenciaCm,
      sexo,
      classificacaoId,
      classificacao,
      severity,
      orientacao,
      fonte: CIRCUNFERENCIA_FONTE,
      faixas: WAIST_FAIXAS_MASCULINO,
    };
  }

  let classificacaoId = 'sem_risco_f';
  let classificacao = 'Sem risco elevado adicional';
  let severity: SeverityLevel = 'normal';
  let orientacao =
    'Medida abaixo do ponto de corte de 80,0 cm para mulheres. Mantenha hábitos saudáveis e verificação periódica da pressão arterial.';

  if (circunferenciaCm >= 88.0) {
    classificacaoId = 'risco_muito_f';
    classificacao = 'Risco muito aumentado';
    severity = 'elevado';
    orientacao =
      'Medida igual ou superior a 88,0 cm indica maior acúmulo de gordura visceral e risco metabólico e cardiovascular muito aumentado. Recomenda-se avaliação na UBS para aferição de pressão arterial e glicemia.';
  } else if (circunferenciaCm >= 80.0) {
    classificacaoId = 'risco_aumentado_f';
    classificacao = 'Risco aumentado';
    severity = 'atencao';
    orientacao =
      'Medida entre 80,0 cm e 87,9 cm indica risco aumentado para hipertensão, diabetes tipo 2 e doenças cardiovasculares. Atividade física regular e reeducação alimentar auxiliam na redução desse risco.';
  }

  return {
    circunferenciaCm,
    sexo,
    classificacaoId,
    classificacao,
    severity,
    orientacao,
    fonte: CIRCUNFERENCIA_FONTE,
    faixas: WAIST_FAIXAS_FEMININO,
  };
}
