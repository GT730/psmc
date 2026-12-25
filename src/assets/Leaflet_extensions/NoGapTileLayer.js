/* eslint-disable no-underscore-dangle,no-multi-assign */
import {
  TileLayer, Browser, DomUtil, GridLayer, Point, Bounds,
} from "leaflet";

/**
 * TileLayer using Canvas for stitching. Gets rid of gaps when using fractional zoom.
 *
 * Original from: https://github.com/Leaflet/Leaflet.TileLayer.NoGap
 */
export default TileLayer.extend({

  options: {
    // @option dumpToCanvas: Boolean = true
    // Whether to dump loaded tiles to a `<canvas>` to prevent some rendering
    // artifacts. (Disabled by default in IE)
    dumpToCanvas: Browser.canvas && !Browser.ie,
  },

  /**
   * 拦掉越界瓦片请求。
   *
   * 地图 bounds 常常不是 256 的整数倍，Leaflet 在边缘会多要一圈，
   * 于是 /maps/<map>/4_16_x.jpg 这类索引越界的瓦片必然 404。
   *
   * 重要：这里**不能重写 createTile 返回自定义 canvas**。
   * 本类依赖 _onOpaqueTile → dumpPixels 把已加载的瓦片合成进 canvas，
   * 其触发条件是 Leaflet 在 `img.onload` 后派发 tileload，
   * 而只接受 img 元素。返回 canvas 等于打断合成链路 ——
   * 2026-10-24 就这么把整张地图打成了只剩 4 张瓦片（其余全灰）。
   *
   * 正确做法：覆写 _tileCoordsToKey 无关，改用 GridLayer 的原生机制 ——
   * 直接让 _isValidTile 返回 false，Leaflet 就不会为越界格子建 tile。
   */
  _isValidTile(coords) {
    if (!GridLayer.prototype._isValidTile.call(this, coords)) { return false; }
    const max = this._maxTileIndex(coords.z);
    return coords.x >= 0 && coords.y >= 0 && coords.x <= max && coords.y <= max;
  },

  /** 该级别下合法的最大瓦片索引（2^z - 1） */
  _maxTileIndex(zoom) {
    // zoom 必须是 >= 0 的整数；负数/小数时 (1<<z) 会溢出成错误值，
    // 那样会把合法瓦片也判成越界（表现为整片地图变灰）。
    const z = Math.floor(zoom);
    if (!Number.isFinite(z) || z < 0) { return -1; }
    return (2 ** z) - 1;
  },

  _onUpdateLevel(z, zoom) {
    if (this.options.dumpToCanvas) {
      this._levels[z].canvas.style.zIndex = this.options.maxZoom - Math.abs(zoom - z);
    }
  },

  _onRemoveLevel(z) {
    if (this.options.dumpToCanvas) {
      DomUtil.remove(this._levels[z].canvas);
    }
  },

  _onCreateLevel(level) {
    if (this.options.dumpToCanvas) {
      level.canvas = DomUtil.create("canvas", "leaflet-tile-container leaflet-zoom-animated", this._container);
      level.ctx = level.canvas.getContext("2d");
      this._resetCanvasSize(level);
    }
  },

  _removeTile(key) {
    if (this.options.dumpToCanvas) {
      const tile = this._tiles[key];
      const level = this._levels[tile.coords.z];
      const tileSize = this.getTileSize();

      if (level) {
        // Where in the canvas should this tile go?
        const offset = new Point(tile.coords.x, tile.coords.y)
          .subtract(level.canvasRange.min).scaleBy(this.getTileSize());

        level.ctx.clearRect(offset.x, offset.y, tileSize.x, tileSize.y);
      }
    }

    GridLayer.prototype._removeTile.call(this, key);
  },

  _resetCanvasSize(level) {
    const buff = this.options.keepBuffer;
    const pixelBounds = this._getTiledPixelBounds(this._map.getCenter());
    const tileRange = this._pxBoundsToTileRange(pixelBounds);
    const tileSize = this.getTileSize();

    tileRange.min = tileRange.min.subtract([buff, buff]); // This adds the no-prune buffer
    tileRange.max = tileRange.max.add([buff + 1, buff + 1]);

    const pixelRange = new Bounds(
      tileRange.min.scaleBy(tileSize),
      tileRange.max.add([1, 1]).scaleBy(tileSize), // This prevents an off-by-one when checking if tiles are inside
    );
    let mustRepositionCanvas = false;
    const neededSize = pixelRange.max.subtract(pixelRange.min);

    // Resize the canvas, if needed, and only to make it bigger.
    if (neededSize.x > level.canvas.width || neededSize.y > level.canvas.height) {
      // Resizing canvases erases the currently drawn content, I'm afraid.
      // To keep it, dump the pixels to another canvas, then display it on
      // top. This could be done with getImageData/putImageData, but that
      // would break for tainted canvases (in non-CORS tilesets)
      const oldSize = { x: level.canvas.width, y: level.canvas.height };
      // console.info('Resizing canvas from ', oldSize, 'to ', neededSize);

      const tmpCanvas = DomUtil.create("canvas");
      tmpCanvas.style.width = `${tmpCanvas.width = oldSize.x}px`;
      tmpCanvas.style.height = `${tmpCanvas.height = oldSize.y}px`;
      tmpCanvas.getContext("2d").drawImage(level.canvas, 0, 0);
      // var data = level.ctx.getImageData(0, 0, oldSize.x, oldSize.y);

      level.canvas.style.width = `${level.canvas.width = neededSize.x}px`;
      level.canvas.style.height = `${level.canvas.height = neededSize.y}px`;
      level.ctx.drawImage(tmpCanvas, 0, 0);
      // level.ctx.putImageData(data, 0, 0, 0, 0, oldSize.x, oldSize.y);
    }

    // Translate the canvas contents if it's moved around
    if (level.canvasRange) {
      const offset = level.canvasRange.min.subtract(tileRange.min).scaleBy(this.getTileSize());

      // console.info('Offsetting by ', offset);

      if (!Browser.safari) {
        // By default, canvases copy things "on top of" existing pixels, but we want
        // this to *replace* the existing pixels when doing a drawImage() call.
        // This will also clear the sides, so no clearRect() calls are needed to make room
        // for the new tiles.
        level.ctx.globalCompositeOperation = "copy";
        level.ctx.drawImage(level.canvas, offset.x, offset.y);
        level.ctx.globalCompositeOperation = "source-over";
      } else {
        // Safari clears the canvas when copying from itself :-(
        if (!this._tmpCanvas) {
          const t = this._tmpCanvas = DomUtil.create("canvas");
          t.width = level.canvas.width;
          t.height = level.canvas.height;
          this._tmpContext = t.getContext("2d");
        }
        this._tmpContext.clearRect(0, 0, level.canvas.width, level.canvas.height);
        this._tmpContext.drawImage(level.canvas, 0, 0);
        level.ctx.clearRect(0, 0, level.canvas.width, level.canvas.height);
        level.ctx.drawImage(this._tmpCanvas, offset.x, offset.y);
      }

      mustRepositionCanvas = true; // Wait until new props are set
    }

    level.canvasRange = tileRange;
    level.canvasPxRange = pixelRange;
    level.canvasOrigin = pixelRange.min;

    console.log("Canvas tile range: ", level, tileRange.min, tileRange.max);
    console.log("Canvas pixel range: ", pixelRange.min, pixelRange.max);
    console.log("Level origin: ", level.origin);

    if (mustRepositionCanvas) {
      this._setCanvasZoomTransform(level, this._map.getCenter(), this._map.getZoom());
    }
  },


  // / set transform/position of canvas, in addition to the transform/position of the individual tile container
  _setZoomTransform(level, center, zoom) {
    TileLayer.prototype._setZoomTransform.call(this, level, center, zoom);
    if (this.options.dumpToCanvas) {
      this._setCanvasZoomTransform(level, center, zoom);
    }
  },


  // This will get called twice:
  // * From _setZoomTransform
  // * When the canvas has shifted due to a new tile being loaded
  _setCanvasZoomTransform(level, center, zoom) {
    // console.log('_setCanvasZoomTransform', level, center, zoom);
    if (!level.canvasOrigin) { return; }
    const scale = this._map.getZoomScale(zoom, level.zoom);
    const translate = level.canvasOrigin.multiplyBy(scale).subtract(this._map._getNewPixelOrigin(center, zoom)).round();

    if (Browser.any3d) {
      DomUtil.setTransform(level.canvas, translate, scale);
    } else {
      DomUtil.setPosition(level.canvas, translate);
    }
  },

  _onOpaqueTile(tile) {
    if (!this.options.dumpToCanvas) { return; }

    this.dumpPixels(tile.coords, tile.el);

    // Do not remove the tile itself, as it is needed to check if the whole
    // level (and its canvas) should be removed (via level.el.children.length)
    tile.el.style.display = "none";
  },

  // @section Extension methods
  // @uninheritable

  // @method dumpPixels(coords: Object, imageSource: CanvasImageSource): this
  // Dumps pixels from the given `CanvasImageSource` into the layer, into
  // the space for the tile represented by the `coords` tile coordinates (an object
  // like `{x: Number, y: Number, z: Number}`; the image source must have the
  // same size as the `tileSize` option for the layer. Has no effect if `dumpToCanvas`
  // is `false`.
  dumpPixels(coords, imageSource) {
    const level = this._levels[coords.z];
    const tileSize = this.getTileSize();

    if (!level.canvasRange || !this.options.dumpToCanvas) { return; }

    // Check if the tile is inside the currently visible map bounds
    // There is a possible race condition when tiles are loaded after they
    // have been panned outside of the map.
    if (!level.canvasRange.contains(coords)) {
      this._resetCanvasSize(level);
    }

    // Where in the canvas should this tile go?
    const offset = new Point(coords.x, coords.y).subtract(level.canvasRange.min).scaleBy(this.getTileSize());

    try {
      level.ctx.drawImage(imageSource, offset.x, offset.y, tileSize.x, tileSize.y);
    } catch (e) {
      console.warn("drawing on canvas failed:", e);
    }

    // TODO: Clear the pixels of other levels' canvases where they overlap
    // this newly dumped tile.
  },


});
