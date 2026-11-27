import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import type {
  AgravoKey,
  PnsDataset,
  VigitelDataset,
  VigitelDimension,
  VigitelRecord,
} from '../types/health';

const DIMENSION_LABELS: Record<Exclude<VigitelDimension, 'geral'>, string> = {
  sexo: 'Sexo',
  faixa_etaria: 'Faixa etária',
  escolaridade: 'Escolaridade',
};

const AGRAVO_LABELS: Record<AgravoKey, string> = {
  has: 'Hipertensão arterial',
  dm: 'Diabetes mellitus',
};

const SERIES_PALETTE = [
  '#0F766E',
  '#B91C1C',
  '#0369A1',
  '#B45309',
  '#4338CA',
  '#475569',
];

function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function formatPp(value: number): string {
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} p.p.`;
}

export function EpidemiologyPanel() {
  const [vigitel, setVigitel] = useState<VigitelDataset | null>(null);
  const [pns, setPns] = useState<PnsDataset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedLocal, setSelectedLocal] = useState<string>('BR_CAPITAIS');
  const [selectedAno, setSelectedAno] = useState<number>(2024);
  const [agravo, setAgravo] = useState<AgravoKey>('has');
  const [dimension, setDimension] = useState<Exclude<VigitelDimension, 'geral'>>('faixa_etaria');
  const [trendMode, setTrendMode] = useState<'local_vs_br' | 'by_dimension'>('by_dimension');
  const [rankingCatId, setRankingCatId] = useState<string>('total');
  const [rankingSort, setRankingSort] = useState<'desc' | 'asc' | 'alpha'>('desc');
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const [showPnsSection, setShowPnsSection] = useState<boolean>(false);
  const [pnsYear, setPnsYear] = useState<number>(2019);

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [vRes, pRes] = await Promise.all([fetch('/api/vigitel'), fetch('/api/pns')]);
        if (!vRes.ok || !pRes.ok) {
          throw new Error('Falha ao carregar os dados epidemiológicos.');
        }
        const [vJson, pJson] = (await Promise.all([
          vRes.json(),
          pRes.json(),
        ])) as [VigitelDataset, PnsDataset];
        if (!active) return;
        setVigitel(vJson);
        setPns(pJson);
        if (vJson.anos.length > 0) {
          setSelectedAno(vJson.anos[vJson.anos.length - 1]);
        }
      } catch {
        if (active) {
          setError('Não foi possível carregar os conjuntos de dados Vigitel e PNS.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  // Reset category filter in ranking when dimension changes
  useEffect(() => {
    setRankingCatId('total');
  }, [dimension]);

  const indexMap = useMemo(() => {
    const map = new Map<string, VigitelRecord>();
    if (!vigitel) return map;
    for (const rec of vigitel.registros) {
      map.set(`${rec.ano}|${rec.local_id}|${rec.dim}|${rec.cat_id}`, rec);
    }
    return map;
  }, [vigitel]);

  const selectedCapitalMeta = useMemo(() => {
    return vigitel?.capitais.find((c) => c.id === selectedLocal) ?? null;
  }, [vigitel, selectedLocal]);

  const currentGeneral = indexMap.get(`${selectedAno}|${selectedLocal}|geral|total`);
  const nationalGeneral = indexMap.get(`${selectedAno}|BR_CAPITAIS|geral|total`);
  const firstYearGeneral = indexMap.get(`2006|${selectedLocal}|geral|total`);

  // Profile rows for selected capital, year, and dimension
  const profileRows = useMemo(() => {
    if (!vigitel) return [];
    return vigitel.registros.filter(
      (r) => r.ano === selectedAno && r.local_id === selectedLocal && r.dim === dimension
    );
  }, [vigitel, selectedAno, selectedLocal, dimension]);

  // Difference highlight between highest and lowest group in selected dimension
  const groupGap = useMemo(() => {
    if (profileRows.length < 2) return null;
    const sorted = [...profileRows].sort((a, b) => a[agravo] - b[agravo]);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const diffPp = Number((max[agravo] - min[agravo]).toFixed(1));
    const ratio = min[agravo] > 0 ? max[agravo] / min[agravo] : null;
    return { min, max, diffPp, ratio };
  }, [profileRows, agravo]);

  // Historical trend series (2006..2024, gap at 2022)
  const allYearsAxis = useMemo(() => {
    const years: number[] = [];
    for (let y = 2006; y <= 2024; y++) years.push(y);
    return years;
  }, []);

  const trendSeries = useMemo(() => {
    if (!vigitel) return [];
    if (trendMode === 'local_vs_br') {
      const list = [
        {
          id: selectedLocal,
          label: selectedCapitalMeta?.nome ?? 'Localidade',
          color: '#0F766E',
          points: allYearsAxis.map((y) => ({
            ano: y,
            val: indexMap.get(`${y}|${selectedLocal}|geral|total`)?.[agravo] ?? null,
            n: indexMap.get(`${y}|${selectedLocal}|geral|total`)?.n ?? null,
          })),
        },
      ];
      if (selectedLocal !== 'BR_CAPITAIS') {
        list.push({
          id: 'BR_CAPITAIS',
          label: 'Total das 27 Capitais',
          color: '#64748B',
          points: allYearsAxis.map((y) => ({
            ano: y,
            val: indexMap.get(`${y}|BR_CAPITAIS|geral|total`)?.[agravo] ?? null,
            n: indexMap.get(`${y}|BR_CAPITAIS|geral|total`)?.n ?? null,
          })),
        });
      }
      return list;
    }

    // By dimension categories
    const cats = profileRows.map((r) => ({ id: r.cat_id, label: r.cat_label }));
    return cats.map((cat, idx) => ({
      id: cat.id,
      label: cat.label,
      color: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      points: allYearsAxis.map((y) => {
        const rec = indexMap.get(`${y}|${selectedLocal}|${dimension}|${cat.id}`);
        return {
          ano: y,
          val: rec ? rec[agravo] : null,
          n: rec ? rec.n : null,
        };
      }),
    }));
  }, [
    vigitel,
    trendMode,
    selectedLocal,
    selectedCapitalMeta,
    allYearsAxis,
    indexMap,
    agravo,
    profileRows,
    dimension,
  ]);

  const maxChartY = useMemo(() => {
    let maxVal = 0;
    for (const s of trendSeries) {
      for (const p of s.points) {
        if (p.val !== null && p.val > maxVal) maxVal = p.val;
      }
    }
    return Math.max(20, Math.ceil((maxVal + 5) / 10) * 10);
  }, [trendSeries]);

  // Ranking across all 27 capitals
  const capitalsRanking = useMemo(() => {
    if (!vigitel) return [];
    const dimToUse = rankingCatId === 'total' ? 'geral' : dimension;
    const catToUse = rankingCatId === 'total' ? 'total' : rankingCatId;

    const list = vigitel.capitais
      .filter((c) => c.id !== 'BR_CAPITAIS')
      .map((c) => {
        const rec = indexMap.get(`${selectedAno}|${c.id}|${dimToUse}|${catToUse}`);
        return {
          ...c,
          has: rec?.has ?? 0,
          dm: rec?.dm ?? 0,
          n: rec?.n ?? 0,
          value: rec ? rec[agravo] : 0,
        };
      });

    if (rankingSort === 'alpha') {
      return list.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    }
    if (rankingSort === 'asc') {
      return list.sort((a, b) => a.value - b.value);
    }
    return list.sort((a, b) => b.value - a.value);
  }, [vigitel, rankingCatId, dimension, selectedAno, indexMap, agravo, rankingSort]);

  const capitalSpread = useMemo(() => {
    if (capitalsRanking.length < 2) return null;
    const byVal = [...capitalsRanking].sort((a, b) => a.value - b.value);
    const min = byVal[0];
    const max = byVal[byVal.length - 1];
    return {
      min,
      max,
      diffPp: Number((max.value - min.value).toFixed(1)),
    };
  }, [capitalsRanking]);

  // PNS complementary comparison for selected capital (or Brasil)
  const pnsRows = useMemo(() => {
    if (!pns) return [];
    const pnsAgravo = agravo === 'has' ? 'hipertensao' : 'diabetes';
    const pnsLocId = selectedLocal === 'BR_CAPITAIS' ? 'BR' : selectedLocal;
    return pns.registros.filter(
      (r) => r.agravo === pnsAgravo && r.ano === pnsYear && r.local_id === pnsLocId && r.dim === dimension
    );
  }, [pns, agravo, pnsYear, selectedLocal, dimension]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !vigitel) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
        {error ?? 'Dados não disponíveis.'}
      </div>
    );
  }

  // SVG chart dimensions
  const svgW = 820;
  const svgH = 290;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const xForIndex = (idx: number) => padL + (idx / (allYearsAxis.length - 1)) * plotW;
  const yForVal = (v: number) => padT + plotH - (v / maxChartY) * plotH;

  const activeHoverYear = hoverYear ?? selectedAno;
  const activeHoverIdx = allYearsAxis.indexOf(activeHoverYear);

  const deltaVsFirstHas =
    currentGeneral && firstYearGeneral
      ? Number((currentGeneral.has - firstYearGeneral.has).toFixed(1))
      : null;
  const deltaVsFirstDm =
    currentGeneral && firstYearGeneral
      ? Number((currentGeneral.dm - firstYearGeneral.dm).toFixed(1))
      : null;

  return (
    <section aria-labelledby="painel-heading" className="space-y-8">
      {/* Cabeçalho da página */}
      <div className="space-y-3">
        <h1
          id="painel-heading"
          className="max-w-3xl text-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Vigilância epidemiológica: hipertensão e diabetes nas capitais brasileiras
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Prevalência de diagnóstico médico autorreferido em adultos (18 anos ou mais), com recorte
          por capital, sexo, faixa etária e escolaridade ao longo da série histórica oficial.
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Fonte primária: {vigitel.fonte}</span>
          <span aria-hidden="true">·</span>
          <span>Ponderação pós-estratificação (pesorake2025)</span>
          <span aria-hidden="true">·</span>
          <span>Fonte complementar: PNS/IBGE (2013 e 2019)</span>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <label className="block md:col-span-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Localidade (Capital ou Total)
            </span>
            <select
              value={selectedLocal}
              onChange={(e) => setSelectedLocal(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              {vigitel.capitais.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id === 'BR_CAPITAIS' ? c.nome : `${c.nome} (${c.uf})`}
                </option>
              ))}
            </select>
          </label>

          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">Ano de referência</span>
            <select
              value={selectedAno}
              onChange={(e) => setSelectedAno(Number(e.target.value))}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              {[...vigitel.anos].reverse().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>

          <div className="md:col-span-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">Agravo</span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAgravo('has')}
                className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  agravo === 'has'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hipertensão
              </button>
              <button
                type="button"
                onClick={() => setAgravo('dm')}
                className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  agravo === 'dm'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Diabetes
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Perfil de comparação
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
              {(['sexo', 'faixa_etaria', 'escolaridade'] as const).map((dim) => (
                <button
                  key={dim}
                  type="button"
                  onClick={() => setDimension(dim)}
                  className={`min-h-[34px] cursor-pointer whitespace-nowrap truncate rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    dimension === dim
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {dim === 'faixa_etaria' ? 'Idade' : DIMENSION_LABELS[dim]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip + Destaque de Diferença entre Grupos */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3">
          <p className="text-xs font-medium text-slate-500">
            Hipertensão arterial · {selectedAno}
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {formatPct(currentGeneral?.has)}
          </p>
          <div className="mt-2 space-y-1 text-xs text-slate-600 tabular-nums">
            {selectedLocal !== 'BR_CAPITAIS' && nationalGeneral && (
              <p>Média 27 capitais: {formatPct(nationalGeneral.has)}</p>
            )}
            {deltaVsFirstHas !== null && (
              <p className="inline-flex items-center gap-1">
                {deltaVsFirstHas >= 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                )}
                <span>
                  {deltaVsFirstHas >= 0 ? '+' : ''}
                  {formatPp(deltaVsFirstHas)} desde 2006
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3">
          <p className="text-xs font-medium text-slate-500">
            Diabetes mellitus · {selectedAno}
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {formatPct(currentGeneral?.dm)}
          </p>
          <div className="mt-2 space-y-1 text-xs text-slate-600 tabular-nums">
            {selectedLocal !== 'BR_CAPITAIS' && nationalGeneral && (
              <p>Média 27 capitais: {formatPct(nationalGeneral.dm)}</p>
            )}
            {deltaVsFirstDm !== null && (
              <p className="inline-flex items-center gap-1">
                {deltaVsFirstDm >= 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                )}
                <span>
                  {deltaVsFirstDm >= 0 ? '+' : ''}
                  {formatPp(deltaVsFirstDm)} desde 2006
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Destaque explícito da diferença entre grupos */}
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-5 lg:col-span-6">
          <p className="text-xs font-semibold text-teal-900">
            Diferença entre grupos — {AGRAVO_LABELS[agravo]} por {DIMENSION_LABELS[dimension]} (
            {selectedCapitalMeta?.nome}, {selectedAno})
          </p>
          {groupGap ? (
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatPp(groupGap.diffPp)}
                </span>
                {groupGap.ratio !== null && (
                  <span className="font-mono text-xs font-medium text-teal-900 tabular-nums">
                    ({groupGap.ratio.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}× entre os extremos)
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-slate-700 tabular-nums">
                Maior prevalência em <strong className="text-slate-900">{groupGap.max.cat_label}</strong> (
                {formatPct(groupGap.max[agravo])}) em comparação a{' '}
                <strong className="text-slate-900">{groupGap.min.cat_label}</strong> (
                {formatPct(groupGap.min[agravo])}).
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              Selecione uma dimensão para calcular a diferença entre estratos.
            </p>
          )}
        </div>
      </div>

      {/* Gráfico 1: Série Histórica (2006–2024) */}
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg">
              Série histórica (2006–2024) — {AGRAVO_LABELS[agravo]} em{' '}
              {selectedCapitalMeta?.nome}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sem coleta em 2022 (linha tracejada). A partir de 2023, inclusão de telefones celulares
              além de linhas fixas.
            </p>
          </div>

          <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTrendMode('by_dimension')}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                trendMode === 'by_dimension'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Por {DIMENSION_LABELS[dimension].toLowerCase()}
            </button>
            <button
              type="button"
              onClick={() => setTrendMode('local_vs_br')}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                trendMode === 'local_vs_br'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Total vs. 27 Capitais
            </button>
          </div>
        </div>

        {/* Legenda limpa */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {trendSeries.map((s) => {
            const hoverPt = s.points.find((p) => p.ano === activeHoverYear);
            return (
              <div key={s.id} className="flex items-center gap-2 text-slate-700">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}:</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPct(hoverPt?.val)}
                </span>
              </div>
            );
          })}
          <span className="ml-auto font-mono text-xs text-slate-500 tabular-nums">
            Ano em foco: {activeHoverYear === 2022 ? '2022 (sem coleta)' : activeHoverYear}
          </span>
        </div>

        {/* SVG Chart */}
        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full min-w-[620px]"
            role="img"
            aria-label={`Série histórica de ${AGRAVO_LABELS[agravo]} em ${selectedCapitalMeta?.nome} de 2006 a 2024`}
            onMouseLeave={() => setHoverYear(null)}
          >
            {/* Gridlines horizontais */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const val = Math.round(maxChartY * t);
              const y = yForVal(val);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748B"
                    className="font-mono"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* Faixa vertical 2022 (sem coleta) e transição 2023 */}
            <rect
              x={xForIndex(allYearsAxis.indexOf(2022)) - 12}
              y={padT}
              width={24}
              height={plotH}
              fill="#F1F5F9"
            />
            <line
              x1={xForIndex(allYearsAxis.indexOf(2023)) - 10}
              y1={padT}
              x2={xForIndex(allYearsAxis.indexOf(2023)) - 10}
              y2={padT + plotH}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x={xForIndex(allYearsAxis.indexOf(2022))}
              y={padT + 12}
              textAnchor="middle"
              fontSize="9.5"
              fill="#64748B"
            >
              2022 s/ coleta
            </text>

            {/* Linha guia do ano em foco */}
            {activeHoverIdx >= 0 && (
              <line
                x1={xForIndex(activeHoverIdx)}
                y1={padT}
                x2={xForIndex(activeHoverIdx)}
                y2={padT + plotH}
                stroke="#0F766E"
                strokeOpacity="0.25"
                strokeWidth="1.5"
              />
            )}

            {/* Séries */}
            {trendSeries.map((s) => {
              // Split segments: <= 2021 solid, 2021->2023 dashed, >= 2023 solid
              const pre2022 = s.points
                .map((p, i) => ({ ...p, i }))
                .filter((p) => p.ano <= 2021 && p.val !== null);
              const post2022 = s.points
                .map((p, i) => ({ ...p, i }))
                .filter((p) => p.ano >= 2023 && p.val !== null);

              const p2021 = pre2022[pre2022.length - 1];
              const p2023 = post2022[0];

              const pathPre = pre2022
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForIndex(p.i)} ${yForVal(p.val!)}`)
                .join(' ');
              const pathPost = post2022
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForIndex(p.i)} ${yForVal(p.val!)}`)
                .join(' ');

              return (
                <g key={s.id}>
                  {pathPre && (
                    <path
                      d={pathPre}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {p2021 && p2023 && (
                    <line
                      x1={xForIndex(p2021.i)}
                      y1={yForVal(p2021.val!)}
                      x2={xForIndex(p2023.i)}
                      y2={yForVal(p2023.val!)}
                      stroke={s.color}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      strokeOpacity="0.65"
                    />
                  )}
                  {pathPost && (
                    <path
                      d={pathPost}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {s.points.map((p, i) =>
                    p.val !== null ? (
                      <circle
                        key={p.ano}
                        cx={xForIndex(i)}
                        cy={yForVal(p.val)}
                        r={p.ano === activeHoverYear ? 5 : 3}
                        fill={p.ano === activeHoverYear ? '#FFFFFF' : s.color}
                        stroke={s.color}
                        strokeWidth={p.ano === activeHoverYear ? 2.5 : 1.5}
                      />
                    ) : null
                  )}
                </g>
              );
            })}

            {/* Eixo X anos + alvos de hover */}
            {allYearsAxis.map((yr, i) => {
              const showLabel = yr % 2 === 0 || yr === 2023 || yr === 2024;
              const colW = plotW / (allYearsAxis.length - 1);
              return (
                <g key={yr}>
                  {showLabel && (
                    <text
                      x={xForIndex(i)}
                      y={svgH - 10}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill={yr === activeHoverYear ? '#0F766E' : '#64748B'}
                      fontWeight={yr === activeHoverYear ? '700' : '400'}
                      className="font-mono"
                    >
                      {yr}
                    </text>
                  )}
                  <rect
                    x={xForIndex(i) - colW / 2}
                    y={padT}
                    width={colW}
                    height={plotH + 24}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverYear(yr)}
                    onClick={() => {
                      if (yr !== 2022) setSelectedAno(yr);
                    }}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </article>

      {/* Grid 2 colunas: Perfil Sociodemográfico + Ranking das 27 Capitais */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Perfil Sociodemográfico */}
        <article className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Comparação por {DIMENSION_LABELS[dimension].toLowerCase()} ({selectedAno})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {selectedCapitalMeta?.nome} · {AGRAVO_LABELS[agravo]}
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {profileRows.map((row) => {
              const val = row[agravo];
              const maxBar = Math.max(...profileRows.map((r) => r[agravo]), 1);
              const widthPct = Math.max(4, (val / maxBar) * 100);
              const isMax = groupGap && row.cat_id === groupGap.max.cat_id;
              const isMin = groupGap && row.cat_id === groupGap.min.cat_id;

              return (
                <div key={row.cat_id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800">
                      {row.cat_label}
                      {isMax && (
                        <span className="ml-2 text-[11px] font-semibold text-rose-700">
                          (Maior)
                        </span>
                      )}
                      {isMin && (
                        <span className="ml-2 text-[11px] font-semibold text-emerald-700">
                          (Menor)
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatPct(val)}{' '}
                      <span className="font-normal text-slate-400">
                        (n={row.n.toLocaleString('pt-BR')})
                      </span>
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isMax ? 'bg-rose-600' : isMin ? 'bg-teal-600' : 'bg-slate-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {currentGeneral && (
            <p className="mt-6 border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
              Referência geral da localidade em {selectedAno}:{' '}
              <strong className="text-slate-700">{formatPct(currentGeneral[agravo])}</strong> (amostra
              total n={currentGeneral.n.toLocaleString('pt-BR')}).
            </p>
          )}
        </article>

        {/* Ranking entre as 27 Capitais */}
        <article className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Comparação entre as 27 capitais ({selectedAno})
              </h2>
              {capitalSpread && (
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  Amplitude entre capitais: {formatPp(capitalSpread.diffPp)} (
                  {capitalSpread.max.nome}: {formatPct(capitalSpread.max.value)} vs.{' '}
                  {capitalSpread.min.nome}: {formatPct(capitalSpread.min.value)})
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filtrar ranking por estrato"
                value={rankingCatId}
                onChange={(e) => setRankingCatId(e.target.value)}
                className="min-h-[34px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-teal-700 focus:outline-none"
              >
                <option value="total">População adulta total</option>
                {profileRows.map((r) => (
                  <option key={r.cat_id} value={r.cat_id}>
                    {DIMENSION_LABELS[dimension]}: {r.cat_label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Ordenar capitais"
                value={rankingSort}
                onChange={(e) => setRankingSort(e.target.value as 'desc' | 'asc' | 'alpha')}
                className="min-h-[34px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-teal-700 focus:outline-none"
              >
                <option value="desc">Maior para menor</option>
                <option value="asc">Menor para maior</option>
                <option value="alpha">Ordem alfabética</option>
              </select>
            </div>
          </div>

          <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto pr-1">
            {capitalsRanking.map((cap, idx) => {
              const isSelected = cap.id === selectedLocal;
              const maxVal = Math.max(...capitalsRanking.map((c) => c.value), 1);
              const barPct = Math.max(2, (cap.value / maxVal) * 100);

              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setSelectedLocal(cap.id)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-teal-50 ring-1 ring-teal-300'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="w-5 shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="w-36 shrink-0 truncate font-medium text-slate-800">
                    {cap.nome} ({cap.uf})
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        isSelected
                          ? 'bg-teal-700'
                          : agravo === 'has'
                          ? 'bg-rose-500/80'
                          : 'bg-amber-600/80'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatPct(cap.value)}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      {/* Fonte Complementar: PNS / IBGE (2013 e 2019) */}
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Fonte complementar: Pesquisa Nacional de Saúde (PNS — IBGE/SIDRA)
            </h2>
            <p className="text-xs text-slate-600">
              Inquérito domiciliar presencial (edições 2013 e 2019) com intervalos de confiança de
              95%.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPnsSection((prev) => !prev)}
            className="cursor-pointer self-start whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {showPnsSection ? 'Ocultar dados da PNS' : 'Consultar dados da PNS (2013 e 2019)'}
          </button>
        </div>

        {showPnsSection && pns && (
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <span>
                  Nota metodológica: a PNS utiliza categorias de faixa etária e nível de instrução
                  próprias, distintas das faixas do Vigitel. Os valores exibidos referem-se a{' '}
                  <strong>
                    {selectedLocal === 'BR_CAPITAIS' ? 'Brasil (total nacional)' : selectedCapitalMeta?.nome}
                  </strong>{' '}
                  para <strong>{AGRAVO_LABELS[agravo]}</strong>.
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {[2013, 2019].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setPnsYear(yr)}
                    className={`cursor-pointer rounded-md px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                      pnsYear === yr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            {pnsRows.length === 0 ? (
              <p className="text-xs text-slate-500">
                Sem registros disponíveis na PNS para este recorte.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">
                        Categoria ({DIMENSION_LABELS[dimension]})
                      </th>
                      <th className="px-4 py-2.5 text-right font-medium">Prevalência</th>
                      <th className="px-4 py-2.5 text-right font-medium">IC 95%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pnsRows.map((row) => (
                      <tr key={`${row.ano}-${row.cat_label}`} className="text-slate-800">
                        <td className="px-4 py-2.5 font-medium">{row.cat_label}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                          {formatPct(row.val)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-slate-500 tabular-nums">
                          {formatPct(row.ic_inf)} – {formatPct(row.ic_sup)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </article>
    </section>
  );
}
