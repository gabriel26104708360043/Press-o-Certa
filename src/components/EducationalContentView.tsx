import { useState } from 'react';
import { AlertTriangle, Check, HeartPulse, PhoneCall, ShieldAlert } from 'lucide-react';

const BP_PREP_STEPS = [
  {
    id: 'repouso',
    titulo: 'Repouso prévio de 3 a 5 minutos',
    detalhe: 'Permanecer sentado em ambiente calmo antes de iniciar a aferição.',
  },
  {
    id: 'bexiga',
    titulo: 'Esvaziar a bexiga antes de medir',
    detalhe: 'A bexiga cheia pode elevar temporariamente os valores de pressão.',
  },
  {
    id: 'restricoes',
    titulo: 'Evitar estímulos nos últimos 30 minutos',
    detalhe: 'Não praticar exercícios físicos, não fumar e não ingerir café ou bebidas alcoólicas antes da medida.',
  },
  {
    id: 'silencio',
    titulo: 'Não conversar durante a medição',
    detalhe: 'Manter silêncio e evitar movimentar o braço enquanto o aparelho insufla.',
  },
  {
    id: 'postura',
    titulo: 'Postura sentada adequada',
    detalhe: 'Costas apoiadas na cadeira, pernas descruzadas e pés inteiramente apoiados no chão.',
  },
  {
    id: 'braco',
    titulo: 'Braço apoiado na altura do coração',
    detalhe: 'Braço livre de roupas apertadas, com a palma da mão voltada para cima e manguito 2 a 3 cm acima da dobra do cotovelo.',
  },
];

export function EducationalContentView() {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = BP_PREP_STEPS.filter((s) => checkedSteps[s.id]).length;

  return (
    <section aria-labelledby="conteudo-heading" className="space-y-10">
      <div className="space-y-3">
        <h1
          id="conteudo-heading"
          className="max-w-3xl text-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Orientações oficiais de autocuidado e sinais de alerta
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Material educativo baseado nos Cadernos de Atenção Básica do Ministério da Saúde (nº 36 e
          nº 37) e nas Diretrizes Brasileiras de Hipertensão Arterial. Este conteúdo não substitui
          avaliação profissional nem indica medicamentos ou doses.
        </p>
      </div>

      {/* Seção 1: Como medir a pressão em casa */}
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                01. Como medir a pressão arterial em casa
              </h2>
              <span className="font-mono text-xs text-teal-800 tabular-nums">
                {completedCount}/{BP_PREP_STEPS.length} etapas conferidas
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              Utilize preferencialmente aparelho automático de braço validado e com manguito de
              tamanho adequado à circunferência do seu braço. Marque os passos abaixo antes da
              medição:
            </p>

            <ul className="space-y-2.5">
              {BP_PREP_STEPS.map((step) => {
                const checked = Boolean(checkedSteps[step.id]);
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      aria-pressed={checked}
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                        checked
                          ? 'border-teal-300 bg-teal-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{step.titulo}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                          {step.detalhe}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="text-xs leading-relaxed text-slate-500">
              Fonte: Ministério da Saúde — Caderno de Atenção Básica nº 37 (Estratégias para o
              cuidado da pessoa com doença crônica: hipertensão arterial sistêmica) e Diretrizes
              Brasileiras de Hipertensão Arterial (SBC/SBH).
            </p>
          </div>

          {/* Diagrama educativo vetorial de postura correta */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-800">
                Posicionamento recomendado durante a aferição
              </h3>
              <p className="text-xs text-slate-600">
                Conferência visual da postura e da altura do manguito em relação ao coração.
              </p>
            </div>

            <div className="my-4 flex items-center justify-center">
              <svg
                viewBox="0 0 320 250"
                className="h-auto w-full max-w-[300px]"
                role="img"
                aria-label="Diagrama educativo mostrando pessoa sentada com costas apoiadas, pés no chão, pernas descruzadas, braço apoiado na mesa na altura do coração e manguito acima do cotovelo"
              >
                {/* Chão */}
                <line x1="20" y1="225" x2="300" y2="225" stroke="#94A3B8" strokeWidth="2" />
                {/* Cadeira */}
                <path
                  d="M72 88 L72 162 L138 162 M80 162 L80 225 M132 162 L132 225"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Mesa */}
                <path
                  d="M172 132 L284 132 M268 132 L268 225"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Pessoa sentada */}
                <circle cx="102" cy="54" r="16" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
                {/* Tronco apoiado */}
                <path
                  d="M95 72 L92 146 L146 148 L152 218"
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Pés no chão */}
                <line x1="148" y1="220" x2="172" y2="220" stroke="#0F766E" strokeWidth="7" strokeLinecap="round" />
                {/* Braço apoiado na mesa na altura do coração */}
                <path
                  d="M104 88 L138 122 L205 122"
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Manguito no braço */}
                <rect x="115" y="96" width="24" height="16" rx="3" transform="rotate(42 127 104)" fill="#0F172A" />
                {/* Linha nível do coração */}
                <line
                  x1="92"
                  y1="104"
                  x2="256"
                  y2="104"
                  stroke="#DC2626"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <circle cx="100" cy="104" r="4" fill="#DC2626" />
                {/* Aparelho na mesa */}
                <rect x="220" y="106" width="32" height="24" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                <rect x="225" y="111" width="22" height="10" rx="2" fill="#E2E8F0" />

                {/* Rótulos limpos */}
                <text x="190" y="96" fontSize="10" fontWeight="600" fill="#B91C1C">
                  Altura do coração
                </text>
                <text x="20" y="122" fontSize="10" fill="#334155">
                  Costas
                </text>
                <text x="20" y="134" fontSize="10" fill="#334155">
                  apoiadas
                </text>
                <text x="174" y="216" fontSize="10" fill="#334155">
                  Pés no chão e pernas descruzadas
                </text>
              </svg>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Se medir mais de uma vez, aguarde ao menos 1 minuto entre as aferições e registre os
              valores para apresentar à equipe de saúde da UBS.
            </p>
          </div>
        </div>
      </article>

      {/* Seção 2: Sinais de alerta */}
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                02. Sinais de alerta: quando procurar atendimento imediato
              </h2>
              <p className="text-xs text-slate-600">
                Reconhecer sinais de gravidade permite acionar rapidamente o atendimento de urgência
                e emergência.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-900">
              <PhoneCall className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              Emergência: ligue SAMU 192 ou procure UPA / Pronto-Socorro
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Crise Hipertensiva */}
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/40 p-5">
              <div className="flex items-center gap-2 text-rose-900">
                <ShieldAlert className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  Sinais de alerta na pressão muito alta (Crise Hipertensiva)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                Elevações acentuadas da pressão arterial (como valores iguais ou maiores que{' '}
                <span className="font-mono font-semibold tabular-nums">180 × 120 mmHg</span>) podem
                indicar emergência hipertensiva quando acompanhadas de sintomas de comprometimento
                de órgãos:
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-800">
                <li>Dor forte, aperto ou queimação no peito (podendo irradiar para braço ou costas).</li>
                <li>Falta de ar intensa ou dificuldade súbita para respirar.</li>
                <li>Fraqueza, formigamento ou paralisia súbita em um lado do corpo ou rosto.</li>
                <li>Dificuldade repentina para falar, entender ou perda/borramento súbito da visão.</li>
                <li>Dor de cabeça súbita e muito intensa, tontura forte ou confusão mental.</li>
              </ul>
              <p className="pt-1 text-xs font-medium text-rose-900">
                Conduta orientativa: não se automedique e procure atendimento médico de emergência
                imediatamente.
              </p>
            </div>

            {/* Hipoglicemia */}
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-5">
              <div className="flex items-center gap-2 text-amber-950">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  Sinais de alerta na queda de açúcar no sangue (Hipoglicemia)
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                Caracterizada geralmente por glicemia abaixo de{' '}
                <span className="font-mono font-semibold tabular-nums">70 mg/dL</span> em pessoas
                com diabetes. Os sinais iniciais incluem tremores, suor frio, palpitações, fome
                súbita, fraqueza e tontura.
              </p>
              <p className="text-xs font-semibold text-amber-950">
                Sinais de gravidade que exigem socorro imediato (SAMU 192 / Pronto-Socorro):
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-800">
                <li>Confusão mental intensa, desorientação ou fala arrastada.</li>
                <li>Sonolência extrema, dificuldade para despertar ou desmaio (perda de consciência).</li>
                <li>Crises convulsivas.</li>
                <li>Incapacidade de engolir com segurança (nunca oferecer líquidos ou alimentos a pessoa inconsciente).</li>
              </ul>
              <p className="pt-1 text-xs font-medium text-amber-950">
                Em quadros leves com a pessoa consciente e orientada, siga o plano de ação
                previamente combinado com sua equipe de saúde e monitore a glicemia.
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Fontes: Ministério da Saúde — Cadernos de Atenção Básica nº 36 (Diabetes Mellitus) e nº
            37 (Hipertensão Arterial Sistêmica); Protocolos de Suporte Básico e Avançado do SAMU 192.
          </p>
        </div>
      </article>

      {/* Seção 3: Importância de manter o tratamento */}
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <HeartPulse className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              03. Importância de manter o tratamento contínuo
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Condições frequentemente silenciosas
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Tanto a hipertensão arterial quanto o diabetes costumam evoluir sem sintomas
                evidentes por longos períodos. A ausência de dor ou mal-estar não significa que a
                pressão ou a glicemia estejam controladas.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Não interromper por conta própria
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                A suspensão repentina de cuidados ou medicamentos prescritos pelo profissional de
                saúde pode provocar elevação rebote da pressão arterial ou descompensação glicêmica.
                Qualquer ajuste deve ser avaliado em consulta.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Acompanhamento longitudinal na UBS
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                O acompanhamento periódico na Atenção Primária à Saúde previne complicações graves,
                como infarto, acidente vascular cerebral (AVC), doença renal crônica e alterações na
                visão, unindo alimentação adequada, atividade física e cuidado clínico.
              </p>
            </div>
          </div>

          <p className="border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
            Fonte: Ministério da Saúde — Linha de Cuidado do Adulto com Hipertensão Arterial
            Sistêmica / Diabetes Mellitus e Cadernos de Atenção Básica nº 36 e nº 37.
          </p>
        </div>
      </article>
    </section>
  );
}
