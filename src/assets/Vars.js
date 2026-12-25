import mortarPinRed from "./svg/mortar_pin_red.svg";
import mortarSymbolRed from "./svg/mortar_symbol_red.svg";
import mortarPinGreen from "./svg/mortar_pin_green.svg";
import mortarSymbolGreen from "./svg/mortar_symbol_green.svg";
import mortarPinBlue from "./svg/mortar_pin_blue.svg";
import mortarSymbolBlue from "./svg/mortar_symbol_blue.svg";
import mortarPin from "./svg/mortar_pin.svg";
import mortarSymbol from "./svg/mortar_symbol.svg";

import targetPinRed from "./svg/target_pin_red.svg";
import targetSymbolRed from "./svg/target_symbol_red.svg";
import targetPinGreen from "./svg/target_pin_green.svg";
import targetSymbolGreen from "./svg/target_symbol_green.svg";
import targetPinBlue from "./svg/target_pin_blue.svg";
import targetSymbolBlue from "./svg/target_symbol_blue.svg";
import targetPin from "./svg/target_pin.svg";
import targetSymbol from "./svg/target_symbol.svg";

import fobPinRed from "./svg/fob_pin_red.svg";
import fobSymbolRed from "./svg/fob_symbol_red.svg";
import fobPinGreen from "./svg/fob_pin_green.svg";
import fobSymbolGreen from "./svg/fob_symbol_green.svg";
import fobPinBlue from "./svg/fob_pin_blue.svg";
import fobSymbolBlue from "./svg/fob_symbol_blue.svg";
import fobPin from "./svg/fob_pin.svg";
import fobSymbol from "./svg/fob_symbol.svg";


/**
 * Small utility file exporting static values that are reused often
 * @type {number}
 */
export const ICON_SIZE = 48;
export const MIN_DISTANCE = 50;

export const FOB_RANGE = 150;
export const FOB_DISTANCE = 300;

export const SQUAD_NAME = "SQUAD";
export const SQUAD_VELOCITY = 109.890938;
export const SQUAD_MAX_DISTANCE = 1232;

export const PS_MORTAR_CONFIG = [
  {
    name: "德军 8cm",
    velocity: 120.0,
    maxDistance: 1467,
    minDistance: 100,
    rangeTable: null,
  },
  {
    name: "英军 3英寸",
    velocity: 120.0,
    maxDistance: 1467,
    minDistance: 100,
    rangeTable: null,
  },
  {
    name: "英军 4英寸",
    velocity: 167.0,
    maxDistance: 2818,
    minDistance: 200,
    rangeTable: null,
  },
  {
    name: "美军 6cm",
    velocity: 120.0,
    maxDistance: 1467,
    minDistance: 100,
    rangeTable: null,
  },
  {
    name: "日军 81mm",
    velocity: null,
    maxDistance: 1400,
    minDistance: 100,
    rangeTable: [
      [100, 1536],
      [150, 1519],
      [200, 1502],
      [250, 1485],
      [300, 1467],
      [350, 1450],
      [400, 1432],
      [450, 1415],
      [500, 1397],
      [550, 1378],
      [600, 1360],
      [650, 1341],
      [700, 1322],
      [750, 1302],
      [800, 1282],
      [850, 1262],
      [900, 1241],
      [950, 1219],
      [1000, 1196],
      [1050, 1172],
      [1100, 1147],
      [1150, 1121],
      [1200, 1092],
      [1250, 1062],
      [1300, 1027],
      [1350, 988],
      [1400, 939],
    ],
  },
  {
    name: "42式火箭炮",
    velocity: null,
    maxDistance: 2200,
    minDistance: 1000,
    rangeTable: [
      [1000, 50],
      [1400, 200],
      [1700, 300],
      [1900, 400],
      [2100, 500],
      [2150, 600],
      [2200, 700]
    ],
  },
  {
    name: "Sd.Kfz.251 装甲车 8cm",
    velocity: null,
    maxDistance: 1400,
    minDistance: 350,
    rangeTable: [
      [350, 660],
      [400, 650],
      [500, 600],
      [600, 550],
      [700, 500],
      [800, 450],
      [900, 400],
      [1000, 320],
      [1100, 270],
      [1200, 200],
      [1300, 100],
      [1400, 0]
    ],
  },
  {
    name: "QF 25磅炮",
    velocity: null,
    maxDistance: 3300,
    minDistance: 1000,
    rangeTable: [
      [1000, 42],
      [1100, 52],
      [1200, 60],
      [1300, 70],
      [1400, 80],
      [1500, 90],
      [1600, 111],
      [1700, 115],
      [1800, 130],
      [1900, 142],
      [2000, 160],
      [2100, 175],
      [2200, 193],
      [2300, 212],
      [2400, 235],
      [2500, 257],
      [2600, 285],
      [2700, 310],
      [2800, 345],
      [2900, 380],
      [3000, 415],
      [3100, 465],
      [3200, 530],
      [3300, 700],
    ],
  },
  {
    name: "布伦装甲车 2英寸",
    velocity: null,
    maxDistance: 450,
    minDistance: 100,
    rangeTable: [
      [100, 665],
      [150, 605],
      [200, 545],
      [250, 490],
      [300, 435],
      [350, 320],
      [400, 200],
      [450, 0]
    ],
  },
  // ---- IG18 / 92步兵炮 正式条目（低角/高角双表）----
  {
    name: "IG18 1号药",
    velocity: null,
    maxDistance: 390,
    minDistance: 120,
    rangeTable: null,
    rangeTableLow: [
      [120, 350],
      [220, 300],
      [300, 200],
      [390, 100],
    ],
    rangeTableHigh: [
      [120, 350],
      [220, 300],
      [300, 250],
      [390, 150],
    ],
  },
  {
    name: "IG18 2号药",
    velocity: null,
    maxDistance: 670,
    minDistance: 200,
    rangeTable: null,
    rangeTableLow: [
      [200, 350],
      [380, 300],
      [500, 250],
      [600, 200],
      [670, 100],
    ],
    rangeTableHigh: [
      [200, 350],
      [380, 300],
      [500, 250],
      [600, 200],
      [650, 150],
      [670, 100],
    ],
  },
  {
    name: "IG18 3号药",
    velocity: null,
    maxDistance: 900,
    minDistance: 280,
    rangeTable: null,
    rangeTableLow: [
      [280, 350],
      [500, 300],
      [690, 250],
      [800, 200],
      [900, 100],
    ],
    rangeTableHigh: [
      [280, 350],
      [500, 300],
      [690, 250],
      [800, 200],
      [890, 150],
      [900, 100],
    ],
  },
  {
    name: "IG18 4号药",
    velocity: null,
    maxDistance: 1130,
    minDistance: 340,
    rangeTable: null,
    rangeTableLow: [
      [340, 350],
      [610, 300],
      [850, 250],
      [1000, 200],
      [1130, 100],
    ],
    rangeTableHigh: [
      [340, 350],
      [610, 300],
      [850, 250],
      [1000, 200],
      [1100, 150],
      [1130, 100],
    ],
  },
  {
    name: "92步兵炮 1号药",
    velocity: null,
    maxDistance: 920,
    minDistance: 75,
    rangeTable: null,
    rangeTableLow: [
      [75, 0],
      [275, 50],
      [400, 100],
      [500, 150],
      [600, 200],
      [700, 300],
      [800, 400],
      [850, 500],
      [900, 600],
      [920, 700],
    ],
    rangeTableHigh: [
      [900, 800],
      [920, 700],
    ],
  },
  {
    name: "92步兵炮 2号药",
    velocity: null,
    maxDistance: 1200,
    minDistance: 100,
    rangeTable: null,
    rangeTableLow: [
      [100, 0],
      [375, 50],
      [550, 100],
      [700, 150],
      [800, 200],
      [975, 300],
      [1100, 400],
      [1200, 500],
    ],
    rangeTableHigh: [
      [1200, 800],
    ],
  },
  {
    name: "92步兵炮 3号药",
    velocity: null,
    maxDistance: 1600,
    minDistance: 125,
    rangeTable: null,
    rangeTableLow: [
      [125, 0],
      [500, 50],
      [750, 100],
      [900, 150],
      [1100, 200],
      [1300, 300],
      [1450, 400],
      [1550, 500],
      [1575, 600],
      [1600, 700],
    ],
    rangeTableHigh: [
      [1600, 800],
    ],
  },
  {
    name: "92步兵炮 4号药",
    velocity: null,
    maxDistance: 2100,
    minDistance: 150,
    rangeTable: null,
    rangeTableLow: [
      [150, 0],
      [750, 50],
      [1000, 100],
      [1200, 150],
      [1400, 200],
      [1700, 300],
      [1900, 400],
      [2000, 500],
      [2050, 600],
      [2100, 700],
    ],
    rangeTableHigh: [
      [2100, 800],
    ],
  },

  // ---- Chapter Red 模组曲射武器（炮镜 Range 表；high 为按末段曲率/仰角上限推测的镜像高角分支）----
  {
    name: "CR_BM-8-24 82mm火箭炮",
    velocity: null,
    maxDistance: 2404,
    minDistance: 200,
    rangeTable: [
      [200, 50],
      [400, 56],
      [600, 72],
      [800, 92],
      [1000, 132],
      [1200, 175],
      [1400, 220],
      [1600, 275],
      [1800, 345],
      [2000, 420],
      [2200, 530],
      [2400, 690],
      [2404, 698],
    ],
  },
  {
    name: "CR_sIG 33 150mm",
    velocity: null,
    maxDistance: 2195,
    minDistance: 200,
    rangeTable: [
      [200, 4],
      [400, 22],
      [600, 50],
      [800, 80],
      [1000, 115],
      [1200, 158],
      [1400, 208],
      [1600, 274],
      [1800, 368],
      [2000, 474],
      [2195, 740],
    ],
  },
  {
    name: "CR_Bison 150mm",
    velocity: null,
    maxDistance: 2195,
    minDistance: 200,
    rangeTable: [
      [200, 4],
      [400, 22],
      [600, 50],
      [800, 80],
      [1000, 115],
      [1200, 158],
      [1400, 208],
      [1600, 274],
      [1800, 368],
      [2000, 474],
      [2195, 740],
    ],
  },
  {
    name: "CR_Wespe 105mm",
    velocity: null,
    maxDistance: 3105,
    minDistance: 200,
    rangeTable: [
      [200, 0],
      [400, 2],
      [600, 9],
      [800, 21],
      [1000, 33],
      [1200, 48],
      [1400, 69],
      [1600, 91],
      [1800, 118],
      [2000, 151],
      [2200, 195],
      [2400, 242],
      [2600, 294],
      [2800, 360],
      [3000, 474],
      [3100, 576],
      [3105, 615],
    ],
  },
  {
    name: "CR_M30 122mm",
    velocity: null,
    maxDistance: 3085,
    minDistance: 200,
    rangeTable: [
      [200, 14],
      [400, 20],
      [600, 25],
      [800, 36],
      [1000, 48],
      [1200, 65],
      [1400, 88],
      [1600, 110],
      [1800, 145],
      [2000, 179],
      [2200, 218],
      [2400, 265],
      [2600, 320],
      [2800, 396],
      [3000, 500],
      [3085, 630],
    ],
  },
  {
    name: "CR_leFH 18 105mm",
    velocity: null,
    maxDistance: 3104,
    minDistance: 200,
    rangeTable: [
      [200, 0],
      [400, 5],
      [600, 13],
      [800, 25],
      [1000, 36],
      [1200, 52],
      [1400, 69],
      [1600, 96],
      [1800, 123],
      [2000, 157],
      [2200, 190],
      [2400, 242],
      [2600, 294],
      [2800, 360],
      [3000, 460],
      [3100, 566],
      [3104, 596],
    ],
  },
  {
    name: "CR_SU-76 76mm",
    velocity: null,
    maxDistance: 1814,
    minDistance: 200,
    rangeTable: [
      [200, -26],
      [400, -18],
      [600, -6],
      [800, 9],
      [1000, 31],
      [1200, 63],
      [1400, 107],
      [1600, 166],
      [1800, 252],
      [1814, 262],
    ],
  },
  {
    name: "CR_ISU-152 152mm",
    velocity: null,
    maxDistance: 2099,
    minDistance: 200,
    rangeTable: [
      [200, -9],
      [400, -4],
      [600, 5],
      [800, 18],
      [1000, 38],
      [1200, 58],
      [1400, 87],
      [1600, 129],
      [1800, 180],
      [2000, 255],
      [2099, 349],
    ],
  },
  {
    name: "CR_Zis-3 76mm",
    velocity: null,
    maxDistance: 2027,
    minDistance: 200,
    rangeTable: [
      [200, -5],
      [400, 3],
      [600, 16],
      [800, 29],
      [1000, 52],
      [1200, 81],
      [1400, 127],
      [1600, 188],
      [1800, 272],
      [2000, 412],
      [2027, 488],
    ],
  },

];

export const GRAVITY = 9.8;
export const MIL_TO_DEG_FACTOR = 360.0 / 6283.1853;
export const NATO_MIL_TO_DEG_FACTOR = 360 / 6400;
export const MAX_SUBTARGETS_COUNT = 49;

/**
 * @enum {number}
 */
export const PIN_TYPE = Object.freeze({
  UNKNOWN: -1,
  MORTAR: 0,
  TARGET: 1,
  SUBTARGET: 2,
  FOB: 3,
});

/**
 * @enum {number}
 */
export const TARGET_TYPE = Object.freeze({
  POINT: 0,
  LINE: 1,
  AREA: 2,
});

/**
 * @type {Object.<PIN_TYPE, string[][]>}
 */
const PIN_MAP = {};
PIN_MAP[PIN_TYPE.MORTAR] = [
  [mortarPinRed, mortarSymbolRed, "#F44336"],
  [mortarPinGreen, mortarSymbolGreen, "#4CAF50"],
  [mortarPinBlue, mortarSymbolBlue, "#2196F3"],
  [mortarPin, mortarSymbol, "#212121"],
];
PIN_MAP[PIN_TYPE.TARGET] = [
  [targetPinRed, targetSymbolRed, "#F44336"],
  [targetPinGreen, targetSymbolGreen, "#4CAF50"],
  [targetPinBlue, targetSymbolBlue, "#2196F3"],
  [targetPin, targetSymbol, "#212121"],
];
PIN_MAP[PIN_TYPE.FOB] = [
  [fobPinBlue, fobSymbolBlue, "#2196F3"],
  [fobPinRed, fobSymbolRed, "#F44336"],
];
export { PIN_MAP };

export const COLORS = Object.freeze({
  IN_RANGE: "#1B5E20",
  OUT_OF_RANGE: "#B71C1C",
  LINE_FIRE: "#F57F17",
  AREA_FIRE: "#F57F17",
  SUBTARGET: "#01579B",
  SUBTARGET_SELECTED: "#F57F17",
});
