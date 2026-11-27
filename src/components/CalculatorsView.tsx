import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  CIRCUNFERENCIA_FONTE,
  IMC_ADULTO_FONTE,
  IMC_FAIXAS_ADULTO,
  IMC_FAIXAS_IDOSO,
  IMC_IDOSO_FONTE,
  WAIST_FAIXAS_FEMININO,
  WAIST_FAIXAS_MASCULINO,
  calculateImc,
  calculateWaistRisk,
  formatPtNumber,
  type ImcAgeProfile,
  type SeverityLevel,
  type SexoBiologico,
} from '../lib/calculators';

function severityBadgeStyle(severity: SeverityLevel): string {
  switch (severity) {
    case 'normal':
      return 'border-emerald-200 bg-emerald-50 text-emerald-900';
    case 'atencao':
      return 'border-amber-200 bg-amber-50 text-amber-900';
    case 'elevado':
      return 'border-rose-200 bg-rose-50 text-rose-900';
  }
}

function severityIcon(severity: SeverityLevel) {
  switch (severity) {
    case 'normal':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />;
    case 'atencao':
      return <Info className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />;
    case 'elevado':
      return <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />;
  }
}

export function CalculatorsView() {
  // Estado 100% efêmero em memória — nunca persistido ou enviado ao servidor
  const [pesoInput, setPesoInput] = useState<string>('');
  const [alturaInput, setAlturaInput] = useState<string>('');
  const [perfilImc, setPerfilImc] = useState<ImcAgeProfile>('adulto');

  const [sexoWaist, setSexoWaist] = useState<SexoBiologico>('feminino');
  const [cinturaInput, setCinturaInput] = useState<string>('');

  const imcEval = useMemo(() => {
    const peso = Number(pesoInput.replace(',', '.'));
    const altura = Number(alturaInput.replace(',', '.'));
    if (!pesoInput.trim() || !alturaInput.trim()) {
      return { status: 'idle' as const };
    }
    try {
      const result = calculateImc(peso, altura, perfilImc);
      return { status: 'ok' as const, result };
    } catch (err) {
      return {
        status: 'error' as const,
        message: err instanceof Error ? err.message : 'Verifique os valores informados.',
      };
    }
  }, [pesoInput, alturaInput, perfilImc]);

  const waistEval = useMemo(() => {
    if (!cinturaInput.trim()) {
      return { status: 'idle' as const };
    }
    const medida = Number(cinturaInput.replace(',', '.'));
    try {
      const result = calculateWaistRisk(medida, sexoWaist);
      return { status: 'ok' as const, result };
    } catch (err) {
      return {
        status: 'error' as const,
        message: err instanceof Error ? err.message : 'Verifique a medida informada.',
      };
    }
  }, [cinturaInput, sexoWaist]);

  const activeImcFaixas = perfilImc === 'adulto' ? IMC_FAIXAS_ADULTO : IMC_FAIXAS_IDOSO;
  const activeImcFonte = perfilImc === 'adulto' ? IMC_ADULTO_FONTE : IMC_IDOSO_FONTE;
  const activeWaistFaixas =
    sexoWaist === 'masculino' ? WAIST_FAIXAS_MASCULINO : WAIST_FAIXAS_FEMININO;

  return (
    <section aria-labelledby="calc-heading" className="space-y-8">
      <div className="space-y-3">
        <h1
          id="calc-heading"
          className="max-w-3xl text-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Calculadoras educativas de indicadores antropométricos
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Avalie referências de Índice de Massa Corporal (IMC) e circunferência abdominal com base
          nos pontos de corte adotados pelo Ministério da Saúde e pela Organização Mundial da Saúde.
        </p>

        <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-950 sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-800" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">
              Cálculo local e caráter estritamente educativo
            </p>
            <p className="text-teal-900">
              Todos os cálculos acontecem exclusivamente no seu navegador. Nenhum valor digitado é
              enviado ao servidor, salvo no dispositivo ou usado para histórico pessoal. Os
              resultados são orientativos, não constituem diagnóstico e não indicam medicamentos ou
              doses.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        {/* Calculadora 1: IMC */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  01. Índice de Massa Corporal (IMC)
                </h2>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Fórmula: IMC = peso (kg) / altura (m)²
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPesoInput('');
                  setAlturaInput('');
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-700">
                  Critério por faixa etária
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPerfilImc('adulto')}
                    className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      perfilImc === 'adulto'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Adulto (18 a 59 anos)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerfilImc('idoso')}
                    className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      perfilImc === 'idoso'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Idoso (60 anos ou mais)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-700">
                    Peso (kg)
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={20}
                    max={350}
                    step="0.1"
                    placeholder="Ex.: 72,5"
                    value={pesoInput}
                    onChange={(e) => setPesoInput(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-700">
                    Altura (cm)
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={100}
                    max={240}
                    step="0.5"
                    placeholder="Ex.: 170"
                    value={alturaInput}
                    onChange={(e) => setAlturaInput(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  />
                </label>
              </div>
            </div>

            {imcEval.status === 'idle' && (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                Preencha peso em quilogramas e altura em centímetros para visualizar a faixa de
                referência educativa correspondente.
              </div>
            )}

            {imcEval.status === 'error' && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                {imcEval.message}
              </div>
            )}

            {imcEval.status === 'ok' && (
              <div
                className={`space-y-2 rounded-lg border p-4 ${severityBadgeStyle(
                  imcEval.result.severity
                )}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {severityIcon(imcEval.result.severity)}
                    <span className="text-sm font-semibold">
                      {imcEval.result.classificacao}
                    </span>
                  </div>
                  <span className="font-mono text-xl font-semibold tabular-nums">
                    {imcEval.result.imcFormatado} kg/m²
                  </span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{imcEval.result.orientacao}</p>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-semibold text-slate-800">
                Faixas de referência ({perfilImc === 'adulto' ? 'Adultos 18–59 anos' : 'Idosos ≥ 60 anos'})
              </h3>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-medium">Classificação</th>
                      <th className="px-3 py-2 text-right font-medium">Intervalo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeImcFaixas.map((band) => {
                      const isCurrent =
                        imcEval.status === 'ok' && imcEval.result.classificacaoId === band.id;
                      return (
                        <tr
                          key={band.id}
                          className={isCurrent ? 'bg-teal-50/70 font-semibold text-slate-900' : 'text-slate-700'}
                        >
                          <td className="px-3 py-2">{band.label}</td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {band.faixaTexto}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
            Fonte oficial: {activeImcFonte}
          </p>
        </article>

        {/* Calculadora 2: Circunferência Abdominal */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  02. Circunferência Abdominal
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Indicador de acúmulo de gordura visceral e risco cardiometabólico
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCinturaInput('')}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-700">
                  Referência biológica utilizada na tabela oficial
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setSexoWaist('feminino')}
                    className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      sexoWaist === 'feminino'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Feminino
                  </button>
                  <button
                    type="button"
                    onClick={() => setSexoWaist('masculino')}
                    className={`min-h-[40px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      sexoWaist === 'masculino'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Masculino
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-700">
                  Circunferência abdominal (cm)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={40}
                  max={220}
                  step="0.5"
                  placeholder="Ex.: 88,5"
                  value={cinturaInput}
                  onChange={(e) => setCinturaInput(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
              </label>
            </div>

            {waistEval.status === 'idle' && (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                Informe a medida em centímetros para consultar a faixa de risco metabólico associada.
              </div>
            )}

            {waistEval.status === 'error' && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                {waistEval.message}
              </div>
            )}

            {waistEval.status === 'ok' && (
              <div
                className={`space-y-2 rounded-lg border p-4 ${severityBadgeStyle(
                  waistEval.result.severity
                )}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {severityIcon(waistEval.result.severity)}
                    <span className="text-sm font-semibold">
                      {waistEval.result.classificacao}
                    </span>
                  </div>
                  <span className="font-mono text-xl font-semibold tabular-nums">
                    {formatPtNumber(waistEval.result.circunferenciaCm, 1)} cm
                  </span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{waistEval.result.orientacao}</p>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
              <p className="font-semibold text-slate-900">Como medir corretamente (protocolo OMS/MS)</p>
              <p className="mt-1">
                Em pé, abdômen relaxado, passe uma fita métrica inextensível no ponto médio entre a
                borda inferior da última costela e a crista ilíaca (osso lateral do quadril), mantendo
                a fita horizontal e realizando a leitura ao final de uma expiração normal, sem
                comprimir a pele.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-800">
                Faixas de referência ({sexoWaist === 'masculino' ? 'Homens' : 'Mulheres'})
              </h3>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-medium">Classificação de risco</th>
                      <th className="px-3 py-2 text-right font-medium">Medida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeWaistFaixas.map((band) => {
                      const isCurrent =
                        waistEval.status === 'ok' && waistEval.result.classificacaoId === band.id;
                      return (
                        <tr
                          key={band.id}
                          className={isCurrent ? 'bg-teal-50/70 font-semibold text-slate-900' : 'text-slate-700'}
                        >
                          <td className="px-3 py-2">{band.label}</td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {band.faixaTexto}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
            Fonte oficial: {CIRCUNFERENCIA_FONTE}
          </p>
        </article>
      </div>
    </section>
  );
}
