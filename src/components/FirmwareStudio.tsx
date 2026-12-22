import { useMemo, useState } from 'react';
import { Binary, Check, Code2, Copy, Download, Timer } from 'lucide-react';
import { MCU_DATABASE, McuId } from '../data/mcuDatabase';
import { solveTimerPrescaler } from '../utils/engineeringMath';

type FirmwareSubtab = 'generator' | 'registers' | 'timer';
type Framework = 'arduino' | 'espidf' | 'stm32hal' | 'micropython';
type TemplateType = 'i2c_sensor' | 'freertos' | 'deep_sleep' | 'edge_ai_loop';

export function FirmwareStudio() {
  const [subtab, setSubtab] = useState<FirmwareSubtab>('generator');

  // Code Generator state
  const [mcuId, setMcuId] = useState<McuId>('esp32s3');
  const [framework, setFramework] = useState<Framework>('arduino');
  const [template, setTemplate] = useState<TemplateType>('edge_ai_loop');
  const [sampleRateHz, setSampleRateHz] = useState(100);
  const [copied, setCopied] = useState(false);

  // Register state (32-bit unsigned)
  const [regValue, setRegValue] = useState<number>(0x00000025);
  const [regName, setRegName] = useState('GPIO_MODER');

  // Timer state
  const [clockMHz, setClockMHz] = useState(72);
  const [targetFreqHz, setTargetFreqHz] = useState(1000);
  const [is32Bit, setIs32Bit] = useState(false);

  const timerRes = useMemo(() => solveTimerPrescaler(clockMHz, targetFreqHz, is32Bit), [clockMHz, targetFreqHz, is32Bit]);

  const generatedCode = useMemo(() => {
    const mcu = MCU_DATABASE[mcuId];
    const periodMs = Math.max(1, Math.round(1000 / Math.max(1, sampleRateHz)));

    if (framework === 'micropython') {
      return `# Target: ${mcu.name} | MicroPython Non-blocking Edge Loop
from machine import Pin, I2C, Timer
import time

i2c = I2C(0, scl=Pin(${mcu.defaultI2C.scl.replace(/\D/g, '') || 22}), sda=Pin(${mcu.defaultI2C.sda.replace(/\D/g, '') || 21}), freq=400000)
led = Pin(2, Pin.OUT)

SAMPLE_INTERVAL_MS = ${periodMs}
last_tick = time.ticks_ms()

def read_sensor_window():
    # TODO: Đọc thanh ghi cảm biến I2C tại đây
    return [0.0] * 8

while True:
    now = time.ticks_ms()
    if time.ticks_diff(now, last_tick) >= SAMPLE_INTERVAL_MS:
        last_tick = now
        features = read_sensor_window()
        # ${template === 'edge_ai_loop' ? 'Chạy suy luận TinyML nhẹ hoặc gửi qua UART/MQTT' : 'Xử lý dữ liệu cảm biến'}
        led.value(not led.value())
`;
    }

    if (framework === 'stm32hal') {
      return `/* Target: ${mcu.name} (${mcu.arch}) | STM32Cube HAL
 * I2C Default: SDA=${mcu.defaultI2C.sda}, SCL=${mcu.defaultI2C.scl}
 * UART Default: TX=${mcu.defaultUART.tx}, RX=${mcu.defaultUART.rx}
 */
#include "main.h"
${template === 'edge_ai_loop' ? '#include "tiny_edge_model.h" // Xuất từ tab AI Biên (Edge AI Studio)' : ''}

extern I2C_HandleTypeDef hi2c1;
extern UART_HandleTypeDef huart1;

static uint32_t last_sample_tick = 0;

void app_firmware_loop(void) {
  if ((HAL_GetTick() - last_sample_tick) >= ${periodMs}U) {
    last_sample_tick = HAL_GetTick();
    ${
      template === 'edge_ai_loop'
        ? `float features[8] = {0.1f, 0.2f, 0.1f, 0.0f, -0.1f, 0.15f, 0.05f, 0.1f};
    int pred_cls = edge_predict_class(features);
    // pred_cls: 0 = Binh thuong, 1 = Loi vong bi, 2 = Qua tai
    (void)pred_cls;`
        : `uint8_t rx_buf[6] = {0};
    HAL_I2C_Mem_Read(&hi2c1, (0x68 << 1), 0x3B, I2C_MEMADD_SIZE_8BIT, rx_buf, 6, 10);`
    }
  }
}
`;
    }

    if (framework === 'espidf') {
      return `// Target: ${mcu.name} | ESP-IDF v5.x FreeRTOS Task
#include <stdio.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/i2c_master.h"
#include "esp_log.h"
${template === 'edge_ai_loop' ? '#include "tiny_edge_model.h"' : ''}

static const char *TAG = "EDGE_FW";

static void sensor_edge_task(void *arg) {
    const TickType_t delay_ticks = pdMS_TO_TICKS(${periodMs});
    ESP_LOGI(TAG, "Init I2C on SDA=%s, SCL=%s", "${mcu.defaultI2C.sda}", "${mcu.defaultI2C.scl}");

    while (1) {
        ${
          template === 'edge_ai_loop'
            ? `float input_window[8] = {0};
        int cls = edge_predict_class(input_window);
        ESP_LOGI(TAG, "Edge AI Class: %d", cls);`
            : `// Đọc cảm biến định kỳ mỗi ${periodMs}ms (${sampleRateHz} Hz)`
        }
        vTaskDelay(delay_ticks);
    }
}

void app_main(void) {
    xTaskCreatePinnedToCore(sensor_edge_task, "sensor_edge", 4096, NULL, 5, NULL, 1);
}
`;
    }

    // Arduino C++
    return `// Target: ${mcu.name} | Arduino C++
// Pins mặc định: I2C SDA=${mcu.defaultI2C.sda}, SCL=${mcu.defaultI2C.scl}
#include <Arduino.h>
#include <Wire.h>
${template === 'edge_ai_loop' ? '#include "tiny_edge_model.h" // Tải file này ở tab AI Biên' : ''}

constexpr uint32_t SAMPLE_PERIOD_MS = ${periodMs};
uint32_t prevMillis = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(); // SDA=${mcu.defaultI2C.sda}, SCL=${mcu.defaultI2C.scl}
  ${template === 'deep_sleep' ? 'Serial.println("Chuan bi Deep Sleep sau 1 chu ky do...");' : 'Serial.println("EdgeForge Firmware Ready!");'}
}

void loop() {
  uint32_t now = millis();
  if (now - prevMillis >= SAMPLE_PERIOD_MS) {
    prevMillis = now;
    ${
      template === 'edge_ai_loop'
        ? `float features[8] = {0.12f, -0.05f, 0.14f, 0.08f, -0.02f, 0.11f, 0.03f, 0.09f};
    int label = edge_predict_class(features);
    Serial.printf("TinyML Class=%d\\n", label);`
        : template === 'deep_sleep'
          ? `// Đọc cảm biến -> Gửi gói tin -> Ngủ sâu tiết kiệm pin\n    esp_sleep_enable_timer_wakeup(60ULL * 1000000ULL);\n    esp_deep_sleep_start();`
          : `// Đọc dữ liệu I2C không dùng delay() chặn CPU\n    Serial.println("Sampling OK");`
    }
  }
}
`;
  }, [mcuId, framework, template, sampleRateHz]);

  const toggleBit = (bitIndex: number) => {
    setRegValue((prev) => (prev ^ (1 << bitIndex)) >>> 0);
  };

  const activeBits = useMemo(() => {
    const bits: number[] = [];
    for (let i = 0; i < 32; i++) {
      if ((regValue >>> i) & 1) bits.push(i);
    }
    return bits;
  }, [regValue]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const ext = framework === 'micropython' ? 'py' : framework === 'arduino' ? 'ino' : 'c';
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `firmware_${mcuId}_${template}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Code2 size={19} color="#38bdf8" />
            Firmware Studio — Sinh Code &amp; Thanh ghi Nhúng
          </h2>
          <p className="card-desc">
            Tạo khung code chuẩn cho ESP32, STM32 HAL, RP2040, tính bộ chia Timer PSC/ARR và giải mã thanh ghi 32-bit.
          </p>
        </div>
        <span className="badge badge-info">C / C++ / MicroPython</span>
      </div>

      <div className="subtabs">
        <button className={`subtab ${subtab === 'generator' ? 'active' : ''}`} onClick={() => setSubtab('generator')}>
          <Code2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Sinh khung Firmware
        </button>
        <button className={`subtab ${subtab === 'registers' ? 'active' : ''}`} onClick={() => setSubtab('registers')}>
          <Binary size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Thanh ghi 32-bit &amp; Bitmask
        </button>
        <button className={`subtab ${subtab === 'timer' ? 'active' : ''}`} onClick={() => setSubtab('timer')}>
          <Timer size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Tính Timer PSC / ARR
        </button>
      </div>

      {subtab === 'generator' && (
        <div>
          <div className="grid-2" style={{ marginBottom: '0.9rem' }}>
            <div className="field">
              <label>Vi điều khiển (MCU)</label>
              <select className="select" value={mcuId} onChange={(e) => setMcuId(e.target.value as McuId)}>
                {Object.values(MCU_DATABASE).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Framework / Ngôn ngữ</label>
              <select className="select" value={framework} onChange={(e) => setFramework(e.target.value as Framework)}>
                <option value="arduino">Arduino C++ (.ino)</option>
                <option value="espidf">ESP-IDF FreeRTOS (.c)</option>
                <option value="stm32hal">STM32Cube HAL (.c)</option>
                <option value="micropython">MicroPython (.py)</option>
              </select>
            </div>
            <div className="field">
              <label>Mẫu kiến trúc Firmware</label>
              <select className="select" value={template} onChange={(e) => setTemplate(e.target.value as TemplateType)}>
                <option value="edge_ai_loop">Edge AI Inference Loop (tích hợp tiny_edge_model.h)</option>
                <option value="i2c_sensor">Non-blocking I2C Sensor Sampling</option>
                <option value="freertos">FreeRTOS Task &amp; Timing</option>
                <option value="deep_sleep">Deep Sleep tiết kiệm pin IoT</option>
              </select>
            </div>
            <div className="field">
              <label>Tần số lấy mẫu (Hz)</label>
              <input
                type="number"
                className="input mono"
                min="1"
                max="1000"
                value={sampleRateHz}
                onChange={(e) => setSampleRateHz(Number(e.target.value) || 10)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 8 }}>
            <button className="btn btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} color="#22c55e" /> : <Copy size={14} />}
              {copied ? 'Đã copy' : 'Copy Code'}
            </button>
            <button className="btn btn-sm btn-primary" onClick={handleDownload}>
              <Download size={14} /> Tải file
            </button>
          </div>

          <pre className="code-block">{generatedCode}</pre>
        </div>
      )}

      {subtab === 'registers' && (
        <div>
          <div className="grid-2" style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label>Tên thanh ghi (C Macro)</label>
              <input className="input mono" value={regName} onChange={(e) => setRegName(e.target.value || 'REG')} />
            </div>
            <div className="field">
              <label>Giá trị Hex (VD: 0x25 hoặc 25)</label>
              <input
                className="input mono"
                value={`0x${regValue.toString(16).toUpperCase().padStart(8, '0')}`}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^0-9a-fA-F]/g, '');
                  const parsed = parseInt(cleaned || '0', 16);
                  if (!Number.isNaN(parsed)) setRegValue(parsed >>> 0);
                }}
              />
            </div>
          </div>

          <div className="bit-grid">
            {Array.from({ length: 32 }, (_, idx) => 31 - idx).map((bit) => {
              const isOn = ((regValue >>> bit) & 1) === 1;
              return (
                <div key={bit} className={`bit-cell ${isOn ? 'on' : ''}`} onClick={() => toggleBit(bit)}>
                  <div style={{ fontSize: '0.68rem', color: '#93a4bd' }}>b{bit}</div>
                  <div className="mono" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    {isOn ? '1' : '0'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="stat-grid" style={{ marginTop: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Hexadecimal</div>
              <div className="stat-value">0x{regValue.toString(16).toUpperCase().padStart(8, '0')}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Decimal</div>
              <div className="stat-value">{regValue}</div>
            </div>
          </div>

          <pre className="code-block" style={{ marginTop: '0.9rem' }}>
            {`// C Bitmask tương ứng:\n${regName} = ${activeBits.length ? activeBits.map((b) => `(1U << ${b})`).join(' | ') : '0U'};\n// Giá trị rút gọn:\n${regName} = 0x${regValue.toString(16).toUpperCase()}UL;`}
          </pre>
        </div>
      )}

      {subtab === 'timer' && (
        <div>
          <div className="grid-3">
            <div className="field">
              <label>Tần số Clock Timer (MHz)</label>
              <input
                type="number"
                className="input mono"
                value={clockMHz}
                onChange={(e) => setClockMHz(Number(e.target.value) || 1)}
              />
            </div>
            <div className="field">
              <label>Tần số ngắt / PWM mong muốn (Hz)</label>
              <input
                type="number"
                className="input mono"
                step="0.1"
                value={targetFreqHz}
                onChange={(e) => setTargetFreqHz(Number(e.target.value) || 1)}
              />
            </div>
            <div className="field">
              <label>Độ rộng bộ đếm Timer</label>
              <select className="select" value={is32Bit ? '32' : '16'} onChange={(e) => setIs32Bit(e.target.value === '32')}>
                <option value="16">16-bit (ARR tối đa 65,535)</option>
                <option value="32">32-bit (TIM2/TIM5 trên STM32)</option>
              </select>
            </div>
          </div>

          <div className="stat-grid" style={{ marginTop: '1rem' }}>
            <div className="stat-box">
              <div className="stat-label">Prescaler (PSC)</div>
              <div className="stat-value">{timerRes.prescaler}</div>
              <div className="stat-sub">Chia cho {timerRes.prescaler + 1}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Auto-Reload (ARR)</div>
              <div className="stat-value">{timerRes.arr}</div>
              <div className="stat-sub">Đếm {timerRes.arr + 1} ticks</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Tần số thực tế</div>
              <div className="stat-value">{timerRes.actualFreqHz.toFixed(2)} Hz</div>
              <div className="stat-sub">Sai số {timerRes.errorPct.toFixed(4)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

