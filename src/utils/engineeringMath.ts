// Pure client-side engineering formulas for Hardware, Firmware & Edge AI

export interface TraceCalcInput {
  currentAmps: number;
  copperOz: number; // 1 oz = 35um, 2 oz = 70um
  tempRiseC: number;
  isExternal: boolean;
  lengthCm: number;
}

export interface TraceCalcResult {
  widthMm: number;
  widthMil: number;
  areaMil2: number;
  resistanceOhm: number;
  voltageDropV: number;
  powerLossW: number;
}

/** IPC-2221 trace width calculation */
export function calculatePcbTrace(input: TraceCalcInput): TraceCalcResult {
  const k = input.isExternal ? 0.048 : 0.024;
  const current = Math.max(0.01, input.currentAmps);
  const tempRise = Math.max(1, input.tempRiseC);
  const areaMil2 = Math.pow(current / (k * Math.pow(tempRise, 0.44)), 1 / 0.725);
  const thicknessMils = input.copperOz * 1.378; // 1oz ~ 1.378 mil (35um)
  const widthMil = areaMil2 / Math.max(0.1, thicknessMils);
  const widthMm = widthMil * 0.0254;

  // Copper resistivity at ~20-50C: ~1.8e-6 ohm*cm
  const areaCm2 = areaMil2 * 6.4516e-6;
  const rho = 1.72e-6 * (1 + 0.0039 * (tempRise + 5));
  const resistanceOhm = (rho * Math.max(0.1, input.lengthCm)) / Math.max(1e-9, areaCm2);
  const voltageDropV = current * resistanceOhm;
  const powerLossW = current * current * resistanceOhm;

  return {
    widthMm,
    widthMil,
    areaMil2,
    resistanceOhm,
    voltageDropV,
    powerLossW,
  };
}

const E24_BASES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

export function findNearestE24Pair(vin: number, targetVout: number): { r1Ohm: number; r2Ohm: number; actualVout: number; errorPct: number } {
  const safeVin = Math.max(0.1, vin);
  const safeTarget = Math.min(safeVin - 0.01, Math.max(0.01, targetVout));
  const decades = [1000, 10000, 100000];
  const candidates: number[] = [];
  for (const d of decades) {
    for (const b of E24_BASES) {
      candidates.push(Math.round(b * d));
    }
  }

  let best = { r1Ohm: 10000, r2Ohm: 10000, actualVout: safeVin / 2, errorPct: 100 };
  for (const r1 of candidates) {
    for (const r2 of candidates) {
      const vout = safeVin * (r2 / (r1 + r2));
      const err = (Math.abs(vout - safeTarget) / safeTarget) * 100;
      if (err < best.errorPct) {
        best = { r1Ohm: r1, r2Ohm: r2, actualVout: vout, errorPct: err };
      }
    }
  }
  return best;
}

export interface TimerCalcResult {
  prescaler: number;
  arr: number;
  actualFreqHz: number;
  errorPct: number;
}

export function solveTimerPrescaler(clockMHz: number, targetFreqHz: number, is32Bit: boolean): TimerCalcResult {
  const clk = Math.max(1, clockMHz) * 1_000_000;
  const freq = Math.max(0.1, targetFreqHz);
  const maxArr = is32Bit ? 4294967295 : 65535;
  const totalTicks = clk / freq;

  let psc = Math.floor(totalTicks / (maxArr + 1));
  if (psc > 65535) psc = 65535;
  let arr = Math.round(totalTicks / (psc + 1)) - 1;
  if (arr < 1) arr = 1;
  if (arr > maxArr) arr = maxArr;

  const actualFreqHz = clk / ((psc + 1) * (arr + 1));
  const errorPct = (Math.abs(actualFreqHz - freq) / freq) * 100;
  return { prescaler: psc, arr, actualFreqHz, errorPct };
}

export type QuantType = 'FP32' | 'FP16' | 'INT8' | 'INT4';

export interface LayerSpec {
  id: string;
  name: string;
  type: 'Conv2D' | 'DepthwiseConv2D' | 'Dense';
  inH: number;
  inW: number;
  inC: number;
  outC: number;
  kernel: number;
  stride: number;
}

export interface EdgeModelSummary {
  totalParams: number;
  weightsBytes: number;
  peakActivationBytes: number;
  tflmArenaBytes: number;
  totalMacs: number;
  estimatedLatencyMs: number;
  estimatedFps: number;
}

export function getBytesPerElement(q: QuantType): number {
  switch (q) {
    case 'FP32':
      return 4;
    case 'FP16':
      return 2;
    case 'INT8':
      return 1;
    case 'INT4':
      return 0.5;
  }
}

export function analyzeEdgeModel(
  layers: LayerSpec[],
  quant: QuantType,
  clockMHz: number,
  macsPerCycle: number,
  hasSimd: boolean
): EdgeModelSummary {
  const bpe = getBytesPerElement(quant);
  const simdBoost = quant === 'INT8' || quant === 'INT4' ? (hasSimd ? 1.0 : 0.7) : 0.25;

  let totalParams = 0;
  let peakActivationBytes = 0;
  let totalMacs = 0;

  for (const layer of layers) {
    if (layer.type === 'Dense') {
      const inFeatures = layer.inH * layer.inW * layer.inC;
      const params = inFeatures * layer.outC + layer.outC;
      const macs = inFeatures * layer.outC;
      const actBytes = (inFeatures + layer.outC) * bpe;
      totalParams += params;
      totalMacs += macs;
      peakActivationBytes = Math.max(peakActivationBytes, actBytes);
    } else if (layer.type === 'Conv2D') {
      const outH = Math.max(1, Math.floor(layer.inH / Math.max(1, layer.stride)));
      const outW = Math.max(1, Math.floor(layer.inW / Math.max(1, layer.stride)));
      const params = layer.kernel * layer.kernel * layer.inC * layer.outC + layer.outC;
      const macs = outH * outW * layer.kernel * layer.kernel * layer.inC * layer.outC;
      const actBytes = (layer.inH * layer.inW * layer.inC + outH * outW * layer.outC) * bpe;
      totalParams += params;
      totalMacs += macs;
      peakActivationBytes = Math.max(peakActivationBytes, actBytes);
    } else {
      // DepthwiseConv2D
      const outH = Math.max(1, Math.floor(layer.inH / Math.max(1, layer.stride)));
      const outW = Math.max(1, Math.floor(layer.inW / Math.max(1, layer.stride)));
      const params = layer.kernel * layer.kernel * layer.inC + layer.inC;
      const macs = outH * outW * layer.kernel * layer.kernel * layer.inC;
      const actBytes = (layer.inH * layer.inW * layer.inC + outH * outW * layer.inC) * bpe;
      totalParams += params;
      totalMacs += macs;
      peakActivationBytes = Math.max(peakActivationBytes, actBytes);
    }
  }

  const weightsBytes = Math.ceil(totalParams * bpe);
  // TFLite Micro overhead ~ 16KB + 20% alignment/scratch buffer
  const tflmArenaBytes = Math.ceil(peakActivationBytes * 1.25 + 14 * 1024);
  const effectiveMacsPerSec = clockMHz * 1_000_000 * macsPerCycle * simdBoost * 0.45;
  const estimatedLatencyMs = (totalMacs / Math.max(1, effectiveMacsPerSec)) * 1000 + 0.8;
  const estimatedFps = 1000 / Math.max(0.1, estimatedLatencyMs);

  return {
    totalParams,
    weightsBytes,
    peakActivationBytes,
    tflmArenaBytes,
    totalMacs,
    estimatedLatencyMs,
    estimatedFps,
  };
}

/** Tiny 1D Signal Classifier trained 100% in-browser (zero server) and exported to INT8 C Header */
export interface TinyNetWeights {
  w1: number[][]; // [hidden][input]
  b1: number[]; // [hidden]
  w2: number[][]; // [classes][hidden]
  b2: number[]; // [classes]
  accuracy: number;
  loss: number;
}

export function generateSyntheticVibrationDataset(samplesPerClass = 40): Array<{ x: number[]; label: number }> {
  const data: Array<{ x: number[]; label: number }> = [];
  const features = 8;
  // Deterministic pseudo-random for reproducible quick training
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296 - 0.5;
  };

  for (let i = 0; i < samplesPerClass; i++) {
    // Class 0: Normal smooth low-amplitude signal
    const x0 = Array.from({ length: features }, (_, k) => 0.15 * Math.sin(k * 0.7) + 0.12 * rand());
    data.push({ x: x0, label: 0 });

    // Class 1: Bearing fault (periodic high-frequency spikes)
    const x1 = Array.from({ length: features }, (_, k) => (k % 2 === 0 ? 0.85 : -0.65) + 0.25 * rand());
    data.push({ x: x1, label: 1 });

    // Class 2: Overload / Resonance (high sustained DC + low freq)
    const x2 = Array.from({ length: features }, () => 0.75 + 0.25 * rand());
    data.push({ x: x2, label: 2 });
  }
  return data;
}

export function trainTinyMlpInBrowser(epochs = 120, lr = 0.08): TinyNetWeights {
  const dataset = generateSyntheticVibrationDataset(36);
  const inputDim = 8;
  const hiddenDim = 6;
  const numClasses = 3;

  let seed = 1337;
  const randInit = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return (seed / 4294967296 - 0.5) * 0.6;
  };

  const w1 = Array.from({ length: hiddenDim }, () => Array.from({ length: inputDim }, randInit));
  const b1 = Array.from({ length: hiddenDim }, () => 0);
  const w2 = Array.from({ length: numClasses }, () => Array.from({ length: hiddenDim }, randInit));
  const b2 = Array.from({ length: numClasses }, () => 0);

  let finalLoss = 0;
  let finalAcc = 0;

  for (let ep = 0; ep < epochs; ep++) {
    let totalLoss = 0;
    let correct = 0;

    for (const sample of dataset) {
      // Forward hidden (ReLU)
      const z1 = new Array<number>(hiddenDim);
      const a1 = new Array<number>(hiddenDim);
      for (let h = 0; h < hiddenDim; h++) {
        let sum = b1[h];
        for (let i = 0; i < inputDim; i++) sum += w1[h][i] * sample.x[i];
        z1[h] = sum;
        a1[h] = sum > 0 ? sum : 0;
      }

      // Forward output (Softmax)
      const logits = new Array<number>(numClasses);
      let maxLogit = -Infinity;
      for (let c = 0; c < numClasses; c++) {
        let sum = b2[c];
        for (let h = 0; h < hiddenDim; h++) sum += w2[c][h] * a1[h];
        logits[c] = sum;
        if (sum > maxLogit) maxLogit = sum;
      }
      const exps = logits.map((v) => Math.exp(v - maxLogit));
      const sumExp = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sumExp);

      const pred = probs.indexOf(Math.max(...probs));
      if (pred === sample.label) correct++;
      totalLoss -= Math.log(Math.max(1e-7, probs[sample.label]));

      // Backprop
      const dLogits = probs.map((p, c) => p - (c === sample.label ? 1 : 0));
      const dA1 = new Array<number>(hiddenDim).fill(0);

      for (let c = 0; c < numClasses; c++) {
        b2[c] -= lr * dLogits[c];
        for (let h = 0; h < hiddenDim; h++) {
          dA1[h] += w2[c][h] * dLogits[c];
          w2[c][h] -= lr * dLogits[c] * a1[h];
        }
      }

      for (let h = 0; h < hiddenDim; h++) {
        if (z1[h] <= 0) continue;
        b1[h] -= lr * dA1[h];
        for (let i = 0; i < inputDim; i++) {
          w1[h][i] -= lr * dA1[h] * sample.x[i];
        }
      }
    }

    finalLoss = totalLoss / dataset.length;
    finalAcc = (correct / dataset.length) * 100;
  }

  return { w1, b1, w2, b2, accuracy: finalAcc, loss: finalLoss };
}

export function inferTinyMlp(net: TinyNetWeights, x: number[]): number[] {
  const a1 = net.w1.map((row, h) => {
    const sum = row.reduce((acc, w, i) => acc + w * (x[i] ?? 0), net.b1[h]);
    return sum > 0 ? sum : 0;
  });
  const logits = net.w2.map((row, c) => row.reduce((acc, w, h) => acc + w * a1[h], net.b2[c]));
  const maxL = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxL));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sumExp);
}

export function exportTinyMlpToInt8Header(net: TinyNetWeights): string {
  const quantizeArray = (arr: number[]) => {
    const maxAbs = Math.max(0.001, ...arr.map((v) => Math.abs(v)));
    const scale = maxAbs / 127;
    const q = arr.map((v) => Math.max(-127, Math.min(127, Math.round(v / scale))));
    return { scale, q };
  };

  const w1Flat = net.w1.flat();
  const w2Flat = net.w2.flat();
  const qW1 = quantizeArray(w1Flat);
  const qB1 = quantizeArray(net.b1);
  const qW2 = quantizeArray(w2Flat);
  const qB2 = quantizeArray(net.b2);

  return `// Auto-generated by EdgeForge Studio (100% Client-Side TinyML Exporter)
// Model: 8 -> 6 (ReLU) -> 3 (Softmax) | Browser Accuracy: ${net.accuracy.toFixed(1)}%
#ifndef TINY_EDGE_MODEL_H
#define TINY_EDGE_MODEL_H

#include <stdint.h>
#include <math.h>

#define EDGE_INPUT_DIM 8
#define EDGE_HIDDEN_DIM 6
#define EDGE_OUTPUT_DIM 3

static const float W1_SCALE = ${qW1.scale.toFixed(6)}f;
static const int8_t W1_INT8[48] = {
  ${qW1.q.join(', ')}
};

static const float B1_SCALE = ${qB1.scale.toFixed(6)}f;
static const int8_t B1_INT8[6] = { ${qB1.q.join(', ')} };

static const float W2_SCALE = ${qW2.scale.toFixed(6)}f;
static const int8_t W2_INT8[18] = {
  ${qW2.q.join(', ')}
};

static const float B2_SCALE = ${qB2.scale.toFixed(6)}f;
static const int8_t B2_INT8[3] = { ${qB2.q.join(', ')} };

static inline int edge_predict_class(const float input[EDGE_INPUT_DIM]) {
  float hidden[EDGE_HIDDEN_DIM];
  for (int h = 0; h < EDGE_HIDDEN_DIM; h++) {
    float acc = (float)B1_INT8[h] * B1_SCALE;
    for (int i = 0; i < EDGE_INPUT_DIM; i++) {
      acc += input[i] * ((float)W1_INT8[h * EDGE_INPUT_DIM + i] * W1_SCALE);
    }
    hidden[h] = acc > 0.0f ? acc : 0.0f;
  }

  int best_cls = 0;
  float best_score = -1e9f;
  for (int c = 0; c < EDGE_OUTPUT_DIM; c++) {
    float score = (float)B2_INT8[c] * B2_SCALE;
    for (int h = 0; h < EDGE_HIDDEN_DIM; h++) {
      score += hidden[h] * ((float)W2_INT8[c * EDGE_HIDDEN_DIM + h] * W2_SCALE);
    }
    if (score > best_score) {
      best_score = score;
      best_cls = c;
    }
  }
  return best_cls; // 0: Normal, 1: Bearing Fault, 2: Overload
}

#endif // TINY_EDGE_MODEL_H
`;
}

