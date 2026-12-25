/**
 * 自定义点位系统 —— 类型定义
 *
 * 设计说明：
 * - 本系统与 FOB 完全独立（FOB 仍在 PIN_TYPE.FOB 原系统中，双圈与逻辑不动）
 * - 点位渲染完全复刻 psmc 原生地图点位样式：
 *   CircleMarker / radius 8 / 黑色边框 #212121 / 半透明黄色填充 #FFEB3B 0.5
 *   + 永久文字浮窗（tooltip）
 * - 仅保留「自定义点位」一种入口，名称由用户填写
 */

export const MARK_TYPE = Object.freeze({
  CUSTOM: "custom",
});

/**
 * 点位类型列表（右键菜单第 4 列）
 * 注意：不再使用 SVG 图标，统一由 MarkPin 以 CircleMarker 绘制。
 * @type {{key:string,label:string,color:string,defaultRadius:number}[]}
 */
export const MARK_TYPES = Object.freeze([
  {
    key: MARK_TYPE.CUSTOM,
    label: "自定义点位",
    color: "#212121",
    defaultRadius: 0,
  },
]);

/**
 * 按 key 取类型定义
 * @param {string} key
 * @returns {object|undefined}
 */
export function getMarkType(key) {
  return MARK_TYPES.find((t) => t.key === key);
}

/**
 * 原生点位样式参数（复刻 SquadMap.getLocations 的实现，保持一致外观）
 */
export const NATIVE_MARK_STYLE = Object.freeze({
  radius: 8,
  color: "#212121",
  stroke: true,
  weight: 2,
  fillColor: "#FFEB3B",
  fillOpacity: 0.5,
});

/**
 * 文字浮窗配置（复刻原生）
 */
export const NATIVE_MARK_TOOLTIP = Object.freeze({
  permanent: true,
  direction: "top",
  offset: [0, -8],
});

export default MARK_TYPES;