import { useMemo, useState } from 'react';
import { AlertTriangle, BatteryCharging, Cpu, Gauge, Plus, Ruler, Trash2, Zap } from 'lucide-react';
import { MCU_DATABASE, McuId } from '../data/mcuDatabase';
import { calculatePcbTrace, findNearestE24Pair } from '../utils/engineeringMath';

type HardwareSubtab = 'trace' | 'divider' | 'power' | 'pinout';

interface PowerConsumer {
  id: string;
  name: string;
  currentMa: number;
  dutyPct: number;
}

const DEFAULT_CONSUMERS: PowerConsumer[] = [
  { id: '1', name: 'MCU Active (xử lý & đọc cảm biến)', currentMa: 45, dutyPct: 8 },
  { id: '2', name: 'MCU Deep Sleep', currentMa: 0.05, dutyPct: 90 },
  { id: '3', name: 'WiFi / LoRa truyền gói tin', currentMa: 180, dutyPct: 2 },
];

export function HardwareStudio() {
  const [subtab, setSubtab] = useState<HardwareSubtab>('trace');

  // PCB Trace state
  const [currentAmps, setCurrentAmps] = useState(2.5);
  const [copperOz, setCopperOz] = useState(1);
  const [tempRiseC, setTempRiseC] = useState(15);
  const [isExternal, setIsExternal] = useState(true);
  const [lengthCm, setLengthCm] = useState(5);

  const traceResult = useMemo(
    () => calculatePcbTrace({ currentAmps, copperOz, tempRiseC, isExternal, lengthCm }),
    [currentAmps, copperOz, tempRiseC, isExternal, lengthCm]
  );

  // Voltage divider state
  const [vin, setVin] = useState(12);
  const [targetVout, setTargetVout] = useState(3.0);
  const [adcBits, setAdcBits] = useState(12);
  const [vref, setVref] = useState(3.3);

  const e24Match = useMemo(() => findNearestE24Pair(vin, targetVout), [vin, targetVout]);
  const adcMax = Math.pow(2, adcBits) - 1;
  const adcRaw = Math.min(adcMax, Math.max(0, Math.round((e24Match.actualVout / Math.max(0.1, vref)) * adcMax)));

  // Power budget state
  const [batteryMah, setBatteryMah] = useState(2200);
  const [consumers, setConsumers] = useState<PowerConsumer[]>(DEFAULT_CONSUMERS);

  const totalDuty = consumers.reduce((acc, c) => acc + c.dutyPct, 0);
  const avgCurrentMa = consumers.reduce((acc, c) => acc + (c.currentMa * c.dutyPct) / 100, 0);
  const batteryHours = avgCurrentMa > 0 ? (batteryMah * 0.85) / avgCurrentMa : 0; // 85% usable capacity
  const batteryDays = batteryHours / 24;

  // Pinout state
  const [selectedMcu, setSelectedMcu] = useState<McuId>('esp32');
  const [capFilter, setCapFilter] = useState<string>('ALL');
  const mcu = MCU_DATABASE[selectedMcu];

  const filteredPins = mcu.pins.filter((p) => capFilter === 'ALL' || p.capabilities.includes(capFilter as never));

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Cpu size={19} color="#38bdf8" />
            Thiết kế Phần cứng & Kiểm tra Mạch (100% Client-Side)
          </h2>
          <p className="card-desc">
            Tính độ rộng đường mạch chuẩn IPC-2221, ghép điện trở E24 cho ADC, ước lượng pin IoT và kiểm tra xung đột chân MCU.
          </p>
        </div>
        <span className="badge badge-ok">0đ Server Compute</span>
      </div>

      <div className="subtabs">
        <button className={`subtab ${subtab === 'trace' ? 'active' : ''}`} onClick={() => setSubtab('trace')}>
          <Ruler size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Độ rộng dây PCB (IPC-2221)
        </button>
        <button className={`subtab ${subtab === 'divider' ? 'active' : ''}`} onClick={() => setSubtab('divider')}>
          <Gauge size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Cầu phân áp & ADC (E24)
        </button>
        <button className={`subtab ${subtab === 'power' ? 'active' : ''}`} onClick={() => setSubtab('power')}>
          <BatteryCharging size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Power Budget & Pin IoT
        </button>
        <button className={`subtab ${subtab === 'pinout' ? 'active' : ''}`} onClick={() => setSubtab('pinout')}>
          <Zap size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Pinout & Xung đột MCU
        </button>
      </div>

      {subtab === 'trace' && (
        <div>
          <div className="grid-3">
            <div className="field">
              <label>Dòng điện tối đa (Ampe)</label>
              <input
                type="number"
                className="input mono"
                step="0.1"
                min="0.05"
                value={currentAmps}
                onChange={(e) => setCurrentAmps(Number(e.target.value) || 0.1)}
              />
            </div>
            <div className="field">
              <label>Độ dày đồng (oz/ft²)</label>
              <select className="select" value={copperOz} onChange={(e) => setCopperOz(Number(e.target.value))}>
                <option value={0.5}>0.5 oz (17.5 µm)</option>
                <option value={1}>1 oz (35 µm — Phổ biến nhất)</option>
                <option value={2}>2 oz (70 µm — Mạch công suất)</option>
              </select>
            </div>
            <div className="field">
              <label>Độ tăng nhiệt cho phép ΔT (°C)</label>
              <input
                type="number"
                className="input mono"
                min="1"
                max="80"
                value={tempRiseC}
                onChange={(e) => setTempRiseC(Number(e.target.value) || 10)}
              />
            </div>
            <div className="field">
              <label>Vị trí lớp mạch</label>
              <select className="select" value={isExternal ? 'ext' : 'int'} onChange={(e) => setIsExternal(e.target.value === 'ext')}>
                <option value="ext">Lớp ngoài (Top / Bottom Layer)</option>
                <option value="int">Lớp trong (Inner Layer - PCB 4+ lớp)</option>
              </select>
            </div>
            <div className="field">
              <label>Chiều dài đường mạch (cm)</label>
              <input
                type="number"
                className="input mono"
                step="0.5"
                min="0.5"
                value={lengthCm}
                onChange={(e) => setLengthCm(Number(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="stat-grid" style={{ marginTop: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Độ rộng tối thiểu</div>
              <div className="stat-value">{traceResult.widthMm.toFixed(2)} mm</div>
              <div className="stat-sub">{traceResult.widthMil.toFixed(1)} mil</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Điện trở đường dây</div>
              <div className="stat-value">{(traceResult.resistanceOhm * 1000).toFixed(1)} mΩ</div>
              <div className="stat-sub">Tiết diện {traceResult.areaMil2.toFixed(0)} mil²</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Sụt áp trên mạch</div>
              <div className="stat-value">{(traceResult.voltageDropV * 1000).toFixed(1)} mV</div>
              <div className="stat-sub">Tổn hao nhiệt {traceResult.powerLossW.toFixed(3)} W</div>
            </div>
          </div>

          <div style={{ marginTop: '1rem', padding: '0.8rem', borderRadius: 10, background: '#0d131f', border: '1px solid #243247' }}>
            <div style={{ fontSize: '0.8rem', color: '#93a4bd', marginBottom: 6 }}>
              Minh họa tỷ lệ độ rộng đường mạch (gợi ý thiết kế an toàn +20%: {(traceResult.widthMm * 1.2).toFixed(2)} mm)
            </div>
            <div
              style={{
                height: Math.min(44, Math.max(4, traceResult.widthMm * 6)),
                background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                borderRadius: 4,
                transition: 'height 0.15s ease',
              }}
            />
            {tempRiseC > 25 && (
              <div className="badge badge-warn" style={{ marginTop: 8 }}>
                <AlertTriangle size={13} /> ΔT &gt; 25°C: nên tăng đồng lên 2oz hoặc phủ Polygon Pour để tản nhiệt.
              </div>
            )}
          </div>
        </div>
      )}

      {subtab === 'divider' && (
        <div>
          <div className="grid-2">
            <div className="field">
              <label>Điện áp đầu vào Vin (V)</label>
              <input type="number" className="input mono" step="0.1" value={vin} onChange={(e) => setVin(Number(e.target.value) || 0.1)} />
            </div>
            <div className="field">
              <label>Điện áp mong muốn Vout (V)</label>
              <input
                type="number"
                className="input mono"
                step="0.05"
                value={targetVout}
                onChange={(e) => setTargetVout(Number(e.target.value) || 0.1)}
              />
            </div>
            <div className="field">
              <label>Độ phân giải ADC MCU</label>
              <select className="select" value={adcBits} onChange={(e) => setAdcBits(Number(e.target.value))}>
                <option value={10}>10-bit (Arduino Uno/Nano)</option>
                <option value={12}>12-bit (ESP32 / STM32 / RP2040)</option>
                <option value={16}>16-bit (ADS1115 External ADC)</option>
              </select>
            </div>
            <div className="field">
              <label>Điện áp tham chiếu Vref (V)</label>
              <input type="number" className="input mono" step="0.1" value={vref} onChange={(e) => setVref(Number(e.target.value) || 3.3)} />
            </div>
          </div>

          <div className="stat-grid" style={{ marginTop: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Cặp điện trở E24 tối ưu</div>
              <div className="stat-value">
                {(e24Match.r1Ohm / 1000).toFixed(1)}k / {(e24Match.r2Ohm / 1000).toFixed(1)}k
              </div>
              <div className="stat-sub">R1 (trên) &amp; R2 (nối GND)</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Vout thực tế</div>
              <div className="stat-value">{e24Match.actualVout.toFixed(3)} V</div>
              <div className="stat-sub">Sai số {e24Match.errorPct.toFixed(2)}%</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Giá trị ADC đọc được</div>
              <div className="stat-value">{adcRaw}</div>
              <div className="stat-sub">Trên thang 0 – {adcMax}</div>
            </div>
          </div>
          {e24Match.actualVout > vref && (
            <div className="badge badge-err" style={{ marginTop: '0.85rem' }}>
              <AlertTriangle size={14} /> Cảnh báo: Vout thực tế vượt quá Vref ({vref}V), có thể làm hỏng chân ADC MCU!
            </div>
          )}
        </div>
      )}

      {subtab === 'power' && (
        <div>
          <div className="grid-2" style={{ marginBottom: '0.9rem' }}>
            <div className="field">
              <label>Dung lượng pin (mAh) — VD: LiPo 18650 (2200), CR2032 (220)</label>
              <input
                type="number"
                className="input mono"
                min="10"
                value={batteryMah}
                onChange={(e) => setBatteryMah(Number(e.target.value) || 100)}
              />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button
                className="btn"
                onClick={() =>
                  setConsumers((prev) => [
                    ...prev,
                    { id: String(Date.now()), name: 'Cảm biến mới', currentMa: 5, dutyPct: 0 },
                  ])
                }
              >
                <Plus size={15} /> Thêm trạng thái tiêu thụ
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Trạng thái / Linh kiện</th>
                  <th>Dòng (mA)</th>
                  <th>Thời gian chiếm (%)</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {consumers.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        className="input"
                        value={item.name}
                        onChange={(e) =>
                          setConsumers((prev) => prev.map((c) => (c.id === item.id ? { ...c, name: e.target.value } : c)))
                        }
                      />
                    </td>
                    <td style={{ width: 130 }}>
                      <input
                        type="number"
                        step="0.01"
                        className="input mono"
                        value={item.currentMa}
                        onChange={(e) =>
                          setConsumers((prev) =>
                            prev.map((c) => (c.id === item.id ? { ...c, currentMa: Number(e.target.value) || 0 } : c))
                          )
                        }
                      />
                    </td>
                    <td style={{ width: 130 }}>
                      <input
                        type="number"
                        step="0.5"
                        className="input mono"
                        value={item.dutyPct}
                        onChange={(e) =>
                          setConsumers((prev) =>
                            prev.map((c) => (c.id === item.id ? { ...c, dutyPct: Number(e.target.value) || 0 } : c))
                          )
                        }
                      />
                    </td>
                    <td style={{ width: 48 }}>
                      <button
                        className="btn btn-sm"
                        title="Xóa"
                        onClick={() => setConsumers((prev) => prev.filter((c) => c.id !== item.id))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="stat-grid" style={{ marginTop: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Dòng trung bình</div>
              <div className="stat-value">{avgCurrentMa.toFixed(2)} mA</div>
              <div className="stat-sub">Tổng duty: {totalDuty.toFixed(1)}%</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Thời lượng ước tính (85%)</div>
              <div className="stat-value">{batteryDays >= 1 ? `${batteryDays.toFixed(1)} ngày` : `${batteryHours.toFixed(1)} giờ`}</div>
              <div className="stat-sub">{batteryHours.toFixed(0)} giờ hoạt động</div>
            </div>
          </div>
          {Math.abs(totalDuty - 100) > 0.5 && (
            <div className="badge badge-warn" style={{ marginTop: '0.8rem' }}>
              <AlertTriangle size={13} /> Lưu ý: Tổng % thời gian các trạng thái hiện là {totalDuty.toFixed(1)}% (nên bằng 100%).
            </div>
          )}
        </div>
      )}

      {subtab === 'pinout' && (
        <div>
          <div className="grid-2" style={{ marginBottom: '0.9rem' }}>
            <div className="field">
              <label>Chọn vi điều khiển (MCU)</label>
              <select className="select" value={selectedMcu} onChange={(e) => setSelectedMcu(e.target.value as McuId)}>
                {Object.values(MCU_DATABASE).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — {item.arch}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Lọc theo chuẩn giao tiếp / chức năng</label>
              <select className="select" value={capFilter} onChange={(e) => setCapFilter(e.target.value)}>
                <option value="ALL">Tất cả chân quan trọng</option>
                <option value="ADC">ADC (Analog)</option>
                <option value="I2C">I2C</option>
                <option value="SPI">SPI</option>
                <option value="UART">UART</option>
                <option value="PWM">PWM</option>
              </select>
            </div>
          </div>

          <div className="stat-grid" style={{ marginBottom: '0.9rem' }}>
            <div className="stat-box">
              <div className="stat-label">I2C mặc định</div>
              <div className="stat-value" style={{ fontSize: '0.95rem' }}>
                SDA: {mcu.defaultI2C.sda} | SCL: {mcu.defaultI2C.scl}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">SPI mặc định</div>
              <div className="stat-value" style={{ fontSize: '0.95rem' }}>
                {mcu.defaultSPI.mosi}/{mcu.defaultSPI.miso}/{mcu.defaultSPI.sck}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">UART mặc định</div>
              <div className="stat-value" style={{ fontSize: '0.95rem' }}>
                TX: {mcu.defaultUART.tx} | RX: {mcu.defaultUART.rx}
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Chân</th>
                  <th>Chức năng hỗ trợ</th>
                  <th>Cảnh báo thiết kế phần cứng</th>
                </tr>
              </thead>
              <tbody>
                {filteredPins.map((p) => (
                  <tr key={p.pin}>
                    <td className="mono" style={{ fontWeight: 700, color: '#38bdf8' }}>
                      {p.pin}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {p.capabilities.map((cap) => (
                          <span key={cap} className="badge badge-info">
                            {cap}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      {p.warningType ? (
                        <span className={`badge ${p.warningType === 'strapping' || p.warningType === 'flash' ? 'badge-err' : 'badge-warn'}`}>
                          <AlertTriangle size={12} /> {p.note}
                        </span>
                      ) : (
                        <span style={{ color: '#93a4bd' }}>{p.note}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

