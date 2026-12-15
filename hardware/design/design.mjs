// 便携式听损检测设备 — 硬件设计源（Single Source of Truth）
// 由 build.mjs 生成 netlist.json / BOM / pin-map / 证据表
// 说明：pin -> net 映射为唯一连线依据；null 表示未连接（NC）

export const PAGES = [
  { id: 'P1', name: 'POWER', title: '电源与充放电' },
  { id: 'P2', name: 'MCU_USB', title: '主控与USB下载' },
  { id: 'P3', name: 'AUDIO_CODEC', title: 'ES8388 音频CODEC' },
  { id: 'P4', name: 'AUDIO_DRIVER_JACKS', title: '双路TPA6203A1与6.35mm耳机接口' },
  { id: 'P5', name: 'RESPONSE_DEBUG', title: '受试者应答与调试' }
];

// ---------- 器件 ----------
export const PARTS = {
  // ===== POWER =====
  J1: { lcsc: 'C165948', value: 'USB-C-16P', page: 'P1', desc: 'USB Type-C 16P 母座', pins: {
    A1B12: 'GND', B1A12: 'GND', A4B9: 'VBUS', B4A9: 'VBUS', A5: 'CC1', B5: 'CC2',
    A6: 'USB_DP', B6: 'USB_DP', A7: 'USB_DM', B7: 'USB_DM', A8: null, B8: null,
    '1': 'GND', '2': 'GND', '3': 'GND', '4': 'GND' } },
  R_CC1: { lcsc: 'C25905', value: '5.1k', page: 'P1', desc: 'CC1 下拉(Rd)', pins: { '1': 'CC1', '2': 'GND' } },
  R_CC2: { lcsc: 'C25905', value: '5.1k', page: 'P1', desc: 'CC2 下拉(Rd)', pins: { '1': 'CC2', '2': 'GND' } },
  F1: { lcsc: 'C20987', value: '0.75A PTC', page: 'P1', desc: 'VBUS 自恢复保险丝', pins: { '1': 'VBUS', '2': 'VBUS_F' } },
  U1: { lcsc: 'C54313', value: 'BQ24074RGTR', page: 'P1', desc: '单节锂电充电+电源路径', pins: {
    '1': 'BQ_TS', '2': 'BAT', '3': 'BAT', '4': 'GND', '5': 'VBUS_F', '6': 'GND', '7': 'PGOOD_N',
    '8': 'GND', '9': 'nCHG', '10': 'SYS', '11': 'SYS', '12': 'BQ_ILIM', '13': 'VBUS_F',
    '14': 'BQ_TMR', '15': null, '16': 'BQ_ISET', '17': 'GND' } },
  R_ILIM: { lcsc: 'C11457', value: '3.24k', page: 'P1', desc: '输入限流 500mA', pins: { '1': 'BQ_ILIM', '2': 'GND' } },
  R_ISET: { lcsc: 'C113478', value: '1.78k', page: 'P1', desc: '充电电流 500mA', pins: { '1': 'BQ_ISET', '2': 'GND' } },
  R_TMR: { lcsc: 'C25776', value: '30k', page: 'P1', desc: '安全定时器 4h', pins: { '1': 'BQ_TMR', '2': 'GND' } },
  R_TS: { lcsc: 'C25744', value: '10k', page: 'P1', desc: 'TS 固定 25℃ 模拟', pins: { '1': 'BQ_TS', '2': 'GND' } },
  C_IN: { lcsc: 'C16210', value: '4.7uF', page: 'P1', desc: '充电器输入电容', pins: { '1': 'VBUS_F', '2': 'GND' } },
  C_OUT: { lcsc: 'C16210', value: '4.7uF', page: 'P1', desc: '充电器输出电容', pins: { '1': 'SYS', '2': 'GND' } },
  C_SYS: { lcsc: 'C19702', value: '10uF', page: 'P1', desc: 'SYS 体电容', pins: { '1': 'SYS', '2': 'GND' } },
  R_LEDCHG: { lcsc: 'C11702', value: '1k', page: 'P1', desc: '充电指示限流', pins: { '1': 'SYS', '2': 'CHG_LED' } },
  D_CHG: { lcsc: 'C2286', value: 'RED LED', page: 'P1', desc: '充电指示 LED', pins: { '1': 'CHG_LED', '2': 'nCHG' } },
  J2: { lcsc: 'C20504437', value: 'B2B-PH-K-S', page: 'P1', desc: '锂电池座 2P (1=BAT 2=GND)', pins: { '1': 'BAT', '2': 'GND' } },
  SW1: { lcsc: 'C2818299', value: 'SK-12D07-VG4', page: 'P1', desc: '电源滑动开关', pins: { '1': 'SYS_SW', '2': 'SYS', '3': null } },
  U2: { lcsc: 'C964639', value: 'TPS63070RNMT', page: 'P1', desc: '3.3V 同步升降压 2A', pins: {
    '1': 'GND', '2': null, '3': 'BUCK_VAUX', '4': 'GND', '5': 'BUCK_FB', '6': null,
    '7': '3V3_D', '8': '3V3_D', '9': 'BUCK_L2', '10': 'GND', '11': 'BUCK_L1', '12': 'SYS_SW',
    '13': 'SYS_SW', '14': 'SYS_SW', '15': 'GND' } },
  L1: { lcsc: 'C42099', value: '1.5uH', page: 'P1', desc: 'BUCK 电感 4A', pins: { '1': 'BUCK_L1', '2': 'BUCK_L2' } },
  C_VAUX: { lcsc: 'C1525', value: '100nF', page: 'P1', desc: 'VAUX 电容', pins: { '1': 'BUCK_VAUX', '2': 'GND' } },
  R_FBT: { lcsc: 'C25777', value: '316k 1%', page: 'P1', desc: 'FB 上分压 (Vout=3.33V)', pins: { '1': '3V3_D', '2': 'BUCK_FB' } },
  R_FBB: { lcsc: 'C25741', value: '100k 1%', page: 'P1', desc: 'FB 下分压', pins: { '1': 'BUCK_FB', '2': 'GND' } },
  C_VIN1: { lcsc: 'C19702', value: '10uF', page: 'P1', desc: 'BUCK 输入电容', pins: { '1': 'SYS_SW', '2': 'GND' } },
  C_VIN2: { lcsc: 'C19702', value: '10uF', page: 'P1', desc: 'BUCK 输入电容', pins: { '1': 'SYS_SW', '2': 'GND' } },
  C_VOUT1: { lcsc: 'C159801', value: '22uF', page: 'P1', desc: 'BUCK 输出电容', pins: { '1': '3V3_D', '2': 'GND' } },
  C_VOUT2: { lcsc: 'C159801', value: '22uF', page: 'P1', desc: 'BUCK 输出电容', pins: { '1': '3V3_D', '2': 'GND' } },
  FB_A: { lcsc: 'C71635', value: 'BLM18PG121SH1D', page: 'P1', desc: '3V3_A 磁珠滤波', pins: { '1': '3V3_D', '2': '3V3_A' } },
  C_A1: { lcsc: 'C19702', value: '10uF', page: 'P1', desc: '3V3_A 储能', pins: { '1': '3V3_A', '2': 'GND' } },
  C_A2: { lcsc: 'C1525', value: '100nF', page: 'P1', desc: '3V3_A 高频去耦', pins: { '1': '3V3_A', '2': 'GND' } },
  FB_B: { lcsc: 'C71635', value: 'BLM18PG121SH1D', page: 'P1', desc: 'AMP 电源滤波', pins: { '1': 'SYS_SW', '2': 'AMP_SUPPLY' } },
  C_AM1: { lcsc: 'C19702', value: '10uF', page: 'P1', desc: 'AMP 储能', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_AM2: { lcsc: 'C1525', value: '100nF', page: 'P1', desc: 'AMP 高频去耦', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  R_VB1: { lcsc: 'C25792', value: '47k', page: 'P1', desc: 'VBUS 分压上', pins: { '1': 'VBUS', '2': 'VBUS_SENSE' } },
  R_VB2: { lcsc: 'C36871', value: '68k', page: 'P1', desc: 'VBUS 分压下 (5V→2.96V)', pins: { '1': 'VBUS_SENSE', '2': 'GND' } },
  C_VB: { lcsc: 'C1525', value: '100nF', page: 'P1', desc: 'VBUS_SENSE 滤波', pins: { '1': 'VBUS_SENSE', '2': 'GND' } },

  // ===== MCU_USB =====
  U3: { lcsc: 'C2913201', value: 'ESP32-S3-WROOM-1-N8R8', page: 'P2', desc: '主控 Wi-Fi 模组', pins: {
    '1': 'GND', '2': '3V3_D', '3': 'EN', '4': 'RESP_KEY', '5': 'BCLK_MCU', '6': 'LRCK_MCU',
    '7': 'DOUT_MCU', '8': 'VBUS_SENSE', '9': null, '10': null, '11': null, '12': 'AMP_EN_L_MCU',
    '13': 'USB_DM', '14': 'USB_DP', '15': null, '16': null, '17': 'LED_STAT', '18': 'BAT_SENSE',
    '19': 'I2C_SDA', '20': 'I2C_SCL', '21': 'MCLK_MCU', '22': 'AMP_EN_R_MCU', '23': null, '24': null,
    '25': null, '26': null, '27': 'BOOT', '28': null, '29': null, '30': null, '31': null, '32': null,
    '33': null, '34': null, '35': null, '36': 'U0RX', '37': 'U0TX', '38': null, '39': null,
    '40': 'GND', '41': 'GND' } },
  C_M1: { lcsc: 'C19702', value: '10uF', page: 'P2', desc: '模组 3V3 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  C_M2: { lcsc: 'C1525', value: '100nF', page: 'P2', desc: '模组 3V3 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  R_EN: { lcsc: 'C25744', value: '10k', page: 'P2', desc: 'EN 上拉', pins: { '1': '3V3_D', '2': 'EN' } },
  C_EN: { lcsc: 'C52923', value: '1uF', page: 'P2', desc: 'EN RC 延时', pins: { '1': 'EN', '2': 'GND' } },
  SW_RST: { lcsc: 'C2885180', value: 'TS-1187A', page: 'P2', desc: 'RESET 按键', pins: { '1': 'EN', '2': 'GND' } },
  SW_BOOT: { lcsc: 'C2885180', value: 'TS-1187A', page: 'P2', desc: 'BOOT 按键', pins: { '1': 'BOOT', '2': 'GND' } },
  R_BOOT: { lcsc: 'C25744', value: '10k', page: 'P2', desc: 'GPIO0 上拉', pins: { '1': '3V3_D', '2': 'BOOT' } },
  R_S_MCLK: { lcsc: 'C25105', value: '33Ω', page: 'P2', desc: 'I2S MCLK 源端串阻', pins: { '1': 'MCLK_MCU', '2': 'I2S_MCLK' } },
  R_S_BCLK: { lcsc: 'C25105', value: '33Ω', page: 'P2', desc: 'I2S BCLK 源端串阻', pins: { '1': 'BCLK_MCU', '2': 'I2S_BCLK' } },
  R_S_LRCK: { lcsc: 'C25105', value: '33Ω', page: 'P2', desc: 'I2S LRCK 源端串阻', pins: { '1': 'LRCK_MCU', '2': 'I2S_LRCK' } },
  R_S_DOUT: { lcsc: 'C25105', value: '33Ω', page: 'P2', desc: 'I2S DOUT 源端串阻', pins: { '1': 'DOUT_MCU', '2': 'I2S_DOUT' } },
  U7: { lcsc: 'C2687116', value: 'USBLC6-2SC6', page: 'P2', desc: 'USB D+/D- ESD', pins: {
    '1': 'USB_DP', '2': 'GND', '3': 'USB_DM', '4': 'USB_DM', '5': 'VBUS', '6': 'USB_DP' } },
  R_LED: { lcsc: 'C11702', value: '1k', page: 'P2', desc: '状态 LED 限流', pins: { '1': 'LED_STAT', '2': 'LED_A' } },
  D_STAT: { lcsc: 'C2286', value: 'RED LED', page: 'P2', desc: '状态指示 LED', pins: { '1': 'LED_A', '2': 'GND' } },

  // ===== AUDIO_CODEC =====
  U4: { lcsc: 'C365736', value: 'ES8388', page: 'P3', desc: '用户锁定音频 CODEC', pins: {
    '1': 'I2S_MCLK', '2': '3V3_D', '3': '3V3_D', '4': 'GND', '5': 'I2S_BCLK', '6': 'I2S_DOUT',
    '7': 'I2S_LRCK', '8': null, '9': null, '10': 'CODEC_VREF', '11': 'DAC_R', '12': 'DAC_L',
    '13': 'GND', '14': null, '15': null, '16': '3V3_A', '17': '3V3_A', '18': 'GND',
    '19': 'CODEC_ADCVREF', '20': 'CODEC_VMID', '21': null, '22': null, '23': null, '24': null,
    '25': null, '26': 'GND', '27': 'I2C_SDA', '28': 'I2C_SCL', '29': 'GND' } },
  C_D1: { lcsc: 'C1525', value: '100nF', page: 'P3', desc: 'DVDD 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  C_D2: { lcsc: 'C52923', value: '1uF', page: 'P3', desc: 'DVDD 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  C_P1: { lcsc: 'C1525', value: '100nF', page: 'P3', desc: 'PVDD 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  C_P2: { lcsc: 'C52923', value: '1uF', page: 'P3', desc: 'PVDD 去耦', pins: { '1': '3V3_D', '2': 'GND' } },
  C_V1: { lcsc: 'C1525', value: '100nF', page: 'P3', desc: 'AVDD 去耦', pins: { '1': '3V3_A', '2': 'GND' } },
  C_V2: { lcsc: 'C52923', value: '1uF', page: 'P3', desc: 'AVDD 去耦', pins: { '1': '3V3_A', '2': 'GND' } },
  C_H1: { lcsc: 'C1525', value: '100nF', page: 'P3', desc: 'HPVDD 去耦', pins: { '1': '3V3_A', '2': 'GND' } },
  C_H2: { lcsc: 'C52923', value: '1uF', page: 'P3', desc: 'HPVDD 去耦', pins: { '1': '3V3_A', '2': 'GND' } },
  C_H3: { lcsc: 'C19702', value: '10uF', page: 'P3', desc: 'HPVDD 储能', pins: { '1': '3V3_A', '2': 'GND' } },
  C_VREF: { lcsc: 'C16210', value: '4.7uF', page: 'P3', desc: 'VREF 去耦', pins: { '1': 'CODEC_VREF', '2': 'GND' } },
  C_VMID: { lcsc: 'C16210', value: '4.7uF', page: 'P3', desc: 'VMID 去耦', pins: { '1': 'CODEC_VMID', '2': 'GND' } },
  C_ADCV: { lcsc: 'C16210', value: '4.7uF', page: 'P3', desc: 'ADCVREF 去耦', pins: { '1': 'CODEC_ADCVREF', '2': 'GND' } },
  R_SDA: { lcsc: 'C25900', value: '4.7k', page: 'P3', desc: 'I2C SDA 上拉', pins: { '1': 'I2C_SDA', '2': '3V3_D' } },
  R_SCL: { lcsc: 'C25900', value: '4.7k', page: 'P3', desc: 'I2C SCL 上拉', pins: { '1': 'I2C_SCL', '2': '3V3_D' } },

  // ===== AUDIO_DRIVER_JACKS =====
  U5: { lcsc: 'C202146', value: 'TPA6203A1DGNR', page: 'P4', desc: '左声道 BTL 功放', pins: {
    '1': 'AMP_EN_L', '2': 'L_BYP', '3': 'L_INP', '4': 'L_INN', '5': 'L_VOP', '6': 'AMP_SUPPLY',
    '7': 'GND', '8': 'L_VON', '9': 'GND' } },
  U6: { lcsc: 'C202146', value: 'TPA6203A1DGNR', page: 'P4', desc: '右声道 BTL 功放', pins: {
    '1': 'AMP_EN_R', '2': 'R_BYP', '3': 'R_INP', '4': 'R_INN', '5': 'R_VOP', '6': 'AMP_SUPPLY',
    '7': 'GND', '8': 'R_VON', '9': 'GND' } },
  C_L_CI: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '左声道输入隔直', pins: { '1': 'DAC_L', '2': 'L_ACIN' } },
  C_L_CR: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '左声道参考支路隔直', pins: { '1': 'L_ACREF', '2': 'GND' } },
  C_R_CI: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '右声道输入隔直', pins: { '1': 'DAC_R', '2': 'R_ACIN' } },
  C_R_CR: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '右声道参考支路隔直', pins: { '1': 'R_ACREF', '2': 'GND' } },
  R_L_RI: { lcsc: 'C5123584', value: '20k 0.1%', page: 'P4', desc: '左声道输入电阻', pins: { '1': 'L_ACIN', '2': 'L_INN' } },
  R_L_RIR: { lcsc: 'C5123584', value: '20k 0.1%', page: 'P4', desc: '左声道参考支路电阻', pins: { '1': 'L_INP', '2': 'L_ACREF' } },
  R_L_F1: { lcsc: 'C5123581', value: '10k 0.1%', page: 'P4', desc: '左声道反馈 (VO+→IN-)', pins: { '1': 'L_VOP', '2': 'L_INN' } },
  R_L_F2: { lcsc: 'C5123581', value: '10k 0.1%', page: 'P4', desc: '左声道反馈 (VO-→IN+)', pins: { '1': 'L_VON', '2': 'L_INP' } },
  R_R_RI: { lcsc: 'C5123584', value: '20k 0.1%', page: 'P4', desc: '右声道输入电阻', pins: { '1': 'R_ACIN', '2': 'R_INN' } },
  R_R_RIR: { lcsc: 'C5123584', value: '20k 0.1%', page: 'P4', desc: '右声道参考支路电阻', pins: { '1': 'R_INP', '2': 'R_ACREF' } },
  R_R_F1: { lcsc: 'C5123581', value: '10k 0.1%', page: 'P4', desc: '右声道反馈 (VO+→IN-)', pins: { '1': 'R_VOP', '2': 'R_INN' } },
  R_R_F2: { lcsc: 'C5123581', value: '10k 0.1%', page: 'P4', desc: '右声道反馈 (VO-→IN+)', pins: { '1': 'R_VON', '2': 'R_INP' } },
  C_L_BYP: { lcsc: 'C16772', value: '220nF', page: 'P4', desc: '左声道 BYPASS 电容', pins: { '1': 'L_BYP', '2': 'GND' } },
  C_R_BYP: { lcsc: 'C16772', value: '220nF', page: 'P4', desc: '右声道 BYPASS 电容', pins: { '1': 'R_BYP', '2': 'GND' } },
  C_L_V1: { lcsc: 'C1525', value: '100nF', page: 'P4', desc: '左功放 VDD 去耦', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_L_V2: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '左功放 VDD 去耦', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_L_V3: { lcsc: 'C19702', value: '10uF', page: 'P4', desc: '左功放 VDD 储能', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_R_V1: { lcsc: 'C1525', value: '100nF', page: 'P4', desc: '右功放 VDD 去耦', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_R_V2: { lcsc: 'C52923', value: '1uF', page: 'P4', desc: '右功放 VDD 去耦', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  C_R_V3: { lcsc: 'C19702', value: '10uF', page: 'P4', desc: '右功放 VDD 储能', pins: { '1': 'AMP_SUPPLY', '2': 'GND' } },
  R_ENL: { lcsc: 'C11702', value: '1k', page: 'P4', desc: '左功放 EN 串阻', pins: { '1': 'AMP_EN_L_MCU', '2': 'AMP_EN_L' } },
  R_ENL2: { lcsc: 'C25741', value: '100k', page: 'P4', desc: '左功放 EN 下拉(默认关断)', pins: { '1': 'AMP_EN_L', '2': 'GND' } },
  R_ENR: { lcsc: 'C11702', value: '1k', page: 'P4', desc: '右功放 EN 串阻', pins: { '1': 'AMP_EN_R_MCU', '2': 'AMP_EN_R' } },
  R_ENR2: { lcsc: 'C25741', value: '100k', page: 'P4', desc: '右功放 EN 下拉(默认关断)', pins: { '1': 'AMP_EN_R', '2': 'GND' } },
  R_L_OP: { lcsc: 'C17168', value: '0Ω', page: 'P4', desc: '左 VO+ 串联隔离位', pins: { '1': 'L_VOP', '2': 'HP_L_P' } },
  R_L_ON: { lcsc: 'C17168', value: '0Ω', page: 'P4', desc: '左 VO- 串联隔离位', pins: { '1': 'L_VON', '2': 'HP_L_N' } },
  R_R_OP: { lcsc: 'C17168', value: '0Ω', page: 'P4', desc: '右 VO+ 串联隔离位', pins: { '1': 'R_VOP', '2': 'HP_R_P' } },
  R_R_ON: { lcsc: 'C17168', value: '0Ω', page: 'P4', desc: '右 VO- 串联隔离位', pins: { '1': 'R_VON', '2': 'HP_R_N' } },
  J3: { lcsc: 'C145803', value: 'PJ-612-6A', page: 'P4', desc: '左耳 6.35mm 绝缘插座 (1=Tip 3=Sleeve, 待实测核验)', pins: { '1': 'HP_L_P', '2': null, '3': 'HP_L_N', '4': null, '5': null, '6': null } },
  J4: { lcsc: 'C145803', value: 'PJ-612-6A', page: 'P4', desc: '右耳 6.35mm 绝缘插座 (1=Tip 3=Sleeve, 待实测核验)', pins: { '1': 'HP_R_P', '2': null, '3': 'HP_R_N', '4': null, '5': null, '6': null } },

  // ===== RESPONSE_DEBUG =====
  SW_RESP: { lcsc: 'C2885180', value: 'TS-1187A', page: 'P5', desc: '受试者应答按键', pins: { '1': 'RESP_SW', '2': 'GND' } },
  R_RPU: { lcsc: 'C25744', value: '10k', page: 'P5', desc: '应答上拉', pins: { '1': '3V3_D', '2': 'RESP_SW' } },
  R_RSER: { lcsc: 'C25076', value: '100Ω', page: 'P5', desc: '应答串阻', pins: { '1': 'RESP_SW', '2': 'RESP_KEY' } },
  C_RF: { lcsc: 'C318577', value: '10nF', page: 'P5', desc: '应答 RC 滤波', pins: { '1': 'RESP_SW', '2': 'GND' } },
  J5: { lcsc: 'C20504437', value: 'B2B-PH-K-S', page: 'P5', desc: '外接应答器接口 (无源干接点)', pins: { '1': 'RESP_SW', '2': 'GND' } }
};

// ---------- 测试点 ----------
export const TESTPOINTS = {
  TP_VBUS: { page: 'P1', net: 'VBUS', desc: 'VBUS 输入' },
  TP_BAT: { page: 'P1', net: 'BAT', desc: '电池电压' },
  TP_SYS: { page: 'P1', net: 'SYS', desc: '充电器系统输出' },
  TP_3V3D: { page: 'P1', net: '3V3_D', desc: '数字 3.3V' },
  TP_3V3A: { page: 'P1', net: '3V3_A', desc: '模拟 3.3V' },
  TP_AMP: { page: 'P1', net: 'AMP_SUPPLY', desc: '功放供电' },
  TP_AMPENL: { page: 'P4', net: 'AMP_EN_L', desc: '左功放使能' },
  TP_AMPENR: { page: 'P4', net: 'AMP_EN_R', desc: '右功放使能' },
  TP_HPLP: { page: 'P4', net: 'HP_L_P', desc: '左耳 VO+' },
  TP_HPLN: { page: 'P4', net: 'HP_L_N', desc: '左耳 VO-' },
  TP_HRPV: { page: 'P4', net: 'HP_R_P', desc: '右耳 VO+' },
  TP_HRNV: { page: 'P4', net: 'HP_R_N', desc: '右耳 VO-' },
  TP_EN: { page: 'P2', net: 'EN', desc: '模组 EN' },
  TP_U0TX: { page: 'P2', net: 'U0TX', desc: 'UART0 TX' },
  TP_U0RX: { page: 'P2', net: 'U0RX', desc: 'UART0 RX' },
  TP_BATS: { page: 'P2', net: 'BAT_SENSE', desc: '电池采样预留(ADC1_CH9, V1 仅测试点)' },
  TP_MCLK: { page: 'P3', net: 'I2S_MCLK', desc: 'I2S MCLK 12.288MHz' },
  TP_BCLK: { page: 'P3', net: 'I2S_BCLK', desc: 'I2S BCLK 3.072MHz' },
  TP_LRCK: { page: 'P3', net: 'I2S_LRCK', desc: 'I2S LRCK 48kHz' },
  TP_DIN: { page: 'P3', net: 'I2S_DOUT', desc: 'I2S 数据' },
  TP_DACL: { page: 'P3', net: 'DAC_L', desc: 'ES8388 LOUT1' },
  TP_DACR: { page: 'P3', net: 'DAC_R', desc: 'ES8388 ROUT1' },
  TP_RESP: { page: 'P5', net: 'RESP_SW', desc: '应答节点' },
  TP_GND1: { page: 'P1', net: 'GND', desc: 'GND' },
  TP_GND2: { page: 'P5', net: 'GND', desc: 'GND' }
};

export const TP_PART = { lcsc: 'C492400', value: 'TP', desc: '测试点 2.54mm 单针' };
