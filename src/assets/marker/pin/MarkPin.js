import { Circle, CircleMarker } from "leaflet";

import MarkerHolder from "../MarkerHolder";
import { NATIVE_MARK_STYLE, NATIVE_MARK_TOOLTIP } from "../../MarkTypes";

/**
 * 自定义点位 Marker
 *
 * 渲染方式完全复刻 psmc 原生地图点位（SquadMap.getLocations）：
 *   CircleMarker / radius 8 / 黑色边框 #212121 weight 2
 *   / 半透明黄色填充 #FFEB3B fillOpacity 0.5
 *   / 永久文字浮窗 tooltip（direction top, offset [0,-8]）
 *
 * 关键说明（务必保留）：
 * 本类继承 MarkerHolder 而非 PinHolder。
 * 原因：PinHolder 构造函数会调用 pinToColor()/pinToSymbol()，
 * 这两个函数内部走 pinToPSC()，而 pinToPSC() 在 PIN_MAP 中找不到
 * 对应 iconUrl 时会 throw new Error。自定义点位不在 PIN_MAP 中，
 * 若继承 PinHolder 会一创建就崩溃。因此这里直接继承 MarkerHolder。
 */
export default class MarkPin extends MarkerHolder {
  /**
   * @param {Map} map - leaflet map
   * @param {LatLng} pos - 位置
   * @param {object} opts
   * @param {string} opts.markKey - 点位类型 key
   * @param {string} opts.name - 点位名称（浮窗文字）
   * @param {string} opts.note - 备注
   * @param {number} opts.radius - 范围圈半径，0 表示不显示
   * @param {boolean} opts.fromBuiltin - 是否由内置 locations 导入
   * @param {string} opts.id - 唯一 ID（导入时保留，新建时自动生成）
   */
  constructor(map, pos, opts = {}) {
    super(map, pos, true);
    this.markKey = opts.markKey || "custom";
    this.name = opts.name || "";
    this.note = opts.note || "";
    this.radius = opts.radius || 0;
    this.fromBuiltin = !!opts.fromBuiltin;
    if (opts.id) {
      this.id = opts.id;
    } else {
      MarkPin.__seq = (MarkPin.__seq || 0) + 1;
      this.id = `mark-${Date.now()}-${MarkPin.__seq}`;
    }
  }

  /**
   * 创建 CircleMarker（复刻原生样式）
   */
  _createMarker() {
    this.marker = new CircleMarker(this._pos, {
      draggable: this._draggable,
      radius: NATIVE_MARK_STYLE.radius,
      color: NATIVE_MARK_STYLE.color,
      stroke: NATIVE_MARK_STYLE.stroke,
      weight: NATIVE_MARK_STYLE.weight,
      fillColor: NATIVE_MARK_STYLE.fillColor,
      fillOpacity: NATIVE_MARK_STYLE.fillOpacity,
      interactive: true, // 需要可拖拽，故为 true
      clickable: true, // legacy support
    });
    // 绑定永久文字浮窗
    this._refreshTooltip();
  }

  /**
   * 刷新文字浮窗内容（名称 + 备注）
   */
  _refreshTooltip() {
    if (!this.marker) return;
    const label = this.name || "";
    if (label) {
      const text = this.note ? `${label} · ${this.note}` : label;
      this.marker.bindTooltip(text, NATIVE_MARK_TOOLTIP);
    } else {
      this.marker.unbindTooltip();
    }
  }

  /**
   * 更新名称/备注并刷新浮窗
   * @param {string} name
   * @param {string} note
   */
  updateInfo(name, note) {
    this.name = name || "";
    this.note = note || "";
    this._refreshTooltip();
  }

  /**
   * 设置新坐标（同步移动 marker、范围圈、浮窗）
   * @param {LatLng} latlng
   */
  setPos(latlng) {
    this.pos = latlng; // 走 MarkerHolder 的 pos setter，会移动 marker + attachments
    this._refreshTooltip();
  }

  /**
   * 范围圈（半径 > 0 才创建）
   */
  _createAttachments() {
    super._createAttachments();
    if (this.radius > 0) {
      this._attachments = [this._makeRing(this._pos, this.radius)];
    }
  }

  /**
   * 生成范围圈
   * @param {LatLng} pos
   * @param {number} r
   */
  _makeRing(pos, r) {
    return new Circle(pos, {
      draggable: "false",
      radius: r,
      color: NATIVE_MARK_STYLE.fillColor,
      fillOpacity: 0,
      dashArray: "6, 6",
      interactive: false,
      clickable: false, // legacy support
    });
  }

  /**
   * 更新范围圈半径（0 = 移除）
   * @param {number} r
   */
  setRadius(r) {
    const nr = Number(r) || 0;
    if (nr === this.radius) return;
    this.radius = nr;
    this._hideAttachments();
    this._attachments = [];
    if (this.radius > 0) {
      const ring = this._makeRing(this.pos, this.radius);
      this._attachments = [ring];
      this._map.addLayer(ring);
    }
  }

  /**
   * 拖拽中：浮窗跟随（MarkerHolder 的 _onDrag 已移动 marker 与 attachments）
   * @param {object} e
   */
  _onDrag(e) {
    super._onDrag(e);
    this._refreshTooltip();
  }

  /**
   * 序列化为可存档的普通对象
   */
  serialize() {
    const p = this.pos;
    return {
      id: this.id,
      markKey: this.markKey,
      name: this.name,
      note: this.note,
      radius: this.radius,
      lat: p.lat,
      lng: p.lng,
      fromBuiltin: this.fromBuiltin,
    };
  }
}