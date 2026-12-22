export type McuId = 'esp32' | 'esp32s3' | 'stm32f103' | 'rp2040';

export interface McuPinInfo {
  pin: string;
  capabilities: Array<'GPIO' | 'ADC' | 'PWM' | 'I2C' | 'SPI' | 'UART' | 'TOUCH' | 'DAC'>;
  note?: string;
  warningType?: 'strapping' | 'input-only' | 'adc2-wifi' | 'debug' | 'flash';
}

export interface McuSpec {
  id: McuId;
  name: string;
  arch: string;
  clockMHz: number;
  flashKB: number;
  sramKB: number;
  vcc: number;
  adcBits: number;
  macsPerCycle: number;
  hasFpu: boolean;
  hasSimd: boolean;
  defaultI2C: { sda: string; scl: string };
  defaultSPI: { mosi: string; miso: string; sck: string; cs: string };
  defaultUART: { tx: string; rx: string };
  pins: McuPinInfo[];
}

export const MCU_DATABASE: Record<McuId, McuSpec> = {
  esp32: {
    id: 'esp32',
    name: 'ESP32-WROOM-32',
    arch: 'Xtensa LX6 Dual-Core',
    clockMHz: 240,
    flashKB: 4096,
    sramKB: 520,
    vcc: 3.3,
    adcBits: 12,
    macsPerCycle: 1,
    hasFpu: true,
    hasSimd: false,
    defaultI2C: { sda: 'GPIO21', scl: 'GPIO22' },
    defaultSPI: { mosi: 'GPIO23', miso: 'GPIO19', sck: 'GPIO18', cs: 'GPIO5' },
    defaultUART: { tx: 'GPIO17', rx: 'GPIO16' },
    pins: [
      { pin: 'GPIO0', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'Strapping pin (kéo thấp khi nạp Bootloader)', warningType: 'strapping' },
      { pin: 'GPIO2', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'Strapping pin & LED onboard, không kéo cao khi boot', warningType: 'strapping' },
      { pin: 'GPIO4', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC2 — Xung đột nếu bật WiFi', warningType: 'adc2-wifi' },
      { pin: 'GPIO5', capabilities: ['GPIO', 'PWM', 'SPI'], note: 'Strapping pin (xuất PWM lúc boot), mặc định VSPI CS', warningType: 'strapping' },
      { pin: 'GPIO12', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'Strapping pin chọn điện áp Flash (cấm kéo cao lúc boot!)', warningType: 'strapping' },
      { pin: 'GPIO13', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC2 — Xung đột với WiFi', warningType: 'adc2-wifi' },
      { pin: 'GPIO16', capabilities: ['GPIO', 'PWM', 'UART'], note: 'An toàn cho UART2 RX (tránh dùng nếu module có PSRAM)' },
      { pin: 'GPIO17', capabilities: ['GPIO', 'PWM', 'UART'], note: 'An toàn cho UART2 TX (tránh dùng nếu module có PSRAM)' },
      { pin: 'GPIO18', capabilities: ['GPIO', 'PWM', 'SPI'], note: 'VSPI SCK mặc định, rất ổn định' },
      { pin: 'GPIO19', capabilities: ['GPIO', 'PWM', 'SPI'], note: 'VSPI MISO mặc định, rất ổn định' },
      { pin: 'GPIO21', capabilities: ['GPIO', 'PWM', 'I2C'], note: 'I2C SDA mặc định' },
      { pin: 'GPIO22', capabilities: ['GPIO', 'PWM', 'I2C'], note: 'I2C SCL mặc định' },
      { pin: 'GPIO23', capabilities: ['GPIO', 'PWM', 'SPI'], note: 'VSPI MOSI mặc định' },
      { pin: 'GPIO25', capabilities: ['GPIO', 'ADC', 'PWM', 'DAC'], note: 'DAC1 + ADC2 (xung đột ADC khi dùng WiFi)', warningType: 'adc2-wifi' },
      { pin: 'GPIO26', capabilities: ['GPIO', 'ADC', 'PWM', 'DAC'], note: 'DAC2 + ADC2 (xung đột ADC khi dùng WiFi)', warningType: 'adc2-wifi' },
      { pin: 'GPIO32', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC1 — An toàn tuyệt đối ngay cả khi bật WiFi' },
      { pin: 'GPIO33', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC1 — An toàn tuyệt đối ngay cả khi bật WiFi' },
      { pin: 'GPIO34', capabilities: ['ADC'], note: 'Input-only, KHÔNG có pull-up/pull-down nội', warningType: 'input-only' },
      { pin: 'GPIO35', capabilities: ['ADC'], note: 'Input-only, KHÔNG có pull-up/pull-down nội', warningType: 'input-only' },
      { pin: 'GPIO36', capabilities: ['ADC'], note: 'Input-only (VP), KHÔNG có pull-up/pull-down nội', warningType: 'input-only' },
      { pin: 'GPIO39', capabilities: ['ADC'], note: 'Input-only (VN), KHÔNG có pull-up/pull-down nội', warningType: 'input-only' },
    ],
  },
  esp32s3: {
    id: 'esp32s3',
    name: 'ESP32-S3 (Edge AI Vector)',
    arch: 'Xtensa LX7 Dual-Core + PIE SIMD',
    clockMHz: 240,
    flashKB: 8192,
    sramKB: 512,
    vcc: 3.3,
    adcBits: 12,
    macsPerCycle: 8,
    hasFpu: true,
    hasSimd: true,
    defaultI2C: { sda: 'GPIO8', scl: 'GPIO9' },
    defaultSPI: { mosi: 'GPIO11', miso: 'GPIO13', sck: 'GPIO12', cs: 'GPIO10' },
    defaultUART: { tx: 'GPIO43', rx: 'GPIO44' },
    pins: [
      { pin: 'GPIO0', capabilities: ['GPIO', 'PWM'], note: 'Strapping pin (Boot mode)', warningType: 'strapping' },
      { pin: 'GPIO1', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC1_CH0 an toàn' },
      { pin: 'GPIO2', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'ADC1_CH1 an toàn' },
      { pin: 'GPIO3', capabilities: ['GPIO', 'ADC', 'PWM', 'TOUCH'], note: 'Strapping pin JTAG/Boot', warningType: 'strapping' },
      { pin: 'GPIO8', capabilities: ['GPIO', 'ADC', 'PWM', 'I2C'], note: 'I2C SDA gợi ý' },
      { pin: 'GPIO9', capabilities: ['GPIO', 'ADC', 'PWM', 'I2C'], note: 'I2C SCL gợi ý' },
      { pin: 'GPIO10', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'FSPI CS0' },
      { pin: 'GPIO11', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'FSPI MOSI' },
      { pin: 'GPIO12', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'FSPI SCK' },
      { pin: 'GPIO13', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'FSPI MISO' },
      { pin: 'GPIO19', capabilities: ['GPIO', 'ADC', 'PWM'], note: 'USB D- (không dùng nếu bật USB CDC)' },
      { pin: 'GPIO20', capabilities: ['GPIO', 'ADC', 'PWM'], note: 'USB D+ (không dùng nếu bật USB CDC)' },
      { pin: 'GPIO35', capabilities: ['GPIO', 'PWM'], note: 'Nếu dùng Octal PSRAM thì chân 35-37 bị chiếm', warningType: 'flash' },
      { pin: 'GPIO43', capabilities: ['GPIO', 'UART'], note: 'UART0 TX mặc định' },
      { pin: 'GPIO44', capabilities: ['GPIO', 'UART'], note: 'UART0 RX mặc định' },
    ],
  },
  stm32f103: {
    id: 'stm32f103',
    name: 'STM32F103C8T6 (Blue Pill)',
    arch: 'ARM Cortex-M3',
    clockMHz: 72,
    flashKB: 64,
    sramKB: 20,
    vcc: 3.3,
    adcBits: 12,
    macsPerCycle: 0.5,
    hasFpu: false,
    hasSimd: false,
    defaultI2C: { sda: 'PB7', scl: 'PB6' },
    defaultSPI: { mosi: 'PA7', miso: 'PA6', sck: 'PA5', cs: 'PA4' },
    defaultUART: { tx: 'PA9', rx: 'PA10' },
    pins: [
      { pin: 'PA0', capabilities: ['GPIO', 'ADC', 'PWM'], note: 'ADC1_IN0 / TIM2_CH1 / WKUP' },
      { pin: 'PA1', capabilities: ['GPIO', 'ADC', 'PWM'], note: 'ADC1_IN1 / TIM2_CH2' },
      { pin: 'PA2', capabilities: ['GPIO', 'ADC', 'PWM', 'UART'], note: 'USART2_TX / ADC1_IN2' },
      { pin: 'PA3', capabilities: ['GPIO', 'ADC', 'PWM', 'UART'], note: 'USART2_RX / ADC1_IN3' },
      { pin: 'PA4', capabilities: ['GPIO', 'ADC', 'SPI'], note: 'SPI1_NSS' },
      { pin: 'PA5', capabilities: ['GPIO', 'ADC', 'SPI'], note: 'SPI1_SCK' },
      { pin: 'PA6', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'SPI1_MISO / TIM3_CH1' },
      { pin: 'PA7', capabilities: ['GPIO', 'ADC', 'PWM', 'SPI'], note: 'SPI1_MOSI / TIM3_CH2' },
      { pin: 'PA9', capabilities: ['GPIO', 'PWM', 'UART'], note: 'USART1_TX (5V tolerant)' },
      { pin: 'PA10', capabilities: ['GPIO', 'PWM', 'UART'], note: 'USART1_RX (5V tolerant)' },
      { pin: 'PA13', capabilities: ['GPIO'], note: 'SWDIO — Dùng để nạp & debug ST-Link, tránh gán GPIO thường', warningType: 'debug' },
      { pin: 'PA14', capabilities: ['GPIO'], note: 'SWCLK — Dùng để nạp & debug ST-Link, tránh gán GPIO thường', warningType: 'debug' },
      { pin: 'PB6', capabilities: ['GPIO', 'PWM', 'I2C'], note: 'I2C1_SCL (5V tolerant)' },
      { pin: 'PB7', capabilities: ['GPIO', 'PWM', 'I2C'], note: 'I2C1_SDA (5V tolerant)' },
      { pin: 'PC13', capabilities: ['GPIO'], note: 'LED onboard, dòng sink/source yếu (tối đa 3mA)' },
    ],
  },
  rp2040: {
    id: 'rp2040',
    name: 'RP2040 (Raspberry Pi Pico)',
    arch: 'Dual ARM Cortex-M0+',
    clockMHz: 133,
    flashKB: 2048,
    sramKB: 264,
    vcc: 3.3,
    adcBits: 12,
    macsPerCycle: 0.35,
    hasFpu: false,
    hasSimd: false,
    defaultI2C: { sda: 'GP4', scl: 'GP5' },
    defaultSPI: { mosi: 'GP19', miso: 'GP16', sck: 'GP18', cs: 'GP17' },
    defaultUART: { tx: 'GP0', rx: 'GP1' },
    pins: [
      { pin: 'GP0', capabilities: ['GPIO', 'PWM', 'I2C', 'UART'], note: 'UART0_TX / I2C0_SDA' },
      { pin: 'GP1', capabilities: ['GPIO', 'PWM', 'I2C', 'UART'], note: 'UART0_RX / I2C0_SCL' },
      { pin: 'GP4', capabilities: ['GPIO', 'PWM', 'I2C', 'UART'], note: 'I2C0_SDA mặc định Pico' },
      { pin: 'GP5', capabilities: ['GPIO', 'PWM', 'I2C', 'UART'], note: 'I2C0_SCL mặc định Pico' },
      { pin: 'GP16', capabilities: ['GPIO', 'PWM', 'SPI', 'I2C', 'UART'], note: 'SPI0_RX (MISO)' },
      { pin: 'GP17', capabilities: ['GPIO', 'PWM', 'SPI', 'I2C', 'UART'], note: 'SPI0_CSn' },
      { pin: 'GP18', capabilities: ['GPIO', 'PWM', 'SPI', 'I2C'], note: 'SPI0_SCK' },
      { pin: 'GP19', capabilities: ['GPIO', 'PWM', 'SPI', 'I2C'], note: 'SPI0_TX (MOSI)' },
      { pin: 'GP25', capabilities: ['GPIO', 'PWM'], note: 'LED onboard (trên Pico thường)' },
      { pin: 'GP26', capabilities: ['GPIO', 'ADC', 'PWM', 'I2C'], note: 'ADC0' },
      { pin: 'GP27', capabilities: ['GPIO', 'ADC', 'PWM', 'I2C'], note: 'ADC1' },
      { pin: 'GP28', capabilities: ['GPIO', 'ADC', 'PWM'], note: 'ADC2' },
    ],
  },
};

