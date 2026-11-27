export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-display text-sm font-semibold text-slate-900">
              Pressão Certa — Educação e Vigilância em Saúde Pública
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Conteúdo estritamente educativo e orientativo. Os resultados e indicadores
              apresentados não constituem diagnóstico médico, não substituem consulta ou avaliação
              por profissional de saúde e não recomendam medicamentos ou doses.
            </p>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Fontes oficiais utilizadas</p>
            <p>Vigitel Brasil 2006–2024 · DAENT/SVSA/Ministério da Saúde</p>
            <p>Pesquisa Nacional de Saúde (PNS 2013 e 2019) · IBGE / API SIDRA</p>
            <p>Cadastro Nacional de Estabelecimentos de Saúde (CNES) · Dados Abertos SUS</p>
            <p>Referências clínicas · OMS, ABESO e Cadernos de Atenção Básica MS (nº 36, 37 e 38)</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
