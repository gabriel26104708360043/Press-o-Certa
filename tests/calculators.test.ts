import assert from 'node:assert/strict';
import { calculateImc, calculateWaistRisk } from '../src/lib/calculators.ts';

// Casos conferidos à mão — IMC Adulto (18 a 59 anos, OMS / Ministério da Saúde)
{
  // 50 kg, 170 cm -> 50 / (1.7^2) = 17.301... -> 17.3 (Baixo peso)
  const res = calculateImc(50, 170, 'adulto');
  assert.equal(res.imc, 17.3);
  assert.equal(res.classificacaoId, 'baixo_peso');
}
{
  // 70 kg, 175 cm -> 70 / (1.75^2) = 22.857... -> 22.9 (Eutrofia)
  const res = calculateImc(70, 175, 'adulto');
  assert.equal(res.imc, 22.9);
  assert.equal(res.classificacaoId, 'eutrofia');
}
{
  // Fronteira exata 18.5: 53.465 kg / 1.70^2 = 18.5
  const res = calculateImc(53.465, 170, 'adulto');
  assert.equal(res.imc, 18.5);
  assert.equal(res.classificacaoId, 'eutrofia');
}
{
  // Fronteira exata 25.0: 64 kg, 160 cm -> 64 / 2.56 = 25.0 (Sobrepeso)
  const res = calculateImc(64, 160, 'adulto');
  assert.equal(res.imc, 25.0);
  assert.equal(res.classificacaoId, 'sobrepeso');
}
{
  // 85 kg, 165 cm -> 85 / 2.7225 = 31.221... -> 31.2 (Obesidade grau I)
  const res = calculateImc(85, 165, 'adulto');
  assert.equal(res.imc, 31.2);
  assert.equal(res.classificacaoId, 'obesidade_1');
}
{
  // 105 kg, 170 cm -> 105 / 2.89 = 36.332... -> 36.3 (Obesidade grau II)
  const res = calculateImc(105, 170, 'adulto');
  assert.equal(res.imc, 36.3);
  assert.equal(res.classificacaoId, 'obesidade_2');
}
{
  // 120 kg, 170 cm -> 120 / 2.89 = 41.522... -> 41.5 (Obesidade grau III)
  const res = calculateImc(120, 170, 'adulto');
  assert.equal(res.imc, 41.5);
  assert.equal(res.classificacaoId, 'obesidade_3');
}

// Casos conferidos à mão — IMC Idoso (>= 60 anos, Lipschitz / SISVAN / MS)
{
  // 55 kg, 165 cm -> 55 / 2.7225 = 20.202... -> 20.2 (Baixo peso < 22.0)
  const res = calculateImc(55, 165, 'idoso');
  assert.equal(res.imc, 20.2);
  assert.equal(res.classificacaoId, 'baixo_peso_idoso');
}
{
  // Fronteira 22.0 e 27.0: 70 kg, 170 cm -> 24.2 (Adequado)
  const res = calculateImc(70, 170, 'idoso');
  assert.equal(res.imc, 24.2);
  assert.equal(res.classificacaoId, 'adequado_idoso');
}
{
  // Fronteira 27.0 exata: 69.12 kg, 160 cm -> 69.12 / 2.56 = 27.0 (Adequado)
  const res = calculateImc(69.12, 160, 'idoso');
  assert.equal(res.imc, 27.0);
  assert.equal(res.classificacaoId, 'adequado_idoso');
}
{
  // 80 kg, 165 cm -> 80 / 2.7225 = 29.384... -> 29.4 (Sobrepeso > 27.0)
  const res = calculateImc(80, 165, 'idoso');
  assert.equal(res.imc, 29.4);
  assert.equal(res.classificacaoId, 'sobrepeso_idoso');
}

// Casos conferidos à mão — Circunferência Abdominal (OMS / ABESO / MS)
{
  assert.equal(calculateWaistRisk(93.9, 'masculino').classificacaoId, 'sem_risco_m');
  assert.equal(calculateWaistRisk(94.0, 'masculino').classificacaoId, 'risco_aumentado_m');
  assert.equal(calculateWaistRisk(101.9, 'masculino').classificacaoId, 'risco_aumentado_m');
  assert.equal(calculateWaistRisk(102.0, 'masculino').classificacaoId, 'risco_muito_m');

  assert.equal(calculateWaistRisk(79.9, 'feminino').classificacaoId, 'sem_risco_f');
  assert.equal(calculateWaistRisk(80.0, 'feminino').classificacaoId, 'risco_aumentado_f');
  assert.equal(calculateWaistRisk(87.9, 'feminino').classificacaoId, 'risco_aumentado_f');
  assert.equal(calculateWaistRisk(88.0, 'feminino').classificacaoId, 'risco_muito_f');
}

// Validação de limites inválidos
assert.throws(() => calculateImc(10, 170, 'adulto'));
assert.throws(() => calculateImc(70, 50, 'adulto'));
assert.throws(() => calculateWaistRisk(25, 'feminino'));

console.log('Todos os 19 casos de teste das calculadoras passaram com exatidão.');
