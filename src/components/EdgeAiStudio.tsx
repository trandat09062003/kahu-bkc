import { useMemo, useState } from 'react';
import { AlertTriangle, Brain, CheckCircle2, Cpu, Download, ExternalLink, Layers, Play, Plus, Sparkles, Trash2 } from 'lucide-react';
import { GITHUB_EDGE_AI_MODELS } from '../data/componentLibrary';
import { MCU_DATABASE, McuId } from '../data/mcuDatabase';
import {
  analyzeEdgeModel,
  exportTinyMlpToInt8Header,
  inferTinyMlp,
  LayerSpec,
  QuantType,
  TinyNetWeights,
  trainTinyMlpInBrowser,
} from '../utils/engineeringMath';

type EdgeSubtab = 'modelzoo' | 'analyzer' | 'trainer';

const PRESET_MODELS: Record<string, { label: string; layers: LayerSpec[] }> = {
  kws: {
    label: 'MicroSpeech (Nhận diện giọng nói 49x40 MFCC)',
    layers: [
      { id: '1', name: 'Conv2D_1', type: 'Conv2D', inH: 49, inW: 40, inC: 1, outC: 8, kernel: 8, stride: 2 },
      { id: '2', name: 'Depthwise_2', type: 'DepthwiseConv2D', inH: 24, inW: 20, inC: 8, outC: 8, kernel: 3, stride: 2 },
      { id: '3', name: 'Dense_Out', type: 'Dense', inH: 12, inW: 10, inC: 8, outC: 4, kernel: 1, stride: 1 },
    ],
  },
  vision: {
    label: 'Person Detection (MobileNetV1-0.25 96x96)',
    layers: [
      { id: '1', name: 'Conv2D_Stem', type: 'Conv2D', inH: 96, inW: 96, inC: 1, outC: 8, kernel: 3, stride: 2 },
      { id: '2', name: 'DW_Block1', type: 'DepthwiseConv2D', inH: 48, inW: 48, inC: 8, outC: 8, kernel: 3, stride: 2 },
      { id: '3', name: 'PW_Block1', type: 'Conv2D', inH: 24, inW: 24, inC: 8, outC: 16, kernel: 1, stride: 1 },
      { id: '4', name: 'DW_Block2', type: 'DepthwiseConv2D', inH: 24, inW: 24, inC: 16, outC: 16, kernel: 3, stride: 2 },
      { id: '5', name: 'PW_Block2', type: 'Conv2D', inH: 12, inW: 12, inC: 16, outC: 32, kernel: 1, stride: 1 },
      { id: '6', name: 'Classifier', type: 'Dense', inH: 1, inW: 1, inC: 32, outC: 2, kernel: 1, stride: 1 },
    ],
  },
  anomaly: {
    label: 'Vibration Anomaly MLP (Cảm biến rung động)',
    layers: [
      { id: '1', name: 'Dense_1', type: 'Dense', inH: 1, inW: 1, inC: 32, outC: 16, kernel: 1, stride: 1 },
      { id: '2', name: 'Bottleneck', type: 'Dense', inH: 1, inW: 1, inC: 16, outC: 4, kernel: 1, stride: 1 },
      { id: '3', name: 'Dense_Out', type: 'Dense', inH: 1, inW: 1, inC: 4, outC: 3, kernel: 1, stride: 1 },
    ],
  },
};

const SIGNAL_PRESETS: Record<string, { label: string; values: number[] }> = {
  normal: { label: 'Mẫu 1: Chạy êm (Bình thường)', values: [0.02, 0.11, 0.15, 0.08, -0.05, -0.11, -0.08, 0.02] },
  fault: { label: 'Mẫu 2: Xung nhiễu cao tần (Lỗi vòng bi)', values: [0.85, -0.68, 0.89, -0.62, 0.81, -0.7, 0.86, -0.64] },
  overload: { label: 'Mẫu 3: Biên độ cao liên tục (Quá tải)', values: [0.76, 0.72, 0.81, 0.74, 0.79, 0.69, 0.77, 0.75] },
};

export function EdgeAiStudio() {
  const [subtab, setSubtab] = useState<EdgeSubtab>('modelzoo');

  // Analyzer state
  const [mcuId, setMcuId] = useState<McuId>('esp32s3');
  const [quant, setQuant] = useState<QuantType>('INT8');
  const [layers, setLayers] = useState<LayerSpec[]>(PRESET_MODELS.kws.layers);

  const mcu = MCU_DATABASE[mcuId];
  const summary = useMemo(
    () => analyzeEdgeModel(layers, quant, mcu.clockMHz, mcu.macsPerCycle, mcu.hasSimd),
    [layers, quant, mcu]
  );

  const flashPct = (summary.weightsBytes / (mcu.flashKB * 1024)) * 100;
  const sramPct = (summary.tflmArenaBytes / (mcu.sramKB * 1024)) * 100;
  const fitsMcu = flashPct < 80 && sramPct < 75;

  // In-browser Trainer state
  const [epochs, setEpochs] = useState(120);
  const [trainedNet, setTrainedNet] = useState<TinyNetWeights>(() => trainTinyMlpInBrowser(120));
  const [testSignal, setTestSignal] = useState<number[]>(SIGNAL_PRESETS.fault.values);

  const probs = useMemo(() => inferTinyMlp(trainedNet, testSignal), [trainedNet, testSignal]);
  const predClass = probs.indexOf(Math.max(...probs));
  const classLabels = ['0: Bình thường', '1: Lỗi vòng bi', '2: Quá tải'];

  const exportedHeader = useMemo(() => exportTinyMlpToInt8Header(trainedNet), [trainedNet]);

  const handleTrain = () => {
    setTrainedNet(trainTinyMlpInBrowser(epochs));
  };

  const handleDownloadHeader = () => {
    const blob = new Blob([exportedHeader], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tiny_edge_model.h';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Brain size={19} color="#38bdf8" />
            AI Biên (Edge AI / TinyML Studio) — Chạy hoàn toàn trên trình duyệt
          </h2>
          <p className="card-desc">
            Ước lượng Flash/SRAM/FPS trước khi nạp chip, huấn luyện mạng neural nhẹ ngay trên CPU trình duyệt và xuất file C header INT8.
          </p>
        </div>
        <span className="badge badge-ok">Không tốn GPU Server</span>
      </div>

      <div className="subtabs">
        <button className={`subtab ${subtab === 'modelzoo' ? 'active' : ''}`} onClick={() => setSubtab('modelzoo')}>
          <Layers size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Kho Model AI Biên BKC ({GITHUB_EDGE_AI_MODELS.length})
        </button>
        <button className={`subtab ${subtab === 'analyzer' ? 'active' : ''}`} onClick={() => setSubtab('analyzer')}>
          <Cpu size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Phân tích Flash / SRAM / Latency
        </button>
        <button className={`subtab ${subtab === 'trainer' ? 'active' : ''}`} onClick={() => setSubtab('trainer')}>
          <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Train TinyML &amp; Xuất INT8 (.h)
        </button>
      </div>

      {subtab === 'modelzoo' && (
        <div>
          <div className="badge badge-info" style={{ marginBottom: '0.9rem', borderRadius: 8, padding: '0.5rem 0.75rem' }}>
            Tổng hợp các model TinyML / ONNX / TFLite / PyTorch thực chiến đã triển khai trên ESP32, MaixCAM &amp; Raspberry Pi từ GitHub của BKC (`trandat09062003`).
          </div>
          <div className="grid-2">
            {GITHUB_EDGE_AI_MODELS.map((m) => (
              <div key={m.id} className="stat-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong className="mono" style={{ fontSize: '0.88rem', color: '#38bdf8' }}>
                      {m.name}
                    </strong>
                    <span className="badge badge-ok">{m.framework}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#fbbf24', marginTop: 4 }}>
                    Dung lượng: <strong>{m.sizeText}</strong> · Phần cứng: <strong>{m.targetHardware}</strong>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: '#cfe3ff' }}>{m.description}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <a className="btn btn-sm btn-primary" href={m.downloadUrl} target="_blank" rel="noreferrer">
                    <Download size={12} /> Tải model
                  </a>
                  <a className="btn btn-sm" href={m.repoUrl} target="_blank" rel="noreferrer">
                    Mã nguồn GitHub <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subtab === 'analyzer' && (
        <div>
          <div className="grid-3" style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label>Nạp cấu trúc mẫu</label>
              <select
                className="select"
                defaultValue="kws"
                onChange={(e) => setLayers(PRESET_MODELS[e.target.value].layers)}
              >
                {Object.entries(PRESET_MODELS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Chip AI Biên mục tiêu</label>
              <select className="select" value={mcuId} onChange={(e) => setMcuId(e.target.value as McuId)}>
                {Object.values(MCU_DATABASE).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.sramKB}KB SRAM)
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Độ chính xác lượng tử hóa (Quantization)</label>
              <select className="select" value={quant} onChange={(e) => setQuant(e.target.value as QuantType)}>
                <option value="INT8">INT8 (Khuyên dùng cho TinyML)</option>
                <option value="INT4">INT4 (Siêu nén)</option>
                <option value="FP16">FP16</option>
                <option value="FP32">FP32 (Nặng nhất)</option>
              </select>
            </div>
          </div>

          <div className="stat-grid" style={{ marginBottom: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Flash (Trọng số)</div>
              <div className="stat-value">{(summary.weightsBytes / 1024).toFixed(1)} KB</div>
              <div className="stat-sub">
                Chiếm {flashPct.toFixed(1)}% / {mcu.flashKB} KB
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">SRAM Tensor Arena</div>
              <div className="stat-value">{(summary.tflmArenaBytes / 1024).toFixed(1)} KB</div>
              <div className="stat-sub">
                Chiếm {sramPct.toFixed(1)}% / {mcu.sramKB} KB
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Khối lượng tính (MACs)</div>
              <div className="stat-value">{(summary.totalMacs / 1_000_000).toFixed(2)}M</div>
              <div className="stat-sub">{summary.totalParams.toLocaleString()} tham số</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Độ trễ ước tính</div>
              <div className="stat-value">{summary.estimatedLatencyMs.toFixed(1)} ms</div>
              <div className="stat-sub">~ {summary.estimatedFps.toFixed(1)} FPS</div>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            {fitsMcu ? (
              <span className="badge badge-ok">
                <CheckCircle2 size={14} /> Khả thi: Model vừa Flash &amp; SRAM của {mcu.name} ({mcu.hasSimd ? 'có tăng tốc SIMD' : 'chạy tuần tự'}).
              </span>
            ) : (
              <span className="badge badge-err">
                <AlertTriangle size={14} /> Quá tải bộ nhớ! Hãy chuyển sang INT8/INT4 hoặc giảm số kênh Conv2D / dùng ESP32-S3.
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: '0.88rem' }}>Chi tiết các Layer</strong>
            <button
              className="btn btn-sm"
              onClick={() =>
                setLayers((prev) => [
                  ...prev,
                  {
                    id: String(Date.now()),
                    name: `Dense_${prev.length + 1}`,
                    type: 'Dense',
                    inH: 1,
                    inW: 1,
                    inC: 16,
                    outC: 8,
                    kernel: 1,
                    stride: 1,
                  },
                ])
              }
            >
              <Plus size={14} /> Thêm Layer
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Loại</th>
                  <th>H × W × C_in</th>
                  <th>C_out</th>
                  <th>Kernel</th>
                  <th>Stride</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {layers.map((layer) => (
                  <tr key={layer.id}>
                    <td>
                      <input
                        className="input"
                        style={{ minWidth: 95 }}
                        value={layer.name}
                        onChange={(e) =>
                          setLayers((prev) => prev.map((l) => (l.id === layer.id ? { ...l, name: e.target.value } : l)))
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="select"
                        value={layer.type}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((l) => (l.id === layer.id ? { ...l, type: e.target.value as LayerSpec['type'] } : l))
                          )
                        }
                      >
                        <option value="Conv2D">Conv2D</option>
                        <option value="DepthwiseConv2D">DepthwiseConv2D</option>
                        <option value="Dense">Dense</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <input
                          type="number"
                          className="input mono"
                          style={{ width: 58 }}
                          value={layer.inH}
                          onChange={(e) =>
                            setLayers((prev) =>
                              prev.map((l) => (l.id === layer.id ? { ...l, inH: Number(e.target.value) || 1 } : l))
                            )
                          }
                        />
                        <input
                          type="number"
                          className="input mono"
                          style={{ width: 58 }}
                          value={layer.inW}
                          onChange={(e) =>
                            setLayers((prev) =>
                              prev.map((l) => (l.id === layer.id ? { ...l, inW: Number(e.target.value) || 1 } : l))
                            )
                          }
                        />
                        <input
                          type="number"
                          className="input mono"
                          style={{ width: 58 }}
                          value={layer.inC}
                          onChange={(e) =>
                            setLayers((prev) =>
                              prev.map((l) => (l.id === layer.id ? { ...l, inC: Number(e.target.value) || 1 } : l))
                            )
                          }
                        />
                      </div>
                    </td>
                    <td style={{ width: 78 }}>
                      <input
                        type="number"
                        className="input mono"
                        value={layer.outC}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((l) => (l.id === layer.id ? { ...l, outC: Number(e.target.value) || 1 } : l))
                          )
                        }
                      />
                    </td>
                    <td style={{ width: 70 }}>
                      <input
                        type="number"
                        className="input mono"
                        value={layer.kernel}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((l) => (l.id === layer.id ? { ...l, kernel: Number(e.target.value) || 1 } : l))
                          )
                        }
                      />
                    </td>
                    <td style={{ width: 70 }}>
                      <input
                        type="number"
                        className="input mono"
                        value={layer.stride}
                        onChange={(e) =>
                          setLayers((prev) =>
                            prev.map((l) => (l.id === layer.id ? { ...l, stride: Number(e.target.value) || 1 } : l))
                          )
                        }
                      />
                    </td>
                    <td>
                      <button
                        className="btn btn-sm"
                        onClick={() => setLayers((prev) => prev.filter((l) => l.id !== layer.id))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subtab === 'trainer' && (
        <div>
          <div className="grid-2" style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label>Số vòng lặp huấn luyện (Epochs trên trình duyệt)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="number"
                  className="input mono"
                  min="20"
                  max="500"
                  value={epochs}
                  onChange={(e) => setEpochs(Number(e.target.value) || 60)}
                />
                <button className="btn btn-primary" onClick={handleTrain}>
                  <Play size={14} /> Train Ngay
                </button>
              </div>
            </div>
            <div className="field">
              <label>Chọn mẫu tín hiệu rung động để test suy luận</label>
              <select
                className="select"
                defaultValue="fault"
                onChange={(e) => setTestSignal(SIGNAL_PRESETS[e.target.value].values)}
              >
                {Object.entries(SIGNAL_PRESETS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="stat-grid" style={{ marginBottom: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Độ chính xác tập Train</div>
              <div className="stat-value" style={{ color: '#22c55e' }}>
                {trainedNet.accuracy.toFixed(1)}%
              </div>
              <div className="stat-sub">Loss: {trainedNet.loss.toFixed(4)}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Kết quả dự đoán trực tiếp</div>
              <div className="stat-value" style={{ fontSize: '0.95rem' }}>
                {classLabels[predClass]}
              </div>
              <div className="stat-sub">Độ tin cậy: {(probs[predClass] * 100).toFixed(1)}%</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Kích thước INT8 xuất ra</div>
              <div className="stat-value">75 bytes</div>
              <div className="stat-sub">Chạy tốt trên mọi MCU từ 8KB Flash</div>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8rem', color: '#93a4bd', marginBottom: 6 }}>
              Điều chỉnh 8 mẫu tín hiệu đầu vào (-1.0 đến +1.0):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: 6 }}>
              {testSignal.map((val, idx) => (
                <div key={idx} className="stat-box" style={{ padding: '0.45rem' }}>
                  <div className="mono" style={{ fontSize: '0.72rem', color: '#93a4bd', textAlign: 'center' }}>
                    x[{idx}]
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="-1"
                    max="1"
                    className="input mono"
                    style={{ padding: '0.25rem', textAlign: 'center', marginTop: 4 }}
                    value={val}
                    onChange={(e) => {
                      const next = [...testSignal];
                      next[idx] = Number(e.target.value) || 0;
                      setTestSignal(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: '0.88rem' }}>Mã nguồn C Header lượng tử hóa INT8 (`tiny_edge_model.h`)</strong>
            <button className="btn btn-sm btn-primary" onClick={handleDownloadHeader}>
              <Download size={14} /> Tải tiny_edge_model.h
            </button>
          </div>

          <pre className="code-block">{exportedHeader}</pre>
        </div>
      )}
    </div>
  );
}

