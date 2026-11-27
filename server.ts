import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface UbsRecord {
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

interface UbsDataset {
  fonte: string;
  total: number;
  unidades: UbsRecord[];
}

interface MunicipioIndexEntry {
  ibge: string;
  nome: string;
  uf: string;
  regiao: string;
  total_ubs: number;
  nomeNorm: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, 'data');

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const vigitelRaw = fs.readFileSync(path.join(dataDir, 'vigitel.json'), 'utf-8');
const pnsRaw = fs.readFileSync(path.join(dataDir, 'pns.json'), 'utf-8');
const ubsDataset = JSON.parse(
  fs.readFileSync(path.join(dataDir, 'ubs.json'), 'utf-8')
) as UbsDataset;

const ubsByMunicipio = new Map<string, UbsRecord[]>();
const municipioMap = new Map<string, MunicipioIndexEntry>();

for (const ubs of ubsDataset.unidades) {
  const existingList = ubsByMunicipio.get(ubs.ibge);
  if (existingList) {
    existingList.push(ubs);
  } else {
    ubsByMunicipio.set(ubs.ibge, [ubs]);
  }

  const munEntry = municipioMap.get(ubs.ibge);
  if (munEntry) {
    munEntry.total_ubs += 1;
  } else {
    municipioMap.set(ubs.ibge, {
      ibge: ubs.ibge,
      nome: ubs.municipio,
      uf: ubs.uf,
      regiao: ubs.regiao,
      total_ubs: 1,
      nomeNorm: normalizeText(ubs.municipio),
    });
  }
}

const municipiosList = Array.from(municipioMap.values()).sort((a, b) =>
  a.nome.localeCompare(b.nome, 'pt-BR')
);

const ufsList = Array.from(new Set(municipiosList.map((m) => m.uf))).sort();

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/api/vigitel', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(vigitelRaw);
  });

  app.get('/api/pns', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(pnsRaw);
  });

  app.get('/api/municipios', (req, res) => {
    const qRaw = typeof req.query.q === 'string' ? req.query.q : '';
    const ufRaw = typeof req.query.uf === 'string' ? req.query.uf.toUpperCase().trim() : '';
    const qNorm = normalizeText(qRaw);

    let filtered = municipiosList;
    if (ufRaw && ufRaw !== 'TODAS') {
      filtered = filtered.filter((m) => m.uf === ufRaw);
    }

    if (qNorm) {
      const startsWith: MunicipioIndexEntry[] = [];
      const contains: MunicipioIndexEntry[] = [];
      for (const m of filtered) {
        if (m.nomeNorm.startsWith(qNorm)) {
          startsWith.push(m);
        } else if (m.nomeNorm.includes(qNorm) || m.ibge.startsWith(qNorm)) {
          contains.push(m);
        }
      }
      filtered = [...startsWith, ...contains];
    } else {
      filtered = [...filtered].sort((a, b) => b.total_ubs - a.total_ubs);
    }

    res.json({
      total_municipios: filtered.length,
      ufs: ufsList,
      municipios: filtered.slice(0, 60).map(({ nomeNorm: _omit, ...rest }) => rest),
    });
  });

  app.get('/api/ubs', (req, res) => {
    const ibge = typeof req.query.ibge === 'string' ? req.query.ibge.trim() : '';
    const qRaw = typeof req.query.q === 'string' ? req.query.q : '';
    const qNorm = normalizeText(qRaw);

    if (!ibge || !/^\d{7}$/.test(ibge)) {
      res.status(400).json({
        erro: 'Informe um código IBGE municipal válido de 7 dígitos.',
      });
      return;
    }

    const munInfo = municipioMap.get(ibge);
    const list = ubsByMunicipio.get(ibge) ?? [];
    const filtered = qNorm
      ? list.filter((u) => {
          const hay = normalizeText(
            `${u.nome} ${u.bairro ?? ''} ${u.logradouro} ${u.cep ?? ''} ${u.cnes}`
          );
          return hay.includes(qNorm);
        })
      : list;

    res.json({
      fonte: ubsDataset.fonte,
      municipio: munInfo
        ? {
            ibge: munInfo.ibge,
            nome: munInfo.nome,
            uf: munInfo.uf,
            regiao: munInfo.regiao,
          }
        : null,
      total_municipio: list.length,
      total_filtrado: filtered.length,
      unidades: filtered.slice(0, 150),
      truncado: filtered.length > 150,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Pressão Certa ativo em http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});
