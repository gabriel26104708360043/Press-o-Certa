import { useEffect, useState } from 'react';
import { Building2, Clock, Copy, Check, ExternalLink, MapPin, Phone, Search } from 'lucide-react';
import type { MunicipioSummary, UbsSearchResponse } from '../types/health';

const QUICK_CAPITAIS: { ibge: string; label: string }[] = [
  { ibge: '3550308', label: 'São Paulo (SP)' },
  { ibge: '3304557', label: 'Rio de Janeiro (RJ)' },
  { ibge: '3106200', label: 'Belo Horizonte (MG)' },
  { ibge: '2927408', label: 'Salvador (BA)' },
  { ibge: '5300108', label: 'Brasília (DF)' },
  { ibge: '2611606', label: 'Recife (PE)' },
  { ibge: '4314902', label: 'Porto Alegre (RS)' },
  { ibge: '1302603', label: 'Manaus (AM)' },
];

function formatCep(cep: string | null): string {
  if (!cep) return 'Não informado';
  const digits = cep.replace(/\D/g, '');
  if (digits.length === 8) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return cep;
}

export function UbsLocatorView() {
  const [ufFilter, setUfFilter] = useState<string>('TODAS');
  const [ufs, setUfs] = useState<string[]>([]);
  const [munQuery, setMunQuery] = useState<string>('');
  const [municipios, setMunicipios] = useState<MunicipioSummary[]>([]);
  const [loadingMuns, setLoadingMuns] = useState<boolean>(true);
  const [munsError, setMunsError] = useState<string | null>(null);

  const [selectedIbge, setSelectedIbge] = useState<string>('3550308');
  const [unitFilter, setUnitFilter] = useState<string>('');
  const [ubsData, setUbsData] = useState<UbsSearchResponse | null>(null);
  const [loadingUbs, setLoadingUbs] = useState<boolean>(true);
  const [ubsError, setUbsError] = useState<string | null>(null);
  const [copiedCnes, setCopiedCnes] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingMuns(true);
      setMunsError(null);
      try {
        const params = new URLSearchParams();
        if (munQuery.trim()) params.set('q', munQuery.trim());
        if (ufFilter !== 'TODAS') params.set('uf', ufFilter);
        const res = await fetch(`/api/municipios?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Falha ao consultar lista de municípios.');
        const json = (await res.json()) as {
          ufs: string[];
          municipios: MunicipioSummary[];
        };
        setUfs(json.ufs);
        setMunicipios(json.municipios);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setMunsError('Não foi possível carregar os municípios no momento.');
        }
      } finally {
        setLoadingMuns(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [munQuery, ufFilter]);

  useEffect(() => {
    if (!selectedIbge) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingUbs(true);
      setUbsError(null);
      try {
        const params = new URLSearchParams({ ibge: selectedIbge });
        if (unitFilter.trim()) params.set('q', unitFilter.trim());
        const res = await fetch(`/api/ubs?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Falha ao consultar unidades básicas.');
        const json = (await res.json()) as UbsSearchResponse;
        setUbsData(json);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setUbsError('Erro ao carregar as Unidades Básicas de Saúde do município.');
        }
      } finally {
        setLoadingUbs(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedIbge, unitFilter]);

  const handleCopyAddress = async (cnes: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCnes(cnes);
      setTimeout(() => setCopiedCnes((curr) => (curr === cnes ? null : curr)), 2000);
    } catch {
      // Clipboard indisponível em contextos restritos; ignorar silenciosamente
    }
  };

  return (
    <section aria-labelledby="ubs-heading" className="space-y-8">
      <div className="space-y-3">
        <h1
          id="ubs-heading"
          className="max-w-3xl text-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Onde medir: Unidades Básicas de Saúde (UBS) por município
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Consulte endereços, bairros, CEPs e coordenadas cadastradas de Unidades Básicas de Saúde
          ativas no Cadastro Nacional de Estabelecimentos de Saúde (CNES / Dados Abertos SUS).
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Fonte: CNES / Ministério da Saúde</span>
          <span aria-hidden="true">·</span>
          <span>Abrangência: todos os municípios brasileiros cadastrados</span>
          <span aria-hidden="true">·</span>
          <span>Aferição de pressão e acompanhamento na Atenção Primária do SUS</span>
        </div>
      </div>

      {/* Barra de seleção de município */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <label className="block md:col-span-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">Estado (UF)</span>
            <select
              value={ufFilter}
              onChange={(e) => setUfFilter(e.target.value)}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              <option value="TODAS">Todas as UFs</option>
              {ufs.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </label>

          <label className="block md:col-span-5">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Buscar município pelo nome ou código IBGE
            </span>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Ex.: Campinas, Niterói, Recife..."
                value={munQuery}
                onChange={(e) => setMunQuery(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </label>

          <label className="block md:col-span-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Selecionar município correspondente
            </span>
            <select
              value={selectedIbge}
              onChange={(e) => {
                setSelectedIbge(e.target.value);
                setUnitFilter('');
              }}
              disabled={loadingMuns && municipios.length === 0}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15 disabled:bg-slate-100"
            >
              {municipios.length === 0 ? (
                <option value="">Nenhum município encontrado</option>
              ) : (
                municipios.map((m) => (
                  <option key={m.ibge} value={m.ibge}>
                    {m.nome} ({m.uf}) — {m.total_ubs} UBS
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        {munsError && <p className="text-xs text-rose-700">{munsError}</p>}

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-500">Atalhos de capitais:</span>
          {QUICK_CAPITAIS.map((cap) => {
            const active = selectedIbge === cap.ibge;
            return (
              <button
                key={cap.ibge}
                type="button"
                onClick={() => {
                  setSelectedIbge(cap.ibge);
                  setMunQuery('');
                  setUfFilter('TODAS');
                  setUnitFilter('');
                }}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cap.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de UBSs do município selecionado */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {ubsData?.municipio
                ? `${ubsData.municipio.nome} (${ubsData.municipio.uf})`
                : 'Unidades cadastradas'}
            </h2>
            {ubsData && (
              <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                {ubsData.total_filtrado} unidade(s) exibida(s) de {ubsData.total_municipio} ativas no
                município
                {ubsData.municipio ? ` · Região ${ubsData.municipio.regiao}` : ''}
                {ubsData.municipio ? ` · IBGE ${ubsData.municipio.ibge}` : ''}
              </p>
            )}
          </div>

          <label className="block w-full sm:w-80">
            <span className="sr-only">Filtrar por nome da UBS, bairro, endereço ou CEP</span>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Filtrar por bairro, nome da UBS ou CEP..."
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </label>
        </div>

        {loadingUbs && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {!loadingUbs && ubsError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
            {ubsError}
          </div>
        )}

        {!loadingUbs && !ubsError && ubsData && ubsData.unidades.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Building2 className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Nenhuma unidade encontrada para esse filtro
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Tente limpar o termo de busca por bairro/nome ou selecionar outro município.
            </p>
            {unitFilter && (
              <button
                type="button"
                onClick={() => setUnitFilter('')}
                className="mt-4 cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Limpar filtro interno
              </button>
            )}
          </div>
        )}

        {!loadingUbs && !ubsError && ubsData && ubsData.unidades.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ubsData.unidades.map((ubs) => {
                const enderecoLinha = [
                  ubs.logradouro || 'Endereço não informado no CNES',
                  ubs.numero ? `nº ${ubs.numero}` : null,
                ]
                  .filter(Boolean)
                  .join(', ');
                const fullCopy = `${ubs.nome} — ${enderecoLinha}${
                  ubs.bairro ? `, ${ubs.bairro}` : ''
                }, ${ubs.municipio}/${ubs.uf}${ubs.cep ? ` — CEP ${formatCep(ubs.cep)}` : ''}`;

                return (
                  <article
                    key={ubs.cnes}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-semibold text-slate-900 sm:text-base">
                            {ubs.nome}
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                            CNES {ubs.cnes} · Situação: {ubs.situacao}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-700">
                        <p className="flex items-start gap-2">
                          <MapPin
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700"
                            aria-hidden="true"
                          />
                          <span>
                            {enderecoLinha}
                            {ubs.bairro ? ` · Bairro: ${ubs.bairro}` : ' · Bairro não informado'}
                            {` · CEP: ${formatCep(ubs.cep)}`}
                          </span>
                        </p>

                        {ubs.telefone && (
                          <p className="flex items-center gap-2 font-mono tabular-nums">
                            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            <span>{ubs.telefone}</span>
                          </p>
                        )}

                        {ubs.turno && (
                          <p className="flex items-start gap-2 text-slate-600">
                            <Clock
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{ubs.turno}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(ubs.cnes, fullCopy)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700 hover:text-slate-950"
                      >
                        {copiedCnes === ubs.cnes ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                            Endereço copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                            Copiar endereço
                          </>
                        )}
                      </button>

                      {ubs.lat !== null && ubs.lng !== null ? (
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${ubs.lat}&mlon=${ubs.lng}#map=16/${ubs.lat}/${ubs.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal-800 hover:text-teal-950 hover:underline"
                        >
                          <span className="font-mono tabular-nums">
                            {ubs.lat.toFixed(4)}, {ubs.lng.toFixed(4)}
                          </span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Coordenadas ausentes no CNES</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {ubsData.truncado && (
              <p className="text-center text-xs text-slate-500">
                Mostrando as primeiras 150 unidades correspondentes. Use o filtro por bairro ou nome
                para refinar a busca no município.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
