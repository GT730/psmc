<template>
  <v-app :dark="themeState.isDark">
    <!--CONTENT PLANE-->
    <v-content
      class="absolute-layer"
      style="position: fixed">

      <!--WRAPPER DIV-->
      <div
        class="absolute-layer"
        style="display: flex; flex-direction: column;">

        <!--MAP LAYERS-->
        <div style="display: flex; flex: 1 0 auto; position: relative">


          <div class="absolute-layer">
            <!--this div is at the top of the content plane and contains the toolbar and the quickmode buttons.
          it wrap the quickmode buttons below the toolbar, when there is not enough space.-->
            <div
              class="mt-3"
              style="position: absolute; left: 0; right: 0; display: flex; flex: 1 0 auto; flex-wrap: wrap">

              <!--FLOATING TOOLBAR-->
              <div style="display: flex; flex: 0 1 auto; align-items: baseline">
                <v-toolbar
                  dense
                  floating
                  style="z-index: 1"
                >
                  <v-toolbar-side-icon @click.stop="drawer = !drawer">
                    <v-icon
                      v-if="ravenError"
                      color="#b71c1c">warning</v-icon>
                    <v-icon v-else>menu</v-icon>
                  </v-toolbar-side-icon>
                  <!--<img src="/img/svg/icon.svg" width="40px">-->
                  <v-toolbar-title>
                    <v-select
                      ref="mapSelect"
                      class="pa-0"
                      :items="maps"
                      :loading="!hideLoadingBar && loading"
                      append-icon="map"
                      single-line
                      v-model="selectedMap"
                      item-value="text"
                      :menu-props="mapMenuProps"
                      @click:append="ensureAllMapItems"
                      @focus="ensureAllMapItems"
                      @mousedown="ensureAllMapItems"
                      hide-details
                    />
                  </v-toolbar-title>
                </v-toolbar>
              </div>


              <!-- QUICK MODE MORTAR/TARGET REMOVE BUTTONS (TOP RIGHT) -->
              <div
                class="mr-2"
                style="display: flex; flex-direction: column; flex: 1 0 auto; align-items: flex-end; z-index: 1">
                <v-btn
                  icon
                  @click="removeMortar(0)"
                  style="pointer-events: all"
                  v-if="mortar"
                  class="mt-2"
                  color="grey darken-4">
                  <v-badge
                    color="red"
                    right
                    overlap>
                    <v-icon slot="badge">clear</v-icon>
                    <img
                      :src="mortar.symbolUrl"
                      style="width: 36px;">
                  </v-badge>
                </v-btn>
                <v-btn
                  icon
                  @click="removeTarget(0)"
                  style="pointer-events: all"
                  v-if="target"
                  class="mt-2"
                  color="grey darken-4">
                  <v-badge
                    color="red"
                    right
                    overlap>
                    <v-icon slot="badge">clear</v-icon>
                    <img
                      :src="target.symbolUrl"
                      style="width: 36px;">
                  </v-badge>
                </v-btn>
              </div>
            </div>

            <!--BOTTOM LEFT MOUSE KEYPAD-->
            <div
              class="ma-3 px-1 grey darken-4 font-mono elevation-1"
              style="z-index: 1; position: absolute; left: 0; bottom: 54px"
              v-if="showKeypadTimeout">
              {{ mouseKeypad }}
            </div>

            <!--BOTTOM RIGHT FLOATING ACTION BUTTON-->
            <v-dialog
              v-model="placePinVars.dialog"
              max-width="380"
              content-class="pd-dialog"
              style="position: absolute; right: 0; bottom: 0">
              <v-btn
                fab
                slot="activator"
                color="primary"
                style="z-index: 1"
                class="ma-3">
                <v-icon style="width: 24px; height: 24px">add</v-icon>
              </v-btn>
              <v-card class="pd-card">
                <div class="pd-header">
                  <span class="pd-header__title">添加迫击炮 / 目标</span>
                  <span class="pd-header__sub">点击图标切换颜色</span>
                </div>
                <div class="pd-body">
                  <div class="pd-field">
                    <div class="pd-label">迫击炮位置</div>
                    <div class="pd-input-row">
                      <v-btn
                        icon
                        class="pd-color-btn"
                        @click="placePinVars.mIndex = (placePinVars.mIndex + 1) % 4">
                        <img
                          :src="colors.symbol.mortar[placePinVars.mIndex]"
                          style="width: 34px;">
                      </v-btn>
                      <v-text-field
                        v-model="placePinVars.mText"
                        :error="placePinVars.mError"
                        class="pd-input pd-input--kp"
                        flat hide-details single-line
                        placeholder="A01-3-3-7"
                        @input="placePinVars.mText = formatKP(placePinVars.mText, PIN_TYPE.MORTAR)"/>
                      <v-btn
                        icon
                        class="pd-add-btn"
                        :disabled="placePinVars.mError || !placePinVars.mText"
                        @click="placePin(placePinVars.mText, placePinVars.mIndex, PIN_TYPE.MORTAR)"
                        @click.stop="placePinVars.mText = undefined">
                        <v-icon>add</v-icon>
                      </v-btn>
                    </div>
                  </div>
                  <div class="pd-field">
                    <div class="pd-label">目标位置</div>
                    <div class="pd-input-row">
                      <v-btn
                        icon
                        class="pd-color-btn"
                        @click="placePinVars.tIndex = (placePinVars.tIndex + 1) % 4">
                        <img
                          :src="colors.symbol.target[placePinVars.tIndex]"
                          style="width: 34px;">
                      </v-btn>
                      <v-text-field
                        v-model="placePinVars.tText"
                        :error="placePinVars.tError"
                        class="pd-input pd-input--kp"
                        flat hide-details single-line
                        placeholder="B13-3-7"
                        @input="placePinVars.tText = formatKP(placePinVars.tText, PIN_TYPE.TARGET)"/>
                      <v-btn
                        icon
                        class="pd-add-btn"
                        :disabled="placePinVars.tError || !placePinVars.tText"
                        @click="placePin(placePinVars.tText, placePinVars.tIndex, PIN_TYPE.TARGET)"
                        @click.stop="placePinVars.tText = undefined">
                        <v-icon>add</v-icon>
                      </v-btn>
                    </div>
                  </div>
                </div>
                <div class="pd-actions">
                  <v-spacer/>
                  <v-btn flat small class="pd-btn" @click.native="placePinVars.dialog = false">关闭</v-btn>
                </div>
              </v-card>
            </v-dialog>

            <!--CONTEXT MENU (右键菜单：半透明毛玻璃 + 三区横排)-->
            <v-menu
              v-model="showMenu"
              absolute
              :open-on-click="false"
              :position-x="menuPos.x"
              :position-y="menuPos.y">
              <div class="ctx-menu">
                <!--标题栏-->
                <div class="ctx-menu__header">
                  <span class="ctx-menu__title">放置标记</span>
                  <span class="ctx-menu__hint">{{ menuKeypad }}</span>
                </div>
                <div class="ctx-menu__body">
                  <!--区1：迫击炮-->
                  <div class="ctx-menu__group">
                    <div class="ctx-menu__group-label">迫击炮</div>
                    <div class="ctx-menu__row">
                      <button
                        type="button"
                        class="ctx-menu__btn"
                        v-for="(mUrl, i) in colors.symbol.mortar"
                        :key="'m' + i"
                        @click="placePin(menuLatlng, i, PIN_TYPE.MORTAR)"
                        :title="'迫击炮 ' + (i + 1)">
                        <img :src="mUrl" width="40px" height="40px" alt="">
                      </button>
                    </div>
                  </div>
                  <!--分隔线-->
                  <div class="ctx-menu__sep"></div>
                  <!--区2：目标-->
                  <div class="ctx-menu__group">
                    <div class="ctx-menu__group-label">目标</div>
                    <div class="ctx-menu__row">
                      <button
                        type="button"
                        class="ctx-menu__btn"
                        v-for="(tUrl, i) in colors.symbol.target"
                        :key="'t' + i"
                        @click="placePin(menuLatlng, i, PIN_TYPE.TARGET)"
                        :title="'目标 ' + (i + 1)">
                        <img :src="tUrl" width="40px" height="40px" alt="">
                      </button>
                    </div>
                  </div>
                  <!--分隔线-->
                  <div class="ctx-menu__sep"></div>
                  <!--区3：其他（FOB + 自定义点位）-->
                  <div class="ctx-menu__group">
                    <div class="ctx-menu__group-label">其他</div>
                    <div class="ctx-menu__row">
                      <button
                        type="button"
                        class="ctx-menu__btn"
                        v-for="(fUrl, i) in colors.symbol.fob"
                        :key="'f' + i"
                        @click="placePin(menuLatlng, i, PIN_TYPE.FOB)"
                        title="FOB">
                        <img :src="fUrl" width="40px" height="40px" alt="">
                      </button>
                      <button
                        type="button"
                        class="ctx-menu__btn"
                        v-for="mt in markTypes"
                        :key="mt.key"
                        @click="openMarkDialog(mt.key)"
                        :title="mt.label">
                        <svg width="40" height="40" viewBox="0 0 40 40">
                          <circle cx="20" cy="20" r="8" fill="#FFEB3B" fill-opacity="0.5" stroke="#212121" stroke-width="2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <!--底部提示-->
                <div class="ctx-menu__footer">右键地图可关闭</div>
              </div>
            </v-menu>

            <!--MARK MANAGER DIALOG (点位管理：编辑名称/备注/坐标/范围/删除)-->
            <v-dialog
              v-model="markMgrDialog"
              max-width="940"
              scrollable
              content-class="pd-dialog">
              <v-card class="pd-card">
                <div class="pd-header">
                  <span class="pd-header__icon">
                    <svg width="18" height="18" viewBox="0 0 40 40">
                      <circle cx="20" cy="20" r="9" fill="#FFEB3B" fill-opacity="0.5" stroke="#212121" stroke-width="3"/>
                    </svg>
                  </span>
                  <span class="pd-header__title">点位管理</span>
                  <span class="pd-header__sub">{{ selectedMap }} · 共 {{ markMgrRows.length }} 个</span>
                </div>
                <div class="pd-body pd-body--scroll" style="max-height:62vh">
                  <div v-if="markMgrRows.length === 0" class="pd-empty">
                    当前地图没有点位
                  </div>
                  <div
                    v-for="(r, i) in markMgrRows"
                    :key="r.id"
                    class="pd-row"
                    :class="{ 'pd-row--deleted': r._deleted }">
                    <div class="pd-row__top">
                      <span class="pd-row__badge">
                        <svg width="14" height="14" viewBox="0 0 40 40">
                          <circle cx="20" cy="20" r="9" fill="#FFEB3B" fill-opacity="0.5" stroke="#212121" stroke-width="3"/>
                        </svg>
                        {{ markTypeLabel(r.markKey) }}
                      </span>
                      <span class="pd-row__seq">#{{ i + 1 }}</span>
                      <v-spacer/>
                      <v-btn small flat class="pd-mini-btn" :disabled="r._deleted" @click="locateMark(r)">
                        <v-icon small left>my_location</v-icon>定位
                      </v-btn>
                      <v-btn small flat class="pd-mini-btn"
                        :class="r._deleted ? 'pd-mini-btn--undo' : 'pd-mini-btn--del'"
                        @click="toggleDeleteMarkRow(i)">
                        <v-icon small left>{{ r._deleted ? "undo" : "delete" }}</v-icon>
                        {{ r._deleted ? "撤销" : "删除" }}
                      </v-btn>
                    </div>

                    <div class="pd-row__grid pd-row__grid--2">
                      <div class="pd-field">
                        <div class="pd-label">名称</div>
                        <v-text-field
                          v-model="r.name"
                          class="pd-input"
                          solo-inverted flat hide-details single-line
                          placeholder="点位名称"
                          :disabled="r._deleted"/>
                      </div>
                      <div class="pd-field">
                        <div class="pd-label">备注</div>
                        <v-text-field
                          v-model="r.note"
                          class="pd-input"
                          solo-inverted flat hide-details single-line
                          placeholder="选填"
                          :disabled="r._deleted"/>
                      </div>
                    </div>

                    <div class="pd-row__grid pd-row__grid--3">
                      <div class="pd-field">
                        <div class="pd-label">纬度</div>
                        <v-text-field
                          v-model.number="r.lat"
                          class="pd-input pd-input--num"
                          solo-inverted flat hide-details single-line
                          type="number"
                          :disabled="r._deleted"/>
                      </div>
                      <div class="pd-field">
                        <div class="pd-label">经度</div>
                        <v-text-field
                          v-model.number="r.lng"
                          class="pd-input pd-input--num"
                          solo-inverted flat hide-details single-line
                          type="number"
                          :disabled="r._deleted"/>
                      </div>
                      <div class="pd-field">
                        <div class="pd-label">范围 <span class="pd-unit">米</span></div>
                        <v-text-field
                          v-model.number="r.radius"
                          class="pd-input pd-input--num"
                          solo-inverted flat hide-details single-line
                          type="number"
                          min="0"
                          :disabled="r._deleted"/>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="pd-actions">
                  <span class="pd-actions__hint">修改后点「保存全部」生效</span>
                  <v-spacer/>
                  <v-btn flat small class="pd-btn" @click.native="cancelMarkManager()">取消</v-btn>
                  <v-btn flat small class="pd-btn pd-btn--primary" @click.native="saveMarkManager()">保存全部</v-btn>
                </div>
              </v-card>
            </v-dialog>

            <!--MARK IO DIALOG (文本导入/导出)-->
            <v-dialog
              v-model="markIoDialog"
              max-width="680"
              content-class="pd-dialog">
              <v-card class="pd-card">
                <div class="pd-header">
                  <span class="pd-header__title">点位导入 / 导出</span>
                  <span class="pd-header__sub">JSON</span>
                </div>
                <div class="pd-body">
                  <div class="pd-hint-block">
                    导出：点下方按钮或直接复制文本。导入：粘贴 JSON，选模式后点「导入」。
                  </div>

                  <div class="pd-field">
                    <div class="pd-label">导出</div>
                    <div class="pd-btns">
                      <v-btn small flat class="pd-btn" @click="exportMarksClipboard()">导出到剪贴板</v-btn>
                      <v-btn small flat class="pd-btn" @click="exportMarksAll()">导出全部文件</v-btn>
                      <v-btn small flat class="pd-btn" @click="exportMarksCurrent()">导出本图文件</v-btn>
                    </div>
                  </div>

                  <div class="pd-field">
                    <div class="pd-label">导入模式</div>
                    <v-radio-group v-model="markIoMode" row class="pd-radio">
                      <v-radio label="合并" value="merge"/>
                      <v-radio label="覆盖" value="overwrite"/>
                    </v-radio-group>
                  </div>

                  <div class="pd-field">
                    <div class="pd-label">JSON 文本</div>
                    <v-textarea
                      v-model="markIoText"
                      class="pd-input pd-textarea"
                      solo-inverted flat hide-details
                      rows="10"
                      placeholder="在此粘贴 JSON"/>
                  </div>

                  <div v-if="markIoMsg" class="pd-msg">{{ markIoMsg }}</div>
                </div>
                <div class="pd-actions">
                  <v-btn flat small class="pd-btn" @click.native="markIoDialog = false">关闭</v-btn>
                  <v-spacer/>
                  <v-btn flat small class="pd-btn pd-btn--primary" @click.native="importMarksFromText()">导入</v-btn>
                </div>
              </v-card>
            </v-dialog>

            <!--MARK INFO DIALOG (放置点位：名称/备注/范围圈半径)-->
            <v-dialog
              v-model="markDialog"
              max-width="440"
              content-class="pd-dialog">
              <v-card class="pd-card">
                <!--标题：类型图标 + 类型名-->
                <div class="pd-header">
                  <span class="pd-header__icon">
                    <svg width="18" height="18" viewBox="0 0 40 40">
                      <circle cx="20" cy="20" r="9" fill="#FFEB3B" fill-opacity="0.5" stroke="#212121" stroke-width="3"/>
                    </svg>
                  </span>
                  <span class="pd-header__title">{{ markTypeLabel(markDraft.key) }}</span>
                  <span class="pd-header__sub">放置新点位</span>
                </div>

                <div class="pd-body">
                  <!--名称-->
                  <div class="pd-field">
                    <div class="pd-label">名称<span class="pd-req">*</span></div>
                    <v-text-field
                      v-model="markDraft.name"
                      class="pd-input"
                      solo-inverted
                      flat
                      hide-details
                      single-line
                      placeholder="例：A 点弹药库"/>
                  </div>

                  <!--备注-->
                  <div class="pd-field">
                    <div class="pd-label">备注</div>
                    <v-text-field
                      v-model="markDraft.note"
                      class="pd-input"
                      solo-inverted
                      flat
                      hide-details
                      single-line
                      placeholder="选填，显示在地图浮窗上"/>
                  </div>

                  <!--范围圈半径-->
                  <div class="pd-field">
                    <div class="pd-label">
                      范围圈半径
                      <span class="pd-unit">单位：米</span>
                    </div>
                    <v-layout row align-center>
                      <v-text-field
                        v-model.number="markDraft.radius"
                        class="pd-input"
                        solo-inverted
                        flat
                        hide-details
                        single-line
                        type="number"
                        min="0"
                        placeholder="0"
                        style="max-width:130px"/>
                      <span class="pd-hint">0 = 不显示范围圈</span>
                    </v-layout>
                  </div>

                  <!--坐标位置（只读，告知落点）-->
                  <div class="pd-field">
                    <div class="pd-label">落点坐标</div>
                    <div class="pd-coord">
                      <span class="pd-coord__k">纬度</span>
                      <span class="pd-coord__v">{{ markDraftLat }}</span>
                      <span class="pd-coord__k">经度</span>
                      <span class="pd-coord__v">{{ markDraftLng }}</span>
                    </div>
                  </div>
                </div>

                <div class="pd-actions">
                  <v-btn flat small class="pd-btn" @click.native="cancelMark()">取消</v-btn>
                  <v-spacer/>
                  <v-btn flat small class="pd-btn pd-btn--primary" @click.native="confirmMark()">确定</v-btn>
                </div>
              </v-card>
            </v-dialog>

            <!--ABOUT DIALOG-->
            <v-dialog
              v-model="aboutDialog"
              max-width="460"
              content-class="pd-dialog">
              <v-card class="pd-card">
                <v-card-title class="about-title">
                  {{ postScriptum ? "PostScriptumMC" : "SquadMC" }}
                </v-card-title>
                <v-card-text class="about-body">
                  <div>Squad44 迫击炮瞄准计算器</div>
                  <div class="about-meta">版本 {{ appVersion }} · by GT730</div>
                </v-card-text>
                <v-divider/>
                <v-card-actions>
                  <v-btn
                    flat
                    small
                    class="about-github-btn"
                    @click.native="openGitHub()">
                    <img
                      :src="githubIcon"
                      width="18px"
                      style="margin-right: 6px">
                    GitHub
                  </v-btn>
                  <v-spacer/>
                  <v-btn
                    flat
                    small
                    @click.native="aboutDialog = false">关闭</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!--CHANGELOG DIALOG-->
            <v-dialog
              v-model="changelogDialog"
              scrollable
              max-width="660px"
              content-class="pd-dialog">
              <v-card class="pd-card">
                <div class="pd-header">
                  <span class="pd-header__title">更新日志</span>
                  <span class="pd-header__sub">Changelog</span>
                </div>
                <v-card-text class="pd-changelog">
                  <Changelog/>
                </v-card-text>
                <div class="pd-actions">
                  <v-spacer/>
                  <v-btn flat small class="pd-btn" @click.native="changelogDialog = false">关闭</v-btn>
                </div>
              </v-card>
            </v-dialog>
          </div>

          <div
            id="map"
            class="absolute-layer"
            style="z-index: 0"/>
        </div>


        <!--FOOTER WITH MORTAR SETTINGS-->
        <!--移动端即使还没放置标记也保留一条操作条：否则底部整块空白，
            用户既看不到密位、也不知道下一步该点右下角 + 放标记。-->
        <v-footer
          height="auto"
          v-if="mortar && target"
          class="psmc-footer"
          style="display: flex; flex: 0 0 auto">
          <!--POINT FIRE LAYOUT-->
          <div
            class="flex row"
            v-if="!secondaryTarget || targetType === TARGET_TYPE.POINT">
            <v-speed-dial>
              <v-btn
                icon
                slot="activator"
                color="grey darken-3">
                <img
                  :src="mortar.symbolUrl"
                  style="width: 48px;">
              </v-btn>
              <v-btn
                icon
                v-for="(aMortar, index) in placedMortars"
                :key="index"
                v-if="mortar && aMortar.symbolUrl !== mortar.symbolUrl"
                @click="mortar = placedMortars[index]"
              >
                <img
                  :src="aMortar.symbolUrl"
                  style="width: 48px;">
              </v-btn>
            </v-speed-dial>
            <v-icon small>arrow_forward</v-icon>
            <v-speed-dial v-if="target">
              <v-btn
                icon
                slot="activator"
                color="grey darken-3">
                <img
                  :src="target.symbolUrl"
                  style="width: 48px;">
              </v-btn>
              <v-btn
                icon
                v-for="(aTarget, index) in placedTargets"
                :key="index"
                v-if="target && aTarget.symbolUrl !== target.symbolUrl"
                @click="target = placedTargets[index]">
                <img
                  :src="aTarget.symbolUrl"
                  style="width: 48px;">
              </v-btn>
            </v-speed-dial>
            <table class="font-mono">
              <tr style="font-size: small; opacity: 0.7" >
                <td
                  class="px-1"
                  align="right">{{ DOMdist }}</td>
                <td
                  class="px-1"
                  align="left">{{ DOMhDelta }}</td>
              </tr>
              <tr style="font-size: large">
                <td
                  class="px-1"
                  align="right">{{ DOMbearing }}</td>
                <td
                  class="px-1"
                  align="left">{{ DOMelevation }}</td>
              </tr>
            </table>
          </div>

          <!--LINE/AREA FIRE LAYOUT-->
          <div
            v-else
            class="flex row">
            <div class="flex column">
              <div class="flex row">
                <v-speed-dial>
                  <v-btn
                    icon
                    slot="activator"
                    class="mb-0"
                    color="grey darken-3">
                    <img
                      :src="mortar.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                  <v-btn
                    icon
                    v-for="(aMortar, index) in placedMortars"
                    :key="index"
                    @click="mortar = placedMortars[index]"
                  >
                    <img
                      :src="aMortar.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                </v-speed-dial>
              </div>
              <div class="flex row">
                <v-speed-dial v-if="target">
                  <v-btn
                    icon
                    slot="activator"
                    class="mt-0 mr-1"
                    color="grey darken-3">
                    <img
                      :src="secondaryTarget.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                  <v-btn
                    icon
                    v-for="(aTarget, index) in placedTargets"
                    :key="index"
                    v-if="aTarget !== target"
                    @click="secondaryTarget = placedTargets[index]">
                    <img
                      :src="aTarget.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                </v-speed-dial>
                <div
                  class="font-mono mx-1"
                  style="font-size: large; align-self: flex-start">⊥</div>
                <v-speed-dial v-if="targetType !== TARGET_TYPE.POINT && secondaryTarget">
                  <v-btn
                    icon
                    slot="activator"
                    class="mt-0 ml-1"
                    color="grey darken-3">
                    <img
                      :src="target.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                  <v-btn
                    icon
                    v-for="(aTarget, index) in placedTargets"
                    :key="index"
                    v-if="aTarget !== secondaryTarget"
                    @click="target = placedTargets[index]">
                    <img
                      :src="aTarget.symbolUrl"
                      style="width: 48px;">
                  </v-btn>
                </v-speed-dial>
              </div>
            </div>
            <table class="font-mono">
              <tr
                align="center"
                style="font-size: small; color: #9e9e9e">
                <td colspan="2">
                  <div class="flex row">
                    <v-btn
                      icon
                      small
                      class="flex my-1"
                      color="grey darken-3"
                      :disabled="currentSubTarget <= 0">
                      <v-icon @click="currentSubTarget--">keyboard_arrow_left</v-icon>
                    </v-btn>
                    第 {{ pad(currentSubTarget + 1, 3) }} / {{ pad(subTargetsHolder.targets.length, 3) }} 轮
                    <v-btn
                      icon
                      small
                      class="flex my-1"
                      color="grey darken-3"
                      :disabled="currentSubTarget >= subTargetsHolder.targets.length - 1">
                      <v-icon @click="currentSubTarget++">keyboard_arrow_right</v-icon>
                    </v-btn>
                  </div>
                </td>
              </tr>
              <tr >
                <td
                  align="center"
                  style="font-size: large"
                >{{ DOMbearing }} {{ DOMelevation }}</td>
              </tr>
            </table>
          </div>
        </v-footer>

        <!--移动端：尚未放齐迫击炮与目标时的引导条（占掉原空白区域，给出明确下一步）-->
        <div
          v-if="isMobile && !(mortar && target)"
          class="psmc-mhint">
          <span class="psmc-mhint__txt">
            点右下角 <b>+</b> 放置{{ mortar ? "目标" : "迫击炮" }}
          </span>
          <button
            type="button"
            class="psmc-mhint__btn"
            @click="placePinVars.dialog = true">开始</button>
        </div>
      </div>
      <!--HEIGHTMAP CANVAS-->
      <canvas id="heightmap"/>
    </v-content>

    <!--FOOTER CONTAINING MORTAR SETTINGS-->


    <!--NAVIGATION DRAWER WITH SETTINGS-->
    <v-navigation-drawer
      v-model="drawer"
      fixed
      app
      :width="drawerWidth"
      :touchless="!drawer"
      disable-resize-watcher
      disable-route-watcher
      :mobile-break-point="640"
      class="psmc-drawer"
      style="max-height: 100%; display: flex; flex-direction: column"
    >
      <!--APP TITLE-->
      <v-toolbar dense>
        <v-toolbar-title
          class="flex"
          style="flex-grow: 1; justify-content: space-between">
          {{ postScriptum ? "PostScriptumMC" : "SquadMC" }}
        </v-toolbar-title>
      </v-toolbar>

      <!--APPEARANCE / THEME-->
      <div class="drawer-sec">
        <div class="drawer-field">
          <div class="drawer-label">
            <v-icon class="drawer-label__icon">brightness_6</v-icon>
            外观主题
          </div>
          <v-btn-toggle
            v-model="themeState.mode"
            mandatory
            class="drawer-toggle theme-toggle">
            <v-btn flat value="auto">自动</v-btn>
            <v-btn flat value="light">浅色</v-btn>
            <v-btn flat value="dark">深色</v-btn>
          </v-btn-toggle>
        </div>
      </div>

      <!--ERROR DETECTED ENTRY-->
      <template v-if="ravenError">
        <!--<template>-->
        <v-list class="px-0">
          <v-list-tile
            @click="showRavenReportDialog()"
            style="background-color: #b71c1c">
            <!--<v-list-tile-action>-->
            <!--<v-switch-->
            <!--v-model="advancedMode"-->
            <!--&gt;</v-switch>-->
            <!--</v-list-tile-action>-->
            <v-list-tile-content>
              <!--<v-list-tile-title>An Error occurred</v-list-tile-title>-->
              <!--<v-list-tile-sub-title>Please click here and fill out the error report</v-list-tile-sub-title>-->
              发生错误，请点击此处填写错误报告。
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>warning</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
        </v-list>
        <v-divider/>
      </template>



      <!--MORTAR TYPE SELECTION-->
      <div v-if="postScriptum" class="drawer-sec">
        <div class="drawer-field">
          <div class="drawer-label">
            <v-icon class="drawer-label__icon">gps_fixed</v-icon>
            武器类型
          </div>
          <v-select
            :items="mortarTypes"
            item-text="name"
            item-value="name"
            class="drawer-select"
            flat hide-details dense
            :menu-props="{ maxHeight: 320, offsetY: true, nudgeBottom: 4 }"
            :value="(mortarTypes[mTypeIndex] || {}).name"
            @input="onMortarTypeChange"/>

        </div>
      </div>

      <!--AVAILABLE CHARGES-->
      <div v-if="mortarType && mortarType.charges" class="drawer-sec">
        <div class="drawer-field">
          <div class="drawer-label">
            <v-icon class="drawer-label__icon">layers</v-icon>
            可用药包
          </div>
          <div v-if="!chargeSolutions.length" style="font-size: 11px; color: #9e9e9e; padding: 2px 4px">
            放置目标后显示可命中的药包
          </div>
          <div v-else>
            <div
              v-for="s in chargeSolutions"
              :key="s.charge.name"
              @click="selectCharge(s)"
              :style="{
                display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2px 6px',
                padding: '4px 6px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px',
                background: (mortarSettings.charge && mortarSettings.charge.name === s.charge.name) ? 'rgba(33,150,243,0.20)' : 'transparent'
              }">
              <span style="font-weight: 600">{{ shortChargeName(s.charge.name) }}</span>
              <span>低 {{ formatDOMElevation(s.low) }}</span>
              <span>高 {{ formatDOMElevation(s.high) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!--TARGET TYPE SELECTION-->
      <template>
        <div class="drawer-sec">
          <div class="drawer-field">
            <div class="drawer-label">
              <v-icon class="drawer-label__icon">my_location</v-icon>
              选择目标类型
              <span class="drawer-badge">测试版</span>
            </div>
            <v-btn-toggle
              v-model="targetType"
              mandatory
              class="drawer-toggle">
              <v-btn
                flat
                v-for="(val, key) in TARGET_TYPE"
                :key="val">{{ targetTypeNames[key] }}</v-btn>
            </v-btn-toggle>
          </div>
        </div>

        <!--ROUND SPACING SLIDER-->
        <div v-if="targetType !== TARGET_TYPE.POINT" class="drawer-sec">
          <div v-if="!secondaryTarget" class="drawer-alert">
            <v-icon class="drawer-alert__icon">info</v-icon>
            需要两个目标标记
          </div>
          <div class="drawer-field drawer-field--slider">
            <div class="drawer-label">
              <v-icon class="drawer-label__icon">straighten</v-icon>
              落弹间距
              <span class="drawer-label__val font-mono">{{ subTargetSpacing }} m</span>
            </div>
            <v-slider
              v-model="subTargetSpacing"
              hide-details
              thumb-label
              class="drawer-slider"
              step="5"
              min="5"
              max="50"
              ticks/>
          </div>
        </div>
      </template>

      <!--MAP SETTINGS-->
      <v-list class="pa-0 drawer-groups">
        <v-list-group>
          <v-list-tile slot="activator">
            <v-list-tile-content>
              <v-list-tile-title>地图设置</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile
            style="background-color: #b71c1c"
            v-if="errorString">
            <v-list-tile-content>
              <v-list-tile-title>{{ errorString }}</v-list-tile-title>
              <v-list-tile-sub-title>您的设置将不会被保存</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>warning</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="showPhotomap"
                :disabled="!squadMap || !squadMap.hasPhotomap"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>显示照片地图</v-list-tile-title>
              <v-list-tile-sub-title style="color: #ffb454">此图层来自旧版本地图，可能与当前实际地形不一致</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>image</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="showGrid"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>显示键盘网格</v-list-tile-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>grid_on</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="showHeightmap"
                :disabled="!squadMap || !squadMap.hasHeightmap"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>显示高程图</v-list-tile-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>terrain</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="showLocations"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>显示点位</v-list-tile-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>location_on</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="showAllRanges"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>显示所有射程圈</v-list-tile-title>
              <v-list-tile-sub-title>而非仅当前激活</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>adjust</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <div class="drawer-subfield">
            <div class="drawer-label">标记大小</div>
            <v-btn-toggle
              v-model="pinSize"
              class="drawer-toggle marker-size-toggle"
              mandatory>
              <v-btn
                flat
                class="px-3"
                :value="36">小</v-btn>
              <v-btn
                flat
                class="px-3"
                :value="48">中</v-btn>
              <v-btn
                flat
                class="px-3"
                :value="60">大</v-btn>
            </v-btn-toggle>
          </div>
        </v-list-group>
      </v-list>

      <!--PERFORMANCE SETTINGS-->
      <v-list class="pa-0 drawer-groups">
        <v-list-group>
          <v-list-tile slot="activator">
            <v-list-tile-content>
              <v-list-tile-title>性能设置</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="delayCalcUpdate"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>拖动时延迟计算密位</v-list-tile-title>
              <v-list-tile-sub-title>性能优化</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>timelapse</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch
                v-model="hideLoadingBar"
              />
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>隐藏加载条</v-list-tile-title>
              <v-list-tile-sub-title>降低缩放延迟</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>timelapse</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
        </v-list-group>
      </v-list>

      <!--ADVANCED SETTINGS-->
      <v-list class="pa-0 drawer-groups">
        <v-list-group>
          <v-list-tile slot="activator">
            <v-list-tile-content>
              <v-list-tile-title>高级设置</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch v-model="testWeaponEnabled"/>
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>测试武器</v-list-tile-title>
              <v-list-tile-sub-title>显示 IG18 / 92 步兵炮</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>build</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
          <v-list-tile>
            <v-list-tile-action>
              <v-switch v-model="followServerEnabled"/>
            </v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>跟随服务器</v-list-tile-title>
              <v-list-tile-sub-title>服务器浏览器联动自动切图</v-list-tile-sub-title>
            </v-list-tile-content>
            <v-list-tile-avatar>
              <v-icon>sync</v-icon>
            </v-list-tile-avatar>
          </v-list-tile>
        </v-list-group>
      </v-list>

      <!--'REMOVE PINS' SECTION-->
      <v-list class="pa-0 drawer-groups">
        <v-list-group :disabled="placedMortars.length + placedFobs.length + placedTargets.length === 0">
          <v-list-tile slot="activator">
            <v-list-tile-content>
              <v-list-tile-title>移除标记</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile v-if="placedMortars.length > 0">
            <v-list-tile-content>
              <v-layout>
                <v-btn
                  icon
                  style="margin: 2px 2px 2px 2px"
                  v-for="(aMortar, i) in placedMortars"
                  :key="i"
                  @click="removeMortar(i)">
                  <img
                    :src="aMortar.symbolUrl"
                    width="48px">
                </v-btn>
              </v-layout>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile v-if="placedTargets.length > 0">
            <v-list-tile-content>
              <v-layout>
                <v-btn
                  icon
                  style="margin: 2px 2px 2px 2px"
                  v-for="(aTarget, i) in placedTargets"
                  :key="i"
                  @click="removeTarget(i)">
                  <img
                    :src="aTarget.symbolUrl"
                    width="48px">
                </v-btn>
              </v-layout>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile v-if="placedFobs.length > 0">
            <v-list-tile-content>
              <v-layout>
                <v-btn
                  icon
                  style="margin: 2px 2px 2px 2px"
                  v-for="(aFob, i) in placedFobs"
                  :key="i"
                  @click="removeFob(i)">
                  <img
                    :src="aFob.symbolUrl"
                    width="48px">
                </v-btn>
              </v-layout>
            </v-list-tile-content>
          </v-list-tile>

        </v-list-group>
      </v-list>

      <!--点位管理分组：独立 v-list 以解除与「移除标记」的互斥-->
      <v-list class="pa-0 drawer-groups">
        <v-list-group>
          <v-list-tile slot="activator">
            <v-list-tile-content>
              <v-list-tile-title>点位管理</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="openMarkManager()">
            <v-list-tile-action><v-icon>edit_location</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>管理本图点位 ({{ markList.length }})</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="exportMarksAll()">
            <v-list-tile-action><v-icon>download</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>导出全部地图</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="exportMarksCurrent()">
            <v-list-tile-action><v-icon>file_download</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>导出当前地图</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="pickMarkFile()">
            <v-list-tile-action><v-icon>file_upload</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>从文件导入</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="markIoDialog = true">
            <v-list-tile-action><v-icon>content_paste</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>文本导入 / 导出</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile @click="restoreBuiltinMarks()">
            <v-list-tile-action><v-icon>restore</v-icon></v-list-tile-action>
            <v-list-tile-content>
              <v-list-tile-title>恢复本图内置点位</v-list-tile-title>
            </v-list-tile-content>
          </v-list-tile>
          <v-list-tile v-if="markIoMsg">
            <v-list-tile-content>
              <v-list-tile-sub-title>{{ markIoMsg }}</v-list-tile-sub-title>
            </v-list-tile-content>
          </v-list-tile>
        </v-list-group>
      </v-list>
      <input
        ref="markFileInput"
        type="file"
        accept=".json,application/json"
        style="display:none"
        @change="onMarkFileChosen">
      <v-spacer/>
      <!--BOTTOM ABOUT / CREDIT (抽屉底部)-->
      <div
        class="about-bar pa-3"
        style="display: flex; align-items: center">
        <v-btn
          outline
          small
          class="about-btn about-credit font-mono"
          style="margin-right: 8px; text-transform: none; font-weight: 500; opacity: 0.72; font-size: 12px"
          @click="openGitHub()">
          GitHub
        </v-btn>
        <v-btn
          outline
          small
          class="about-btn about-credit font-mono"
          style="text-transform: none; font-weight: 500; opacity: 0.72; font-size: 12px"
          @click="openBilibili()">
          by GT730
        </v-btn>
      </div>
    </v-navigation-drawer>
  </v-app>
</template>

<script>
import {
  CRS, LatLng, LatLngBounds, Map, Point, Polyline, Rectangle, Transformation,
} from "leaflet";
import Vue from "vue";
import Vuetify from "vuetify/lib";
// required for Vuetify's a-la-carte functionality
import "vuetify/src/stylus/app.styl";
// 带 $_vuetify_subcomponents 的目录用默认导入，install 时会递归注册全部子组件
import VCard from "vuetify/lib/components/VCard";
import VRadioGroup from "vuetify/lib/components/VRadioGroup";
import VTextarea from "vuetify/lib/components/VTextarea";
import VGrid from "vuetify/lib/components/VGrid";
import VList from "vuetify/lib/components/VList";
import VToolbar from "vuetify/lib/components/VToolbar";
// 无子组件的组件用命名导入
import {
  VApp,
  VBadge,
  VBtn,
  VBtnToggle,
  VDialog,
  VDivider,
  VFooter,
  VForm,
  VInput,
  VIcon,
  VLabel,
  VMenu,
  VNavigationDrawer,
  VSelect,
  VSlider,
  VSpeedDial,
  VSwitch,
  VTextField,
} from "vuetify/lib";
import Raven from "raven-js";
import semver from "semver";

import githubIcon from "./assets/svg/github.svg";

import SquadGrid from "./assets/Leaflet_extensions/SquadGrid";
import LocationLayer from "./assets/Leaflet_extensions/LocationLayer";
import * as Utils from "./assets/Utils";
import {
  COLORS,
  ICON_SIZE,
  MAX_SUBTARGETS_COUNT,
  PIN_TYPE,
  TARGET_TYPE,
} from "./assets/Vars";
import MapData from "./assets/MapData";

import { version as pkgVersion } from "../package.json";
import SubtargetsHolder from "./assets/SubtargetsHolder";
import PinHolder from "./assets/marker/pin/PinHolder";
import MortarPin from "./assets/marker/pin/MortarPin";
import TargetPin from "./assets/marker/pin/TargetPin";
import FobPin from "./assets/marker/pin/FobPin";
import MarkPin from "./assets/marker/pin/MarkPin";
import { MARK_TYPES, getMarkType } from "./assets/MarkTypes";

Vue.use(Vuetify, {
  components: {
    VApp,
    VBadge,
    VBtn,
    VBtnToggle,
    VCard,
    VDialog,
    VDivider,
    VFooter,
    VForm,
    VGrid,
    VIcon,
    VInput,
    VLabel,
    VList,
    VMenu,
    VNavigationDrawer,
    VSelect,
    VSlider,
    VSpeedDial,
    VSwitch,
    VTextField,
    VTextarea,
    VToolbar,
    VRadioGroup,
    VRadio: VRadioGroup.VRadio,
  },
});

export default {
  name: "Map",
  props: {
    mapData: {
      type: MapData,
      default: () => undefined,
    },

    // whether to add PostScriptum features or not
    postScriptum: {
      type: Boolean,
      default: false,
    },

    initialMap: {
      type: String,
      default: () => undefined,
    },
  },
  components: {
    Changelog: () => import(/* webpackChunkName: "changelog" */ "../CHANGELOG.md"),
  },
  data() {
    return {
      themeState: {
        mode: (typeof window !== "undefined" && window.__PSMC_THEME__ && window.__PSMC_THEME__.mode) || "auto",
        isDark: !(typeof window !== "undefined" && window.__PSMC_THEME__) || window.__PSMC_THEME__.current === "dark",
      },
      aboutDialog: false,
      showMenu: false, // menu when clicking on map
      drawer: undefined, // left navigation drawer
      isMobile: false, // 移动端布局标记（<640px），见 syncMobile()
      vhHeight: 0, // 移动端真实可视高度，避开 100vh 在 iOS/安卓地址栏下的误差

      /** @type {Map} */
      map: undefined, // leaflet map object
      maps: this.mapData.getMapNames(), // map names for top selector
      grid: new SquadGrid(), // keypad grid
      locationLayer: new LocationLayer(), // locationlayer
      showPhotomap: this.fromStorage("showPhotomap", "false") === "true",
      showGrid: this.fromStorage("showGrid", "true") === "true",
      showHeightmap: this.fromStorage("showHeightmap", "false") === "true",
      showLocations: this.fromStorage("showLocations", "false") === "true",
      selectedMap: this.initialMap || this.fromStorage("selectedMap", undefined), // selected map in top selector
      delayCalcUpdate: this.fromStorage("delayCalcUpdate", "true") === "true",
      hideLoadingBar: this.fromStorage("hideLoadingBar", "true") === "true",
      storedVersion: this.fromStorage("version", "v0.0.0"),
      mouseKeypad: "LOL", // keypad shown in bottom left corner
      showKeypadTimeout: undefined, // value of timeout, set when mouse is moved, set undefined after 1 sec
      calcTimeout: undefined, // value of timeout for delayed calculations set, see calcMortar()

      /** @type {MortarPin} */
      mortar: undefined, // active mortar (for line drawing)

      /** @type {TargetPin} */
      target: undefined, // active target (for line drawing)

      /** @type {TargetPin} */
      secondaryTarget: undefined, // secondary target (for line and area target type)
      subTargetSpacing: Number.parseInt(this.fromStorage("secondaryRoundsSpacing", "50"), 10),
      primaryLine: undefined, // line to primary target

      /** @type {Polyline} */
      fireLine: undefined, // line to secondary target
      /** @type {Rectangle} */
      fireArea: undefined, // line to secondary target
      subTargetLine: undefined, // line to subTarget
      aSubTargets: [], // list of precomputed subtargets (for line and area target)
      subtargetsPoints: [], // drawing subtargets on map
      warningTooMuchSubTargets: false,
      // available colors
      colors: {
        pin: {
          mortar: Utils.getPinUrls(PIN_TYPE.MORTAR),
          target: Utils.getPinUrls(PIN_TYPE.TARGET),
          fob: Utils.getPinUrls(PIN_TYPE.FOB),
        },
        symbol: {
          mortar: Utils.getSymbolUrls(PIN_TYPE.MORTAR),
          target: Utils.getSymbolUrls(PIN_TYPE.TARGET),
          fob: Utils.getSymbolUrls(PIN_TYPE.FOB),
        },
      },

      /** @type {MortarPin[]} */
      placedMortars: [], // mortars currently on map
      /** @type {TargetPin[]} */
      placedTargets: [], // targets currently on map
      /** @type {FobPin[]} */
      placedFobs: [], // fobs currently on map

      /** @type {MarkPin[]} */
      markList: [], // 当前地图的自定义点位（与 FOB 独立）
      markTypes: MARK_TYPES, // 点位类型列表
      markDialog: false, // 点位信息填写弹窗
      markDraft: { key: "", name: "", note: "", radius: 0 }, // 待创建点位草稿
      // 所有地图的点位存档：{ "地图名": [点位对象...] }
      markStore: {},
      // 点位管理弹窗（编辑名称/备注/坐标/范围/删除）
      markMgrDialog: false,
      // 编辑中的副本（点击保存才写回真实点位）
      markMgrRows: [],
      // 点位导入导出弹窗
      markIoDialog: false,
      markIoText: "",
      markIoMode: "merge", // merge=合并 / overwrite=覆盖
      markIoMsg: "",

      /** @type {Point} */
      menuPos: new Point(500, 500), // x:y position set just before click menu is shown
      /** @type {LatLng} */
      menuLatlng: undefined, // same position but in latlng
      /** @type {SquadMap} */
      squadMap: undefined, // class that holds current map, see SquadMap class
      loading: true,

      // values for mortar settings, distance, etc.
      mortarSettings: {
        /** @type {number} */
        bearing: undefined,
        /** @type {number} */
        elevation: undefined,
        /** @type {number} */
        lowElevation: undefined,
        /** @type {number} */
        highElevation: undefined,
        /** @type {number} */
        dist: undefined,
        /** @type {number} */
        dHeight: undefined,
      },
      MAX_SUBTARGETS_COUNT, // max amount of subtargets to avoid perfs issues
      TARGET_TYPE, // reference to target types
      targetTypeNames: { POINT: "点目标", LINE: "线目标", AREA: "区域目标" }, // 目标类型中文名
      PIN_TYPE, // reference to pin types
      pad: Utils.pad, // reference to padding function used for formatting distance, heightDiff, etc.

      testWeaponEnabled: this.fromStorage("testWeaponEnabled", "false") === "true",
      followServerEnabled: this.fromStorage("followServerEnabled", "true") === "true",
      pinSize: (() => {
        const v = Number.parseInt(this.fromStorage("pinSize", ICON_SIZE), 10);
        return v <= 42 ? 36 : v <= 52 ? 48 : 60;
      })(),
      showAllRanges: this.fromStorage("showAllRanges", "false") === "true",
      errorString: localStorage === undefined ? "无本地存储(localStorage)!" : undefined,
      errorStringSub: "您的设置将不会被保存",
      dragging: false,
      changelogDialog: false,
      appVersion: `v${pkgVersion}`,
      placePinVars: {
        dialog: false,
        mIndex: 2,
        tIndex: 2,
        mText: undefined,
        tText: undefined,
        mError: false,
        tError: false,
      },


      mTypeIndex: 0,
      selectedChargeName: undefined,
      chargeSolutions: [],
      /** @type {SubtargetsHolder} */
      subTargetsHolder: undefined,
      currentSubTarget: 0,
      targetType: Number.parseInt(this.fromStorage("targetType", TARGET_TYPE.POINT), 10),

      githubIcon,
      ravenError: false,
    };
  },
  mounted() {
    console.log("mounted");

    // 移动端适配：先同步布局标记与可视高度，再建地图
    this.syncMobile();
    // 抽屉初始状态：移动端收起（避免一进来就被挡住半屏），桌面展开。
    // 注意 mobile-break-point 保持原厂 640 不动（改大会让 Vuetify 把手机当桌面，
    // 抽屉的 overlay / 关闭行为都会变样），只由这里控制初值。
    this.drawer = !this.isMobile;
    window.addEventListener("resize", this.onViewportChange, { passive: true });
    window.addEventListener("orientationchange", this.onViewportChange, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", this.onViewportChange, { passive: true });
    }

    // 从 localStorage 恢复点位存档（按地图分组）
    this.loadMarkStore();

    // auto 模式下跟随系统主题变化 (public/theme.js 派发)
    window.addEventListener("psmc-theme-change", (event) => {
      this.themeState.mode = event.detail.mode;
      this.themeState.isDark = event.detail.current === "dark";
      if (this.$vuetify) { this.$vuetify.dark = this.themeState.isDark; }
    });

    // 移除挂载前的 About 占位按钮（#about-scrim）
    const scrim = document.getElementById("about-scrim");
    if (scrim && scrim.parentNode) { scrim.parentNode.removeChild(scrim); }

    // 初次挂载时同步一次 Vuetify 全局 dark（防止初始化不被 vue prop 覆盖）
    if (this.$vuetify && typeof window !== "undefined" && window.__PSMC_THEME__) {
      this.$vuetify.dark = window.__PSMC_THEME__.current === "dark";
    }

    document.addEventListener("ravenSuccess", (event) => {
      console.log("ravenSuccess!", event);
      if (event.data.event_id !== undefined) {
        this.ravenError = true;
      }
    }, false);

    // remove right click to fix context menu opening when long pressing pin for dragging
    document.oncontextmenu = function retFalse() {
      return false;
    };

    this.setupMap();
    this.subTargetsHolder = new SubtargetsHolder(this.map);
    this.subTargetsHolder.addOnTargetClickListener((i) => {
      this.currentSubTarget = i;
      this.showMenu = false;
    });

    // set selected map, defined already if loaded from localStorage
    if (!this.selectedMap || this.maps.indexOf(this.selectedMap) === -1) {
      this.selectedMap = this.maps[0];
    }

    const squadMap = this.mapData.getSquadMap(this.selectedMap);

    console.log("setting up bounds");
    const x = 256 / squadMap.bounds.getNorth(); // 256 is inital tile size
    const y = 256 / squadMap.bounds.getEast();
    this.map.options.crs.transformation = new Transformation(y, 0, x, 0);
    // this.map.fitBounds(squadMap.bounds);
    this.map.setMaxBounds(squadMap.bounds.pad(0.5));

    console.log("setting up grid");
    this.grid.setBounds(squadMap.bounds);
    if (this.showGrid) {
      this.map.addLayer(this.grid);
    }



    let layer = squadMap.getMapTileLayer();
    layer.on("loading", () => {
      this.loading = true;
    });
    layer.on("load", () => {
      this.loading = false;
    });
    if (squadMap.hasHeightmap) {
      const hLayer = squadMap.getHeightmapTileLayer();

      // we set loading callbacks even if its not to be shown yet
      hLayer.on("loading", () => {
        this.loading = true;
      });
      hLayer.on("load", () => {
        this.loading = false;
      });
      if (this.showHeightmap) {
        layer = hLayer;
      }
    }
    if (squadMap.hasPhotomap) {
      const hLayer = squadMap.getPhotomapTileLayer();

      // we set loading callbacks even if its not to be shown yet
      hLayer.on("loading", () => {
        this.loading = true;
      });
      hLayer.on("load", () => {
        this.loading = false;
      });
      if (this.showPhotomap) {
        layer = hLayer;
      }
    }

    console.log("setting up map layer");
    this.map.addLayer(layer); // finally add the map
    this.map.setView(squadMap.bounds.getCenter(), this.map.getBoundsZoom(squadMap.bounds, true)); // center view

    // hack to properly align map and squadgrid
    // eslint-disable-next-line no-underscore-dangle
    this.map._resetView(this.map.getCenter(), this.map.getBoundsZoom(squadMap.bounds, true));

    this.squadMap = squadMap;

    // 地图完全就绪后再加载自定义点位（必须在地图图层/视图设置之后，
    // 否则 CircleMarker 添加到未初始化的地图会引发 Leaflet 投影计算错误）
    console.log("loading custom marks for map:", this.selectedMap);
    this.loadMarksForMap(this.selectedMap);
    if (this.showLocations) {
      this.markList.forEach((m) => { m.show(); });
    }

    let executions = 0;
    const interval = setInterval(() => {
      executions++;
      executions %= 4;
      // dirty hack to set map position to fixed on mobile devices
      // on mobile safari, map doesn't show if not fixed
      // but if always fixed, persistent navbar is over map on desktop, which is clunky
      // so this is the compromise.
      // if (this.drawer) { document.getElementById("map").style.position = "relative"; }
      this.map.invalidateSize();
      if (executions === 0) { clearInterval(interval); }
    }, 250);

    // 移动端：引导条出现/消失、地址栏收起都会改变地图容器高度，
    // 而上述 interval 只覆盖前 1 秒，之后容器变高 leaflet 不会自动重算，
    // 表现为地图只画到页面中间、下方留白。这里在布局稳定后补算一次。
    if (this.isMobile) {
      const recheck = () => {
        if (!this.map) { return; }
        // 只重算 leaflet 尺寸，绝不把容器高度回写进 --psmc-vh：
        // 容器高度依赖 --psmc-vh，回写会形成"越写越小"的自我压缩循环（横屏必现）。
        // 也绝不在这里碰 drawer —— 用户可能正在操作它。
        this.map.invalidateSize({ animate: false });
      };
      setTimeout(recheck, 300);
      setTimeout(recheck, 900);
      setTimeout(recheck, 2000);
    }

    if (semver.gt(pkgVersion, this.storedVersion)) {
      // if first view of new version

      // open changelog
      // this.changelogDialog = true; // 关闭版本更新弹窗

      // put new version into localstorage
      this.toStorage("version", pkgVersion);
    }
  },
  methods: {
    /**
     * 同步移动端标记与真实可视高度。
     *
     * 注意：这个函数会被 visualViewport.resize 高频调用（手机上滚动、
     * 地址栏收放、软键盘弹出都会触发），所以**绝对不能在这里改 drawer**。
     * 2026-10-24 曾在此处写 `if (isMobile && drawer) drawer=false`，
     * 结果用户一点菜单抽屉就被立刻关掉，表现为"左边栏点了没反应"。
     */
    syncMobile() {
      const w = window.innerWidth || document.documentElement.clientWidth || 0;
      // 触屏设备一律按移动端处理：横屏手机宽度可能有 800+，但同样没有右键、
      // 没有 hover、靠手指点，按桌面布局会出现抽屉挡半屏 + 按钮太小。
      const coarse = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
        || (navigator.maxTouchPoints || 0) > 0;
      this.isMobile = w < 640 || (coarse && w < 1100);

      const vvh = (window.visualViewport && window.visualViewport.height)
        || window.innerHeight || document.documentElement.clientHeight || 0;
      this.vhHeight = Math.round(vvh);
      document.documentElement.style.setProperty("--psmc-vh", `${this.vhHeight}px`);
      document.documentElement.classList.toggle("psmc-mobile", this.isMobile);
      // 抽屉宽度也同步成 CSS 变量，供收起位移量使用
      document.documentElement.style.setProperty("--psmc-drawer-w", `${this.drawerWidth}px`);
    },
    /**
     * 让地图下拉一次性渲染全部条目。
     *
     * Vuetify 1.x 的 VSelect 有虚拟化：`lastItem` 初始化为 20，
     * 意味着**数据里 48 张图只渲染前 20 项**，第 21 项（Proving Ground）
     * 往后的图根本不在 DOM 里。理论上滚动到底会 `lastItem += 20` 再补一批，
     * 但该逻辑依赖 `content.scrollHeight - scrollTop - clientHeight < 200`，
     * 在菜单高度计算异常（实测出现 h=0）时条件永不成立，
     * 于是 20 张 `Modded - xxx` 永远无法出现在列表里。
     *
     * 地图总共才 48 张，全量渲染毫无压力，直接把 lastItem 拉满绕开这套机制。
     */
    ensureAllMapItems() {
      const sel = this.$refs.mapSelect;
      if (!sel) { return; }
      const total = Array.isArray(sel.computedItems) ? sel.computedItems.length : 0;
      if (total && sel.lastItem < total) {
        sel.lastItem = total;
      }
      // 菜单开启后 Vue 才会真正渲染列表，下一帧再兜一次
      this.$nextTick(() => {
        const s2 = this.$refs.mapSelect;
        if (s2 && Array.isArray(s2.computedItems) && s2.lastItem < s2.computedItems.length) {
          s2.lastItem = s2.computedItems.length;
        }
      });
    },
    onViewportChange() {
      const prevMobile = this.isMobile;
      this.syncMobile();
      if (this.map) {
        // 地址栏收起/展开、横竖屏切换都会改变可视高度，
        // 必须让 leaflet 重算尺寸，否则地图留白或错位。
        this.map.invalidateSize({ animate: false });
        setTimeout(() => {
          if (this.map) { this.map.invalidateSize({ animate: false }); }
        }, 260);
      }
      // 仅当"设备类型发生切换"（桌面↔移动）时才收敛抽屉状态。
      // 同一设备内的尺寸抖动（地址栏、键盘）一律不动 drawer，否则会抢用户操作。
      if (prevMobile !== this.isMobile) {
        this.drawer = !this.isMobile;
      }
    },
    /**
     * Does the inital leaflet map setup, adding listeners for mouse click and move
     */
    setupMap() {
      console.log("setupMap");

      this.map = new Map("map", {
        crs: CRS.Simple,
        minZoom: 0,
        maxZoom: 6,
        attributionControl: false,
        zoomControl: false,
        layers: [],
        zoomSnap: 0,
        preferCanvas: true,
      });

      this.map.on("mousemove", this.onMouseMove, this);
      this.map.on("click", this.onMapClick, this);
      this.map.on("contextmenu", this.onMapRightClick, this);
    },

    /**
     * Changes current map to the given map
     * @param newMap map to show
     */
    changeMap(newMap) {
      console.log("changeMap:", newMap);
      this.$router.push(newMap).catch(console.error);
    },
    /**
     * Handles "mousemove" events on leaflet map
     * @param e "mousemove" event
     */
    onMouseMove(e) {
      console.debug("onMouseMove:", e);

      // we don't want to show the indicator if any of the markers are being dragged
      // so we clear showKeypadTimeout (so that the indicator is not shown) and return early
      if (this.dragging) {
        this.showKeypadTimeout = undefined;
        return;
      }


      // format position as keypad for bottom left corner
      this.mouseKeypad = Utils.getKP(e.latlng.lat, e.latlng.lng);

      // black magic to only have bottom left keypad indicator shown for 1 second
      if (this.showKeypadTimeout) {
        clearTimeout(this.showKeypadTimeout);
      }
      this.showKeypadTimeout = setTimeout(() => {
        console.log("clearing showKeypadTimeout MOVE", this.showKeypadTimeout);
        this.showKeypadTimeout = undefined;
      }, 1000);
    },
    /**
     * Handles "click" events on leaflet map
     * @param e "click" event
     */
    onMapClick(e) {
      console.log("onMapClick:", e);
      if (this.showKeypadTimeout) {
        clearTimeout(this.showKeypadTimeout);
        this.showKeypadTimeout = undefined;
      }

      // it is possible that mouse is moving too fast while dragging a pin
      // pin is lagging behind mouse position
      // and when releasing the pin, the map fires a click event when mouse is not over the pin
      // below is a hack to only show menu if no pin was recently dragged

      // only click if we weren't dragging anything
      if (!this.dragging) {
        // 菜单已打开 → 左键只做关闭，不放置任何标记
        if (this.showMenu) {
          this.showMenu = false;
          return;
        }

        this.menuLatlng = e.latlng;
        this.menuPos = new Point(e.originalEvent.x, e.originalEvent.y);

        // 左键恒为简化模式：首次放置迫击炮，再次放置目标
        if (this.placedMortars.length === 0) {
          this.placePin(this.menuLatlng, 2, PIN_TYPE.MORTAR);
        } else {
          this.placePin(this.menuLatlng, 2, PIN_TYPE.TARGET);
        }
      }
    },
    /**
     * Handles "contextmenu" (right click) events on leaflet map
     * 右键弹出迫击炮/目标选择菜单，左键行为保持不变
     * @param e "contextmenu" event
     */
    onMapRightClick(e) {
      console.debug("onMapRightClick:", e);
      // 拖动标记时右键不弹菜单
      if (this.dragging) return;
      // 菜单已打开 → 右键只做关闭，不重新创建/移动菜单
      if (this.showMenu) {
        this.showMenu = false;
        return;
      }
      this.menuLatlng = e.latlng;
      this.menuPos = new Point(e.originalEvent.x, e.originalEvent.y);
      this.showMenu = true;
    },
    /**
     * Places pin at desired position of given type with the icon based on urlIndex
     *
     * @param {String|Array|LatLng} pos - target pin position
     * @param {Number} urlIndex - image url index of pin & symbol graphic
     * @param {Number} type - type of pin, check PIN_TYPE in Vars
     */
    placePin(pos, urlIndex, type) {
      console.log("placePin", [pos, urlIndex, type]);

      // check type of pos var
      // string -> keypad string e.g. A03-1-1 -> convert to LatLng
      // Array -> "raw" LatLng -> convert to LatLng
      if (typeof pos === "string") {
        pos = Utils.getPos(pos);
      } else if (Array.isArray(pos)) {
        pos = new LatLng(pos);
      }

      let pin;
      switch (type) {
        case PIN_TYPE.MORTAR:
          // check placed pins. if pin exists already, just move it
          for (let i = 0; i < this.placedMortars.length; i += 1) {
            if (this.colors.pin.mortar[urlIndex] === this.placedMortars[i].pinUrl) {
              this.placedMortars[i].pos = pos;

              // automatically put it as main mortar for calculations
              this.mortar = this.placedMortars[i];
              return;
            }
          }
          // no pin was found, so we create it
          pin = new MortarPin(
            this.map, pos, PinHolder.createIcon(this.colors.pin.mortar[urlIndex], this.pinSize),
            true, this.mortarType.maxDistance, this.mortarType.minDistance,
          );
          this.placedMortars.push(pin);
          this.mortar = pin;
          break;
        case PIN_TYPE.TARGET:
          // check placed pins. if pin exists already, just move it
          for (let i = 0; i < this.placedTargets.length; i += 1) {
            if (this.colors.pin.target[urlIndex] === this.placedTargets[i].pinUrl) {
              this.placedTargets[i].pos = pos;

              // we found a matching target and moved it
              // if this target is neither the current primary or secondary target,
              // we set the current primary target as secondary, and this one as the new primary target
              if (this.placedTargets[i] !== this.target && this.placedTargets[i] !== this.secondaryTarget) {
                this.secondaryTarget = this.target;
                this.target = this.placedTargets[i];
              }
              return;
            }
          }
          // no pin was found, so we create it
          pin = new TargetPin(this.map, pos, PinHolder.createIcon(this.colors.pin.target[urlIndex], this.pinSize));
          this.placedTargets.push(pin);

          // if there currently is a primary target, we set is as secondary,
          // and the new pin becomes the primary target.
          if (this.target) {
            this.secondaryTarget = this.target;
          }
          this.target = pin;
          break;
        case PIN_TYPE.FOB:
          // S4: FOB 已统一为单色，若沿用 pinUrl 判定「同一 FOB」，
          // 会导致全图只能存在 1 个 FOB（任意已放 FOB 都会被误判并移动）。
          // 因此改为：每次放置都创建新实例，并分配唯一 ID 以便区分与移除。
          pin = new FobPin(this.map, pos, PinHolder.createIcon(this.colors.pin.fob[urlIndex], this.pinSize));
          FobPin.__seq = (FobPin.__seq || 0) + 1;
          pin.id = `fob-${FobPin.__seq}`;
          this.placedFobs.push(pin);
          break;
        default:
          console.error(`Unrecognized pin type ${type}!`); // should never happen
      }

      // now a few things we do on all types of pin
      if (pin) {
        pin.addOnDragStartListener(this.onDragStartListener);
        pin.addOnDragEndListener(this.onDragEndListener);
        console.log("setting new pin at position:", pos);
        // pin.pos = pos;
        // pin.addTo(this.map);
        pin.show();
      }
    },
    /**
     * Draws or move the primary line from start (s) to end (e).
     *
     * @param {LatLng} s - starting position
     * @param {LatLng} e - ending position
     * @param {boolean} [inRange] - whether or not target is in range (determines line color)
     */
    drawPrimaryLine(s, e, inRange = true) {
      console.log("drawPrimaryLine:", s.toString(), e.toString());
      if (!this.primaryLine) {
        this.primaryLine = new Polyline([s, e], {
          // color: "#4caf50",
          interactive: false,
          clickable: false, // legacy support
        });
      } else {
        this.primaryLine.setLatLngs([s, e]);
      }

      this.primaryLine.setStyle({
        color: inRange ? COLORS.IN_RANGE : COLORS.OUT_OF_RANGE,
      });

      if (!this.map.hasLayer(this.primaryLine)) {
        this.map.addLayer(this.primaryLine);
      } else {
        this.primaryLine.bringToFront();
      }
    },
    /**
     * Draws or moves the secondary line from start (s) to end (e).
     *
     * @param {LatLng} [s] - starting position
     * @param {LatLng} [e] - ending position
     */
    drawFireLine(s = this.secondaryTarget.pos, e = this.target.pos) {
      console.log("drawFireLine:", s.toString(), e.toString(), this.fireLine);

      if (!this.fireLine) {
        this.fireLine = new Polyline([s, e], {
          color: COLORS.LINE_FIRE,
          interactive: false,
          clickable: false, // legacy support
        });
      } else {
        this.fireLine.setLatLngs([s, e]);
      }

      // isNaN is used as elevation might be NaN
      // const ele = this.mortarSettings.elevation;
      // this.fireLine.setStyle({
      //   color: Number.isNaN(ele) || ele > 1580 || ele < 800 ? "#f44336" : "#4caf50",
      // });

      if (!this.map.hasLayer(this.fireLine)) {
        this.map.addLayer(this.fireLine);
      } else {
        this.fireLine.bringToFront();
      }
    },
    /**
     * Draws or moves a rectangle between start (s) and end (e).
     *
     * @param {LatLng} s - starting position
     * @param {LatLng} e - ending position
     */
    drawFireArea(s = this.secondaryTarget.pos, e = this.target.pos) {
      console.log("drawFireArea:", s.toString(), e.toString());

      if (!this.fireArea) {
        this.fireArea = new Rectangle(new LatLngBounds(s, e), {
          color: COLORS.AREA_FIRE,
          fill: false,
          interactive: false,
          clickable: false, // legacy support
        });
      } else {
        this.fireArea.setBounds(new LatLngBounds(s, e));
      }

      // isNaN is used as elevation might be NaN
      // const ele = this.mortarSettings.elevation;
      // this.fireLine.setStyle({
      //   color: Number.isNaN(ele) || ele > 1580 || ele < 800 ? "#f44336" : "#4caf50",
      // });

      if (!this.map.hasLayer(this.fireArea)) {
        this.map.addLayer(this.fireArea);
      } else {
        this.fireArea.bringToFront();
      }
    },

    /**
     * Draws or moves a line specifically for subTargets of Line/Area fire, from start (s) to end (e).
     *
     * @param {LatLng} [s] - starting position
     * @param {LatLng} [e] - ending position
     * @param {boolean} [inRange] - whether or not target is in range (determines line color)
     */
    drawSubTargetLine(
      s = this.mortar.pos, e = this.subTargetsHolder.targets[this.currentSubTarget].pos,
      inRange = true,
    ) {
      console.log("drawSubTargetLine()");
      if (!this.subTargetLine) {
        this.subTargetLine = new Polyline([s, e], {
          // color: inRange ? "#4caf50" : "#f44336",
          interactive: false,
          clickable: false, // legacy support
        });
      } else {
        this.subTargetLine.setLatLngs([s, e]);
      }

      this.subTargetLine.setStyle({
        color: inRange ? COLORS.IN_RANGE : COLORS.OUT_OF_RANGE,
      });

      if (!this.map.hasLayer(this.subTargetLine)) {
        this.map.addLayer(this.subTargetLine);
      } else {
        this.subTargetLine.bringToFront();
      }
    },

    /**
     * Calculates the mortar settings based on the given mortar & target positions.
     *
     * @param {LatLng} mPos - mortar position
     * @param {LatLng} tPos - target position
     * @returns {{bearing: number, elevation: (number|NaN), dist: number, dHeight: number}} - bearing and elevation
     *  settings required to hit target. Elevation is NaN if target is out of range.
     */
    calcMortarSettings(mPos, tPos) {
      const mHeight = this.squadMap.hasHeightmap ? this.squadMap.getHeightmapHolder().getHeight(mPos.lng, mPos.lat) : 0;
      const tHeight = this.squadMap.hasHeightmap ? this.squadMap.getHeightmapHolder().getHeight(tPos.lng, tPos.lat) : 0;

      const dHeight = tHeight - mHeight;

      if (this.mortarType.charges) {
        const bearing = Utils.getBearing(mPos, tPos);
        const dist = Utils.getDist(mPos, tPos);
        const sols = [];
        this.mortarType.charges.forEach((charge) => {
          const low = Utils.getElevationFromTable(dist, charge.rangeTableLow);
          let high = low;
          if (charge.rangeTableHigh && charge.rangeTableHigh.length && dist >= charge.rangeTableHigh[0][0]) {
            const h = Utils.getElevationFromTable(dist, charge.rangeTableHigh);
            if (!Number.isNaN(h)) { high = h; }
          }
          if (!Number.isNaN(low) || !Number.isNaN(high)) {
            sols.push({ charge, low, high });
          }
        });
        this.chargeSolutions = sols;
        const chosen = sols.find((s) => s.charge.name === this.selectedChargeName) || sols[0];
        if (!chosen) {
          return { bearing, elevation: NaN, dist, dHeight, charge: null };
        }
        const elevation = Number.isNaN(chosen.low) ? chosen.high : chosen.low;
        return { bearing, elevation, dist, dHeight, charge: chosen.charge, lowElevation: chosen.low, highElevation: chosen.high };
      }

      const mVel = this.mortarType.velocity;
      const useNatoMils = !this.postScriptum;

      if (this.mortarType.rangeTableLow) {
        const dist = Utils.getDist(mPos, tPos);
        const table = this.mortarType.rangeTableLow;
        return Utils.getMortarSettingsFromTable(mPos, tPos, table, dHeight);
      }

      if (this.mortarType.rangeTable) {
        const bearing = Utils.getBearing(mPos, tPos);
        const dist = Utils.getDist(mPos, tPos);
        const low = Utils.getElevationFromTable(dist, this.mortarType.rangeTable);
        let high = low;
        if (this.mortarType.rangeTableHigh && this.mortarType.rangeTableHigh.length
          && dist >= this.mortarType.rangeTableHigh[0][0]) {
          const h = Utils.getElevationFromTable(dist, this.mortarType.rangeTableHigh);
          if (!Number.isNaN(h)) { high = h; }
        }
        return {
          bearing,
          elevation: Number.isNaN(low) ? high : low,
          dist,
          dHeight,
          lowElevation: low,
          highElevation: high,
        };
      }

      if (mVel == null)
      {
        return Utils.getMortarSettingsFromTable(mPos, tPos, this.mortarType.rangeTable, dHeight);
      }
      else
      {
        return Utils.getMortarSettings(mPos, tPos, mVel, dHeight, useNatoMils);
      }
    },
    setMortarSettings(settings, delayed = this.delayCalcUpdate) {
      if (delayed) {
        if (this.delayUpdateTimeout) {
          clearTimeout(this.delayUpdateTimeout);
        }
        this.delayUpdateTimeout = setTimeout(() => {
          this.mortarSettings = settings;
        }, 1000 / 4);
      } else {
        this.mortarSettings = settings;
      }
    },

    /**
     * Remove an already placed mortar, specified by its index in placedMortars
     * @param {Number|MortarPin} i - index of mortar in placedMortars, or MortarPin object
     */
    removeMortar(i) {
      console.log("removeMortar:", i);
      // if i is the pin object, we change it to the index
      if (i instanceof MortarPin) {
        i = this.placedMortars.indexOf(i);
      }
      const tMortar = this.placedMortars[i];
      this.placedMortars.splice(i, 1);
      if (tMortar === this.mortar) {
        if (this.placedMortars.length > 0) {
          this.mortar = this.placedMortars[i === 0 ? 0 : i - 1];
        } else {
          this.mortar = undefined;
        }
      }

      tMortar.hide();
    },
    /**
     * Remove an already placed target, specified by its index in placedTargets
     * @param {Number|TargetPin} i - index of target in placedTargets, or TargetPin object
     */
    removeTarget(i) {
      console.log("removeTarget:", i, this.placedTargets);
      // if i is the pin object, we change it to the index
      if (i instanceof TargetPin) {
        i = this.placedTargets.indexOf(i);
      }
      const rTarget = this.placedTargets[i];
      this.placedTargets.splice(i, 1);
      console.log("tTarget === this.target:", rTarget === this.target, this.placedTargets);
      console.log("tTarget === this.secondaryTarget:", rTarget === this.secondaryTarget, this.placedTargets);
      if (rTarget === this.target) {
        // if more than one is left, we can find new secondary target
        if (this.placedTargets.length > 1) {
          const newTarget = this.placedTargets[i === 0 ? 0 : i - 1];
          if (newTarget.pinUrl === this.secondaryTarget.pinUrl || this.target.pinUrl === this.secondaryTarget.pinUrl) {
            // find new secondary target
            // iterate through targets backwards, as behaviour is more intuitive to the user
            let newSecondary;
            for (let j = 1; j <= this.placedTargets.length; j++) {
              const target = this.placedTargets[this.placedTargets.length - j];
              console.log(`(${j}): ${target.pinUrl} !== ${newTarget.pinUrl} -> ${target.pinUrl !== newTarget.pinUrl}`);
              if (target.pinUrl !== newTarget.pinUrl) {
                newSecondary = target;
                break;
              }
            }
            console.log("new secondary target:", newSecondary);
            this.secondaryTarget = newSecondary;
          }
          console.log("new primary target:", newTarget);
          this.target = newTarget;
        } else if (this.placedTargets.length > 0) {
          // only one target left, which is primary target, so secondary target must be undefined
          this.target = this.placedTargets[0];
          this.secondaryTarget = undefined;
        } else {
          // no targets left, set primary and secondary target to undefined
          this.target = undefined;
          this.secondaryTarget = undefined;
        }
      } else if (rTarget === this.secondaryTarget) {
        if (this.placedTargets.length > 1) {
          // more than one targets are left, so we can find new secondary target
          // iterate through targets backwards, as behaviour is more intuitive to the user
          let newSecondary;
          for (let j = 1; j <= this.placedTargets.length; j++) {
            const target = this.placedTargets[this.placedTargets.length - j];
            // make sure it's not same target, and not primary target
            if (target.pinUrl !== this.target.pinUrl) {
              newSecondary = target;
              break;
            }
          }
          console.log("new secondary target:", newSecondary);
          this.secondaryTarget = newSecondary;
        } else {
          this.secondaryTarget = undefined;
        }
      }
      rTarget.hide();
    },
    formatDOMElevation(elevation) {
      if (Number.isNaN(elevation)) {
        return "XXXX.X密位";
      }
      return `${Utils.pad((Math.round(elevation * 10) / 10).toFixed(1), 6)}密位`;
    },
    formatDOMBearing(bearing) {
      return `${Utils.pad((Math.round(bearing * 10) / 10).toFixed(1), 5)}°`;
    },
    /**
     * Remove an already placed fob, specified by its index in placedFobs
     * @param {Number} i - index of fob in placedFobs
     */
    removeFob(i) {
      console.log("removeFob:", i);
      const tFob = this.placedFobs[i];
      this.placedFobs.splice(i, 1);
      tFob.hide();
      // tFob.removeFrom(this.map);
    },
    /**
     * 打开自定义点位的名称/备注填写弹窗
     * @param {String} key - 点位类型 key
     */
    openMarkDialog(key) {
      console.log("openMarkDialog:", key);
      const t = getMarkType(key);
      if (!t) {
        console.error(`未知点位类型: ${key}`);
        return;
      }
      this.markDraft = {
        key,
        name: t.label,
        note: "",
        radius: t.defaultRadius || 0,
      };
      this.showMenu = false;
      this.markDialog = true;
    },
    /**
     * 确认创建自定义点位
     */
    confirmMark() {
      console.log("confirmMark:", this.markDraft);
      const d = this.markDraft;
      const t = getMarkType(d.key);
      if (!t) return;
      const name = (d.name || "").trim();
      if (!name) {
        this.markIoMsg = "请填写点位名称";
        return;
      }
      const radius = Number(d.radius) || 0;
      this.addMarkAt(this.menuLatlng, {
        markKey: d.key,
        name,
        note: d.note || "",
        radius,
        fromBuiltin: false,
      });
      this.markDialog = false;
      this.markDraft = { key: "", name: "", note: "", radius: 0 };
      this.saveMarks();
    },
    /**
     * 在指定位置新建一个点位（内部复用）
     * @param {LatLng} latlng
     * @param {object} data
     * @returns {MarkPin}
     */
    addMarkAt(latlng, data) {
      const pin = new MarkPin(this.map, latlng, {
        markKey: data.markKey || "custom",
        name: data.name || "",
        note: data.note || "",
        radius: Number(data.radius) || 0,
        fromBuiltin: !!data.fromBuiltin,
        id: data.id,
      });
      pin.addOnDragStartListener(this.onDragStartListener);
      pin.addOnDragEndListener(this.onMarkDragEnd);
      pin.show();
      this.markList.push(pin);
      return pin;
    },
    /**
     * 点位拖拽结束：保存位置
     */
    onMarkDragEnd() {
      this.dragging = false;
      this.saveMarks();
    },
    /**
     * 取消创建
     */
    cancelMark() {
      this.markDialog = false;
      this.markDraft = { key: "", name: "", note: "", radius: 0 };
    },
    /**
     * 删除自定义点位
     * @param {Number} i - index in markList
     */
    removeMark(i) {
      console.log("removeMark:", i);
      const m = this.markList[i];
      if (!m) return;
      this.markList.splice(i, 1);
      m.hide();
      this.saveMarks();
    },
    /**
     * 打开点位管理弹窗（复制一份到 markMgrRows 供编辑）
     */
    openMarkManager() {
      console.log("openMarkManager");
      this.markMgrRows = this.markList.map((m) => {
        const p = m.pos;
        return {
          id: m.id,
          markKey: m.markKey || "custom",
          name: m.name || "",
          note: m.note || "",
          radius: m.radius || 0,
          lat: p.lat,
          lng: p.lng,
          _deleted: false,
        };
      });
      this.markMgrDialog = true;
    },
    /**
     * 取点位类型的显示名（用于管理弹窗的类型徽章）
     * @param {String} key
     * @returns {String}
     */
    markTypeLabel(key) {
      const t = getMarkType(key || "custom");
      return t ? t.label : "自定义点位";
    },
    /**
     * 在地图上定位某个点位
     * @param {object} row
     */
    locateMark(row) {
      const lat = Number(row.lat);
      const lng = Number(row.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        this.markIoMsg = "坐标无效，无法定位";
        return;
      }
      this.map.setView(new LatLng(lat, lng), Math.max(this.map.getZoom(), 3));
    },
    /**
     * 在管理弹窗内标记删除（保存时才真正执行）
     * @param {number} i
     */
    toggleDeleteMarkRow(i) {
      const r = this.markMgrRows[i];
      if (!r) return;
      r._deleted = !r._deleted;
    },
    /**
     * 保存管理弹窗的所有修改
     */
    saveMarkManager() {
      console.log("saveMarkManager");
      const rows = this.markMgrRows;
      let updated = 0;
      let deleted = 0;
      const keptIds = [];

      rows.forEach((r) => {
        if (r._deleted) {
          const idx = this.markList.findIndex((m) => m.id === r.id);
          if (idx > -1) {
            const m = this.markList[idx];
            try { m.hide(); } catch (e) { console.warn("hide failed:", e); }
            this.markList.splice(idx, 1);
            deleted++;
          }
          return;
        }
        keptIds.push(r.id);
        const m = this.markList.find((x) => x.id === r.id);
        if (!m) return;

        // 名称 / 备注
        const nm = String(r.name || "").trim();
        const nt = String(r.note || "").trim();
        if (nm !== m.name || nt !== m.note) {
          m.updateInfo(nm, nt);
          updated++;
        }

        // 范围半径
        const nr = Number(r.radius) || 0;
        if (nr !== m.radius) {
          m.setRadius(nr);
          updated++;
        }

        // 坐标
        const lat = Number(r.lat);
        const lng = Number(r.lng);
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
          const old = m.pos;
          if (Math.abs(old.lat - lat) > 1e-9 || Math.abs(old.lng - lng) > 1e-9) {
            m.setPos(new LatLng(lat, lng));
            updated++;
          }
        }
      });

      this.saveMarks();
      this.markMgrDialog = false;
      this.markIoMsg = `已保存：修改 ${updated} 项，删除 ${deleted} 个点位`;
    },
    /**
     * 取消管理弹窗（放弃所有修改）
     */
    cancelMarkManager() {
      this.markMgrDialog = false;
      this.markMgrRows = [];
    },
    clearMarkLayers() {
      this.markList.forEach((m) => {
        try { m.hide(); } catch (e) { console.warn("hide mark failed:", e); }
      });
      this.markList = [];
    },
    loadMarkStore() {
      const raw = this.fromStorage("psmc_marks_v1", "{}");
      try {
        const obj = JSON.parse(raw);
        this.markStore = (obj && typeof obj === "object") ? obj : {};
      } catch (e) {
        console.error("点位存档解析失败:", e);
        this.markStore = {};
      }
    },
    saveMarkStore() {
      try {
        this.toStorage("psmc_marks_v1", JSON.stringify(this.markStore));
      } catch (e) {
        console.error("点位存档写入失败:", e);
      }
    },
    saveMarks() {
      if (!this.selectedMap) return;
      this.markStore[this.selectedMap] = this.markList.map((m) => m.serialize());
      this.saveMarkStore();
    },
    loadMarksForMap(mapName) {
      this.clearMarkLayers();
      if (!mapName) return;
      let arr = this.markStore[mapName];
      if (!arr) {
        arr = this.importBuiltinLocations(mapName);
        this.markStore[mapName] = arr;
        this.saveMarkStore();
      }
      arr.forEach((d) => {
        try {
          this.addMarkAt(new LatLng(d.lat, d.lng), d);
        } catch (e) {
          console.error("恢复点位失败:", d, e);
        }
      });
    },
    importBuiltinLocations(mapName) {
      const out = [];
      try {
        if (!this.mapData || !this.mapData.data) return out;
        const md = this.mapData.data.find((m) => m.name === mapName);
        if (!md || !md.locations) return out;
        md.locations.forEach((item, idx) => {
          const nm = item[0] || "";
          const ll = item[1] || [];
          if (typeof ll[0] !== "number" || typeof ll[1] !== "number") return;
          out.push({
            id: `builtin-${mapName}-${idx}`,
            markKey: "custom",
            name: nm,
            note: "",
            radius: 0,
            lat: ll[0],
            lng: ll[1],
            fromBuiltin: true,
          });
        });
      } catch (e) {
        console.error("导入内置点位失败:", e);
      }
      return out;
    },
    restoreBuiltinMarks() {
      if (!this.selectedMap) return;
      const builtins = this.importBuiltinLocations(this.selectedMap);
      if (builtins.length === 0) {
        this.markIoMsg = "当前地图没有内置点位";
        return;
      }
      const existIds = new Set(this.markList.map((m) => m.id));
      let added = 0;
      builtins.forEach((d) => {
        if (existIds.has(d.id)) return;
        this.addMarkAt(new LatLng(d.lat, d.lng), d);
        added++;
      });
      this.saveMarks();
      this.markIoMsg = added > 0 ? `已恢复 ${added} 个内置点位` : "内置点位已全部存在";
    },
    buildExportData(onlyCurrent) {
      this.saveMarks();
      const maps = {};
      if (onlyCurrent) {
        const m = this.selectedMap;
        if (m) maps[m] = this.markStore[m] || [];
      } else {
        Object.keys(this.markStore).forEach((k) => { maps[k] = this.markStore[k]; });
      }
      return {
        app: "psmc-marks",
        version: 1,
        exportedAt: new Date().toISOString(),
        scope: onlyCurrent ? "single" : "all",
        maps,
      };
    },
    stampNow() {
      const d = new Date();
      return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    },
    downloadJson(data, filename) {
      try {
        const text = JSON.stringify(data, null, 2);
        const blob = new Blob([text], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        this.markIoMsg = `已导出 ${filename}`;
      } catch (e) {
        console.error("导出失败:", e);
        this.markIoMsg = `导出失败: ${e.message}`;
      }
    },
    exportMarksAll() {
      this.downloadJson(this.buildExportData(false), `psmc-marks-all-${this.stampNow()}.json`);
    },
    exportMarksCurrent() {
      if (!this.selectedMap) {
        this.markIoMsg = "未选择地图";
        return;
      }
      const safe = this.selectedMap.replace(/[\\/:*?"<>|\s]/g, "_");
      this.downloadJson(this.buildExportData(true), `psmc-marks-${safe}-${this.stampNow()}.json`);
    },
    exportMarksClipboard() {
      const text = JSON.stringify(this.buildExportData(false), null, 2);
      this.markIoText = text;
      this.markIoDialog = true;
      const done = () => { this.markIoMsg = "已复制到剪贴板"; };
      const fallback = () => { this.markIoMsg = "浏览器禁止自动复制，请手动复制文本框内容"; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(fallback);
        } else { fallback(); }
      } catch (e) { fallback(); }
    },
    pickMarkFile() {
      const el = this.$refs.markFileInput;
      if (el) el.click();
    },
    onMarkFileChosen(ev) {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.applyImport(String(reader.result || ""));
        ev.target.value = "";
      };
      reader.onerror = () => { this.markIoMsg = "文件读取失败"; };
      reader.readAsText(f, "utf-8");
    },
    importMarksFromText() {
      this.applyImport(this.markIoText);
    },
    applyImport(text) {
      let obj;
      try { obj = JSON.parse(text); } catch (e) {
        this.markIoMsg = "JSON 格式错误，无法解析";
        return;
      }
      if (!obj || typeof obj !== "object" || !obj.maps || typeof obj.maps !== "object") {
        this.markIoMsg = "数据格式不正确：缺少 maps 字段";
        return;
      }
      const clean = {};
      let count = 0;
      Object.keys(obj.maps).forEach((mapName) => {
        const arr = obj.maps[mapName];
        if (!Array.isArray(arr)) return;
        clean[mapName] = [];
        arr.forEach((d, idx) => {
          if (!d || typeof d !== "object") return;
          if (typeof d.lat !== "number" || typeof d.lng !== "number") return;
          clean[mapName].push({
            id: d.id || `imp-${mapName}-${idx}-${Date.now()}`,
            markKey: d.markKey || "custom",
            name: String(d.name || ""),
            note: String(d.note || ""),
            radius: Number(d.radius) || 0,
            lat: d.lat,
            lng: d.lng,
            fromBuiltin: !!d.fromBuiltin,
          });
          count++;
        });
      });
      if (this.markIoMode === "overwrite") {
        this.markStore = clean;
      } else {
        Object.keys(clean).forEach((mapName) => {
          const exist = Array.isArray(this.markStore[mapName]) ? this.markStore[mapName] : [];
          // 注意: 本文件已从 leaflet 导入 Map, 会遮蔽 JS 原生 Map。
          // 此处需原生 Map 做按 id 去重合并, 故显式走 window.Map。
          const dedupe = new window.Map();
          exist.forEach((d) => dedupe.set(d.id, d));
          clean[mapName].forEach((d) => dedupe.set(d.id, d));
          this.markStore[mapName] = Array.from(dedupe.values());
        });
      }
      this.saveMarkStore();
      this.loadMarksForMap(this.selectedMap);
      this.markIoMsg = `导入成功：${count} 个点位`;
    },
    /**
     * Try to get item from localStorage, return defVal if it fails or item is not in storage
     * @param {String} item - item in localStorage
     * @param defVal - value returned if localStorage is missing, or item not present in localStorage
     * @returns {String|*} returns string if item in localStorage, defVal otherwise
     */
    fromStorage(item, defVal) {
      console.log("fromStorage:", [item, defVal]);
      if (localStorage) {
        try {
          return localStorage.getItem(item) || defVal;
        } catch (e) {
          console.error(`Can't load ${item} from localStorage:`, e);
          this.errorString = "无法从本地存储加载!";
          this.errorStringSub = `${e.name}: ${e.message}`;
        }
      }

      // if retrieving failed or localStorage does not exist, return default value
      return defVal;
    },
    /**
     * Try to save item in localStorage
     * @param item - item name
     * @param val - value of item
     */
    toStorage(item, val) {
      console.log("toStorage:", [item, val]);
      if (localStorage) {
        try {
          localStorage.setItem(item, val.toString());
        } catch (e) {
          console.error("Can't save to localStorage");
          this.errorString = "无法保存到本地存储!";
          this.errorStringSub = `${e.name}: ${e.message}`;
        }
      } else {
        console.warn("No access to localStorage");
      }
    },
    /**
     * Open GitHub page of this project
     */
    openGitHub() {
      location.href = "https://github.com/GT730/psmc";
    },
    /**
     * Open author Bilibili space
     */
    openBilibili() {
      location.href = "https://space.bilibili.com/177777162";
    },
    /**
     * Handle mortar type change from v-select
     * @param sel - selected mortar type name
     */
    onMortarTypeChange(sel) {
      const idx = this.mortarTypes.findIndex((m) => m.name === sel);
      this.mTypeIndex = idx >= 0 ? idx : 0;
      this.selectedChargeName = undefined;
      this.chargeSolutions = [];
    },
    /**
     * 选择药包后立即刷新底部主射击诸元。
     * @param {Object} solution - {charge, low, high}
     */
    selectCharge(solution) {
      if (!solution || !solution.charge) { return; }
      this.selectedChargeName = solution.charge.name;
      this.calcAndUpdate(false);
    },
    /**
     * 去掉药包名前缀，列表里只显示 1号药 / 2号药。
     * @param {String} name - 完整药包名
     * @returns {String}
     */
    shortChargeName(name) {
      return String(name || "").replace(/^(IG18|92步兵炮)\s+/, "");
    },
    /**
     * Set theme mode: auto / light / dark
     */
    setThemeMode(mode) {
      if (typeof window !== "undefined" && window.__PSMC_SET_THEME__) {
        const r = window.__PSMC_SET_THEME__(mode);
        this.themeState.isDark = r.current === "dark";
        if (this.$vuetify) { this.$vuetify.dark = this.themeState.isDark; }
      }
    },

    clearPrimaryLine() {
      if (this.primaryLine && this.map.hasLayer(this.primaryLine)) {
        this.map.removeLayer(this.primaryLine);
      }
    },

    clearFireLine() {
      if (this.fireLine && this.map.hasLayer(this.fireLine)) {
        this.map.removeLayer(this.fireLine);
      }
    },

    clearFireArea() {
      if (this.fireArea && this.map.hasLayer(this.fireArea)) {
        this.map.removeLayer(this.fireArea);
      }
    },

    clearSubTargetLine() {
      if (this.subTargetLine && this.map.hasLayer(this.subTargetLine)) {
        this.map.removeLayer(this.subTargetLine);
      }
    },

    /**
     * This function works in tandem with showHeightmap watcher.
     * To bet set to layer.on("load"). Checks what layer to remove after one layer has finished loading.
     */
    showHeightmapOnLoad() {
      console.log("showHeightmapOnLoad");
      const heightmap = this.squadMap.getHeightmapTileLayer();
      const mapLayer = this.squadMap.getMapTileLayer();
      // make sure this function is not being called multiple times
      heightmap.off("load", this.showHeightmapOnLoad);
      mapLayer.off("load", this.showHeightmapOnLoad);
      setTimeout(() => {
        console.log("showHeightmapOnLoad timeout");
        // safety check if it should still be removed
        if (this.showHeightmap && this.map.hasLayer(mapLayer)) {
          this.map.removeLayer(mapLayer);
        } else if (!this.showHeightmap && this.map.hasLayer(heightmap)) {
          this.map.removeLayer(heightmap);
        }
      }, 250);
    },
    showPhotomapOnLoad() {
      console.log("showPhotomapOnLoad");
      const photomap = this.squadMap.getPhotomapTileLayer();
      const mapLayer = this.squadMap.getMapTileLayer();
      // make sure this function is not being called multiple times
      photomap.off("load", this.showPhotomapOnLoad);
      mapLayer.off("load", this.showPhotomapOnLoad);
      setTimeout(() => {
        console.log("showPhotomapOnLoad timeout");
        // safety check if it should still be removed
        if (this.showPhotomap && this.map.hasLayer(mapLayer)) {
          this.map.removeLayer(mapLayer);
        } else if (!this.showPhotomap && this.map.hasLayer(photomap)) {
          this.map.removeLayer(photomap);
        }
      }, 250);
    },
    onDragStartListener() {
      this.dragging = true;
    },
    onDragEndListener() {
      this.dragging = false;
      this.updateSubTargets(false);
      this.calcAndUpdate(false);
    },
    calcAndUpdate(delayUpdate = this.delayCalcUpdate) {
      console.log("calcAndUpdate", this.mortar, this.target, this.secondaryTarget);
      if (this.mortar && this.target) {
        // handle line/area fire
        if (this.targetType !== TARGET_TYPE.POINT && this.secondaryTarget) {
          this.clearPrimaryLine();
          // this.subTargetsHolder.genLineFire(this.secondaryTarget.pos, this.target.pos, this.subTargetSpacing);
          // this.subTargetsHolder.showAll();
          console.log("subTargets:", this.subTargetsHolder.targets.length, this.subTargetsHolder.targets);
          console.log("currentSubTarget:", this.currentSubTarget);
          const cSubTargetPos = this.subTargetsHolder.targets[this.currentSubTarget].pos;
          var settings = this.calcMortarSettings(this.mortar.pos, cSubTargetPos);
          this.setMortarSettings(settings, delayUpdate);

          const ele = settings.elevation;
          const inRange = !Number.isNaN(ele) && this.mortarType.maxDistance >= settings.dist && settings.dist >= this.mortarType.minDistance;
          if (!inRange)
          {
            settings.elevation = NaN;
          }

          this.drawSubTargetLine(this.mortar.pos, cSubTargetPos, inRange);

          if (this.targetType === TARGET_TYPE.LINE) {
            this.clearFireArea();
            this.drawFireLine();
          } else {
            this.clearFireLine();
            this.drawFireArea();
          }
        } else {
          this.clearFireLine();
          this.clearFireArea();
          this.clearSubTargetLine();
          this.subTargetsHolder.hideAll();
          var settings = this.calcMortarSettings(this.mortar.pos, this.target.pos);
          this.setMortarSettings(settings, delayUpdate);

          const ele = settings.elevation;
          const inRange = !Number.isNaN(ele) && this.mortarType.maxDistance >= settings.dist && settings.dist >= this.mortarType.minDistance;
          if (!inRange)
          {
            settings.elevation = NaN;
          }
          this.drawPrimaryLine(this.mortar.pos, this.target.pos, inRange);
        }
      } else {
        this.clearPrimaryLine();
        this.clearFireLine();
        this.clearFireArea();
        this.clearSubTargetLine();
        this.subTargetsHolder.hideAll();
        this.chargeSolutions = [];
        this.selectedChargeName = undefined;
      }
    },
    updateSubTargets() {
      if (this.mortar && this.target && this.secondaryTarget && this.targetType !== TARGET_TYPE.POINT) {
        // this.removeSubTargets();
        // this.calcMortarSecondary(this.mortar, this.secondaryTarget, this.delayCalcUpdate);
        switch (this.targetType) {
          case TARGET_TYPE.LINE:
            this.subTargetsHolder.genLineFire(this.secondaryTarget.pos, this.target.pos, this.subTargetSpacing);
            break;
          case TARGET_TYPE.AREA:
            this.subTargetsHolder.genAreaFire(this.secondaryTarget.pos, this.target.pos, this.subTargetSpacing);
            break;
          default:
            console.log("Trying invoke subTargetsHolder for target type:", this.targetType);
            break;
        }
        this.currentSubTarget = Math.min(this.currentSubTarget, this.subTargetsHolder.targets.length - 1);
        this.subTargetsHolder.showAll();
        this.subTargetsHolder.targets[this.currentSubTarget].setSelected(true);
      } else {
        this.subTargetsHolder.hideAll();
        // this.clearSecondaryLines();
      }
    },

    /**
     * Formats a keypad string. If type is given, sets error state for placePin textField for that type.
     * @param {String} kp - keypad string
     * @param {Number} type - type of PIN_TYPE
     * @returns {String} returns formatted string, or initial string if formatting fails
     */
    formatKP(kp, type) {
      // check if keypad is valid by calculating position
      let gotError = false;
      try {
        // fails when keypad is invalid
        Utils.getPos(kp);
      } catch (e) {
        // keypad is invalid, set error state of textField based on type
        gotError = true;
      }

      if (type === PIN_TYPE.MORTAR) {
        this.placePinVars.mError = gotError;
      } else if (type === PIN_TYPE.TARGET) {
        this.placePinVars.tError = gotError;
      }

      // formatKeyPad() should never fail, so we return it
      try {
        return Utils.formatKeyPad(kp);
      } catch (e) {
        // but just in case, we return initial value on error
        return kp;
      }
    },

    /**
     * Opens up Raven's error report dialog with custom text
     */
    showRavenReportDialog() {
      Raven.showReportDialog({
        lang: "en",
        title: "I flipped  the logi.",
        subtitle: "An error occurred.",
        labelName: "Name (mandatory, but can be fake)",
        labelEmail: "Email (mandatory, but can be fake)",
        user: {
          name: "John Doe",
          email: "john@doe.com",
        },
      });
    },
  },
  watch: {
    "themeState.mode"(newMode) {
      this.setThemeMode(newMode);
    },
    /**
     * Changes to selected map and saves it in localStorage
     * @param {String} newMap - name of new map
     */
    selectedMap(newMap) {
      console.log("selectedMap:", newMap);
      this.changeMap(newMap);
      this.toStorage("selectedMap", newMap);
    },
    /**
     * Toggles keypad grid visibility and saves state to localStorage
     * @param {Boolean} b - showGrid state boolean
     */
    showGrid(b) {
      console.log("showGrid:", b);
      if (b) {
        this.map.addLayer(this.grid);
      } else {
        this.map.removeLayer(this.grid);
      }
      this.toStorage("showGrid", b);
    },
    /**
     * Toggles heightmap visibility and saves state to localStorage
     * @param {Boolean} b - showHeightmap state boolean
     */
    showHeightmap(b) {
      console.log("showHeightmap:", b);
      if (b && this.squadMap.hasHeightmap) {
        console.log("adding heightmap");
        this.showPhotomap = false;
        const heightmap = this.squadMap.getHeightmapTileLayer();
        if (!this.map.hasLayer(heightmap)) {
          this.map.addLayer(heightmap);
          heightmap.on("load", this.showHeightmapOnLoad);
        }
      } else {
        console.log("removing heightmap");
        const mapLayer = this.squadMap.getMapTileLayer();
        if (!this.map.hasLayer(mapLayer)) {
          this.map.addLayer(mapLayer);
          mapLayer.on("load", this.showHeightmapOnLoad);
        }
      }
      this.toStorage("showHeightmap", b);
    },
    showPhotomap(b) {
      console.log("showPhotomap:", b);
      if (b && this.squadMap.hasPhotomap) {
        console.log("adding photomap");
        this.showHeightmap = false;
        const photomap = this.squadMap.getPhotomapTileLayer();
        if (!this.map.hasLayer(photomap)) {
          this.map.addLayer(photomap);
          photomap.on("load", this.showPhotomapOnLoad);
        }
      } else {
        console.log("removing photomap");
        const mapLayer = this.squadMap.getMapTileLayer();
        if (!this.map.hasLayer(mapLayer)) {
          this.map.addLayer(mapLayer);
          mapLayer.on("load", this.showPhotomapOnLoad);
        }
      }
      this.toStorage("showPhotomap", b);
    },
    /**
     * Toggles locations visibility and saves state to localStorage
     * @param {Boolean} b - showLocations state boolean
     */
    showLocations(b) {
      console.log("showLocations:", b);
      // 控制自定义点位显隐
      this.markList.forEach((m) => {
        if (b) { m.show(); } else { try { m.hide(); } catch (e) { /* ignore */ } }
      });
      this.toStorage("showLocations", b);
    },
    /**
     * Triggers calculation on position change of active mortar
     */
    "mortar.pos": function mortarPosWatcher() {
      console.log("mortarPosWatcher");
      this.updateSubTargets();
      this.calcAndUpdate();
    },
    /**
     * Triggers calculation on position change of active target
     */
    "target.pos": function targetPosWatcher() {
      console.log("targetPosWatcher:", this.target);
      this.updateSubTargets();
      this.calcAndUpdate();
    },
    "secondaryTarget.pos": function secondaryTargetPosWatcher() {
      console.log("secondaryTargetPosWatcher:", this.secondaryTarget);
      this.updateSubTargets();
      this.calcAndUpdate();
    },
    warningTooMuchSubTargets(b) {
      console.log("warningTooMuchSubTargets", b);
      if (this.fireLine) {
        this.fireLine.setStyle({
          color: b ? "#ff3333" : "#3333ff",
        });
      }
    },
    /**
     * let new active mortar know that it is active now (in order to show min and max range circles)
     * @param {__PinHolder} newM - new active mortar
     * @param {__PinHolder} oldM - old active mortar
     */
    mortar(newM, oldM) {
      console.log("mortar:", [newM, oldM]);

      // we skip setting it inactive, if all mortars are supposed to have range circles
      if (oldM && !this.showAllRanges) {
        oldM.setActive(false, this.map);
      }
      if (newM) {
        newM.setActive(true, this.map);
      }
    },
    subTargetSpacing(i) {
      this.toStorage("secondaryRoundsSpacing", i);
      this.updateSubTargets();
      this.calcAndUpdate(false);
      // if (this.advancedMode && this.target && this.secondaryTarget && this.targetType !== TARGET_TYPE.POINT) {
      //   this.calcSubTargets();
      // }
    },

    /**
     * Let's all markers know that the pin size has changed. Removes them from map,
     * then adds them again to force redraw.
     * @param {Number} newSize - new pin size
     */
    pinSize(newSize) {
      console.log("pinSize:", newSize);
      this.placedMortars.forEach((marker) => {
        marker.size = newSize;
        // marker.removeFrom(this.map);
        // marker.addTo(this.map);
      });
      this.placedTargets.forEach((marker) => {
        marker.size = newSize;
      });
      this.placedFobs.forEach((marker) => {
        marker.size = newSize;
      });
      this.toStorage("pinSize", `${newSize}`);
    },

    /**
     * Sets all mortars as "active" in order for all of them to show range circles.
     * @param {Boolean} b - showAllRanges state boolean
     */
    showAllRanges(b) {
      this.placedMortars.forEach((mortar) => {
        // we just need to update the mortars that are not active
        if (mortar !== this.mortar) {
          mortar.setActive(b, this.map);
        }
      });
      this.toStorage("showAllRanges", b);
    },

    /**
     * Stores delayCalcUpdate state in localStorage.
     * @param {Boolean} b - delayCalcUpdate state boolean
     */
    delayCalcUpdate(b) {
      this.toStorage("delayCalcUpdate", b);
    },

    /**
     * Stores hideLoadingBar state in localStorage.
     * @param {Boolean} b - hideLoadingBar state boolean
     */
    hideLoadingBar(b) {
      this.toStorage("hideLoadingBar", b);
    },

    /**
     * Updates maxDistance of placed mortars.
     *
     * @param {MortarType} mType - mortar type
     */
    mortarType(mType) {
      this.placedMortars.forEach((m) => {
        m.setMaxDistance(mType.maxDistance);
        m.setMinDistance(mType.minDistance);
      });
    },

    /**
     * @param {TARGET_TYPE} tType - target type, one of TARGET_TYPE enum
     */
    targetType(tType) {
      this.updateSubTargets();
      this.calcAndUpdate(false);
      this.toStorage("targetType", tType);
    },
    /**
     * Keeps track fo the current subTarget and recalculates the mortar settings.
     */
    currentSubTarget(newI, oldI) {
      console.log("currentSubTarget:", [newI, oldI]);
      try {
        this.subTargetsHolder.targets[oldI].setSelected(false);
      } catch (e) {
        console.warn(`old current subtarget at ${oldI} does not exist anymore`);
      }
      this.subTargetsHolder.targets[newI].setSelected(true);
      this.calcAndUpdate(false);
    },
    /**
     * Saves the mortar type index in localStorage
     * and updates placed mortar markers to display correct the max distance.
     */
    mTypeIndex(newIndex) {
      this.calcAndUpdate(false);
      this.toStorage("mTypeIndex", newIndex);
    },
    /**
     * 保存"测试武器"开关状态
     * @param {Boolean} v - 是否显示测试武器
     */
    testWeaponEnabled(v) {
      this.toStorage("testWeaponEnabled", v);
    },
    /**
     * 保存"跟随服务器"开关状态（由 public/js/s44sync.js 读取）
     * @param {Boolean} v - 是否跟随服务器
     */
    followServerEnabled(v) {
      this.toStorage("followServerEnabled", v);
    },
  },
  computed: {
    /**
     * 抽屉宽度：桌面固定 330，移动端按屏宽收窄，避免只留一条缝看地图。
     * @return {Number} 像素宽度
     */
    drawerWidth() {
      if (!this.isMobile) { return 330; }
      const w = (window.innerWidth || 390);
      return Math.min(320, Math.round(w * 0.86));
    },
    /**
     * 地图选择下拉的尺寸。
     *
     * 原来是 `max-height="90%"`，但 Vuetify 的 maxHeight 直接塞给
     * .v-menu__content 的 CSS max-height，百分比按**父容器**（dense 工具栏，约 48px）
     * 解析 → 只剩 ~43px，下拉只露一行、滚动条极细，
     * 用户看到的就是"只剩几张地图，缺了一堆"。
     * 必须给绝对像素值。
     * @return {Object} menu-props
     */
    mapMenuProps() {
      const vh = this.vhHeight || window.innerHeight || 800;
      // 尽量占满工具栏以下到屏幕底部。
      // maxH 下限给 240，保证横屏也有可用的列表高度。
      const maxH = Math.max(240, Math.round(vh - 90));
      return {
        maxHeight: maxH,
        minWidth: Math.max(200, this.drawerWidth - 20),
        offsetY: true,
        // 注意：这里不能写 auto:true —— VMenu 的 calculatedMaxHeight()
        // 在 auto 模式下会强制返回 '200px'，反而把列表压得更矮。
        // 想渲染全部 48 项见 `mapSelect` 的 ref 处理（拉满 lastItem）。
      };
    },
    /**
     * 迫击炮类型列表（受"测试武器"开关过滤）
     * @return {MortarType[]}
     */
    mortarTypes() {
      const all = this.postScriptum
        ? Utils.getPSMortarTypes()
        : Utils.getSquadMortarTypes();
      const base = this.testWeaponEnabled ? all : all.filter((w) => !w._test);
      const groups = [
        { name: "IG18", prefix: "IG18 " },
        { name: "92步兵炮", prefix: "92步兵炮 " },
      ];
      const out = [];
      const done = new Set();
      base.forEach((w) => {
        const g = groups.find((item) => w.name.startsWith(item.prefix));
        if (!g) { out.push(w); return; }
        if (done.has(g.name)) { return; }
        done.add(g.name);
        const charges = base.filter((x) => x.name.startsWith(g.prefix));
        out.push({
          name: g.name,
          charges,
          group: true,
          velocity: null,
          minDistance: Math.min(...charges.map((c) => c.minDistance)),
          maxDistance: Math.max(...charges.map((c) => c.maxDistance)),
        });
      });
      return out;
    },
    isDark() {
      return this.themeState.isDark;
    },
    /**
     * 放置弹窗：落点纬度（6 位小数）
     * @return {String}
     */
    markDraftLat() {
      const ll = this.menuLatlng;
      return ll ? Number(ll.lat).toFixed(6) : "-";
    },
    /**
     * 放置弹窗：落点经度（6 位小数）
     * @return {String}
     */
    markDraftLng() {
      const ll = this.menuLatlng;
      return ll ? Number(ll.lng).toFixed(6) : "-";
    },
    /**
     * 右键菜单位置对应的网格坐标（KP），用于菜单标题栏显示
     * @return {String}
     */
    menuKeypad() {
      const ll = this.menuLatlng;
      if (!ll) return "";
      try {
        return Utils.getKP(ll.lat, ll.lng) || "";
      } catch (e) {
        return "";
      }
    },
    /**
     * Returns formatted bearing string for DOM element
     * @return {String} formatted string
     */
    DOMbearing() {
      return this.formatDOMBearing(this.mortarSettings.bearing);
    },
    /**
     * Returns formatted elevation string for DOM element
     * @return {String} formatted string
     */
    DOMelevation() {
      const low = Number.isFinite(this.mortarSettings.lowElevation)
        ? this.mortarSettings.lowElevation
        : this.mortarSettings.elevation;
      const high = this.mortarSettings.highElevation;
      // 只有 IG18/92 这种带 charges 的双弹道武器才显示高角；
      // 且高低相同（单解）时只显示一个值。
      if (this.mortarType && (this.mortarType.charges || this.mortarType.rangeTableHigh) && Number.isFinite(high)
        && Math.abs(high - low) > 0.05) {
        const lo = (Math.round(low * 10) / 10).toFixed(1);
        const hi = (Math.round(high * 10) / 10).toFixed(1);
        return `低 ${lo} / 高 ${hi}密位`;
      }
      return this.formatDOMElevation(low);
    },
    /**
     * Returns formatted dist string for DOM element
     * @return {String} formatted string
     */
    DOMdist() {
      return `↔${Utils.pad(Math.round(this.mortarSettings.dist), 4)}米`;
    },
    /**
     * Returns formatted dHeight string for DOM element
     * @return {String} formatted string
     */
    DOMhDelta() {
      if (this.mortarSettings.dHeight > 0) {
        return `↕+${Utils.pad(Math.round(this.mortarSettings.dHeight), 3)}米`;
      }
      return `↕-${Utils.pad(Math.round(-this.mortarSettings.dHeight), 3)}米`;
    },
    /**
     * Returns current mortar type as MortarType instance.
     *
     * @return {MortarType}
     */
    mortarType() {
      return this.mortarTypes[this.mTypeIndex];
    },
  },
};
</script>

<style>
@import "~material-icons/iconfont/material-icons.css";
@import "~leaflet/dist/leaflet.css";
@import "~typeface-roboto/index.css";
@import "~hack-font/build/web/hack.css";

/*hide scrollbar*/
body {
  overflow-y: hidden;
}

body::-webkit-scrollbar {
  display: none;
}

.leaflet-container {
  background-color: rgba(255, 0, 0, 0);
}

.leaflet-tooltip {
  color: white;
  /*border-radius: unset;*/
  /*border: unset;*/
  /*font-family: monospace;*/
  /*font-weight: bold;*/
  /*opacity: 0.5;*/
  /*box-shadow: unset;*/
  border-top: unset;
  border-left: unset;
  border-right: unset;
  padding: 0 0.5em;
  white-space: nowrap;
  border-radius: 1em;
  /*font-family: monospace;*/

  font-family: "Hack", monospace;
  background-color: rgba(0, 0, 0, 0.33);
  text-shadow: 0.1em 0.1em 0.2em rgba(0, 0, 0, 1);
  font-size: large;
}

#map {
  cursor: crosshair;
  z-index: 0;
  /*width: 100%;*/
  /*height: 100%;*/
}

#heightmap {
  visibility: hidden;
  position: absolute;
}

.font-mono {
  font-family: "Hack", monospace;
}

/* ==================== 弹窗通用补充（导入导出 / FAB 放点） ==================== */

.pd-hint-block {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--pd-fg-dim);
  padding: 7px 10px;
  margin-bottom: 12px;
  border-radius: 8px;
  background: var(--pd-input-bg);
  border-left: 2px solid rgba(25, 118, 210, 0.5);
}

.pd-btns { display: flex; flex-wrap: wrap; gap: 8px; }

.pd-radio { margin: 0 !important; }
.pd-radio .v-input--selection-controls { margin: 0 !important; padding-top: 0 !important; }
.pd-radio .v-label { font-size: 13px !important; }

.pd-textarea .v-input__slot {
  background: var(--pd-input-bg) !important;
  border-radius: 8px !important;
  box-shadow: none !important;
}
.pd-textarea textarea {
  font-family: "Hack", monospace !important;
  font-size: 12px !important;
  line-height: 1.5 !important;
  color: var(--pd-fg) !important;
}
.pd-textarea textarea::placeholder { color: var(--pd-fg-dim) !important; }

.pd-msg {
  font-size: 11.5px;
  color: #1976d2;
  padding: 6px 10px;
  border-radius: 7px;
  background: rgba(25, 118, 210, 0.10);
  margin-top: 4px;
}

/* fix bug1: 输入框垂直偏下 —— v-input 自带 margin-top:4px/padding-top:12px，
   且 .v-input__slot 有额外的垂直 padding。全部清零并固定行高，保证三者垂直居中。 */
.pd-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pd-input-row .v-input {
  margin: 0 !important;
  padding: 0 !important;
  min-height: 40px !important;
  display: flex !important;
  align-items: center !important;
}

.pd-input-row .v-input__control,
.pd-input-row .v-input__slot {
  min-height: 40px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  display: flex !important;
  align-items: center !important;
}

.pd-input-row .v-input__slot input {
  padding: 0 !important;
  height: 38px !important;
  line-height: 38px !important;
}

.pd-input-row .v-text-field__details { display: none !important; }

/* 图标与加号按钮统一 40x40，与输入框同高 */
.pd-input-row .pd-color-btn,
.pd-input-row .pd-add-btn {
  flex: 0 0 auto !important;
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  margin: 0 !important;
  align-self: center !important;
}

.pd-color-btn {
  flex: 0 0 auto !important;
  margin: 0 !important;
  width: 44px !important;
  height: 44px !important;
  border-radius: 9px !important;
  background: var(--pd-input-bg) !important;
}
.pd-color-btn:hover { background: var(--pd-hover) !important; }

.pd-input--kp { flex: 1 1 auto; }
.pd-input--kp input {
  font-family: "Hack", monospace !important;
  font-size: 13px !important;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.pd-add-btn {
  flex: 0 0 auto !important;
  margin: 0 !important;
  width: 40px !important;
  height: 40px !important;
  border-radius: 9px !important;
  background: rgba(25, 118, 210, 0.14) !important;
  color: #1976d2 !important;
}
.pd-add-btn:hover { background: rgba(25, 118, 210, 0.24) !important; }
.pd-add-btn.v-btn--disabled { background: var(--pd-input-bg) !important; opacity: 0.4 !important; }

.pd-changelog { max-height: 62vh; overflow-y: auto; padding: 14px 18px !important; }

/* ==================== 左侧菜单栏（块状布局重构） ==================== */

.v-navigation-drawer.v-navigation-drawer--fixed {
  /* width 由 :width="330" prop 控制，此处不覆盖，避免 translateX 计算不一致 */
  -webkit-backdrop-filter: blur(16px) saturate(1.15);
  backdrop-filter: blur(16px) saturate(1.15);
  background: rgba(255, 255, 255, 0.86) !important;
  border-right: 1px solid rgba(0, 0, 0, 0.08);
}

html[data-theme="dark"] .v-navigation-drawer.v-navigation-drawer--fixed,
.theme--dark .v-navigation-drawer.v-navigation-drawer--fixed {
  background: rgba(28, 28, 30, 0.86) !important;
  border-right: 1px solid rgba(255, 255, 255, 0.10);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .v-navigation-drawer.v-navigation-drawer--fixed { background: rgba(255, 255, 255, 0.98) !important; }
  html[data-theme="dark"] .v-navigation-drawer.v-navigation-drawer--fixed { background: rgba(28, 28, 30, 0.98) !important; }
}

/* fix bug7: 抽屉收起后不得残留任何可点击/可见区域遮挡底部密位显示。
   位移量改用 --psmc-drawer-w，否则宽度自适应后（手机 320px）仍按 330px 推，
   会露出 10px 缝隙。 */
.v-navigation-drawer--close {
  transform: translateX(calc(-1 * var(--psmc-drawer-w, 330px))) !important;
  pointer-events: none !important;
  visibility: hidden !important;
}

.v-navigation-drawer--open {
  visibility: visible !important;
  pointer-events: auto !important;
}

/* fix bug3: Vuetify 1.x 无 __content 类，真正的滚动容器是 aside 本身。
   隐藏滚动条外观但保留滚动能力。 */
.v-navigation-drawer {
  display: flex !important;
  flex-direction: column;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.v-navigation-drawer::-webkit-scrollbar {
  width: 0 !important;
  height: 0 !important;
  display: none !important;
}

/* 抽屉 1px 边框 div 不参与宽度计算 */
.v-navigation-drawer__border { display: none !important; }

/* 抽屉内所有可能产生滚动的容器一并隐藏条 */
.v-navigation-drawer *::-webkit-scrollbar {
  width: 0 !important;
  height: 0 !important;
  display: none !important;
}

.v-navigation-drawer * {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.drawer-sec { padding: 4px 0 8px; flex: 0 0 auto; }
.drawer-field { padding: 8px 16px 10px; }
.drawer-field--slider { padding-bottom: 22px; }

.drawer-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.03em;
  opacity: 0.72;
  margin-bottom: 7px;
  white-space: nowrap;
  min-height: 18px;
}

.drawer-label__icon { font-size: 15px !important; opacity: 0.85; }

.drawer-label__val {
  margin-left: auto;
  font-size: 11px;
  opacity: 0.9;
  padding: 1px 7px;
  border-radius: 5px;
  background: rgba(128,128,128,0.16);
}

.drawer-badge {
  margin-left: 6px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 1px 6px;
  border-radius: 4px;
  background: #1976d2;
  color: #fff;
  flex: 0 0 auto;
}

.drawer-toggle {
  display: flex !important;
  width: 100% !important;
  border-radius: 9px !important;
  overflow: hidden;
  background: rgba(128,128,128,0.12) !important;
}

.drawer-toggle .v-btn {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  max-width: none !important;
  height: 34px !important;
  margin: 0 !important;
  padding: 0 6px !important;
  border: none !important;
  border-radius: 0 !important;
  font-size: 12px !important;
  letter-spacing: 0 !important;
  text-transform: none !important;
  background: transparent !important;
}

.drawer-toggle .v-btn--active {
  background: rgba(25, 118, 210, 0.90) !important;
  color: #fff !important;
  font-weight: 500;
}

/* fix bug5: 对比度 WCAG AA（≥4.5:1）——浅色 #1a1a1a / 深色 #f5f5f5 */
.drawer-select .v-input__slot {
  background: rgba(128,128,128,0.14) !important;
  border-radius: 9px !important;
  min-height: 38px !important;
  box-shadow: none !important;
  padding: 0 10px !important;
}

.drawer-select input,
.drawer-select .v-select__selection,
.drawer-select .v-select__selection--comma {
  font-size: 13px !important;
  font-weight: 500 !important;
  color: #1a1a1a !important;
  opacity: 1 !important;
}

.drawer-select .v-icon { color: rgba(26,26,26,0.62) !important; }

/* 深色主题 */
html[data-theme="dark"] .drawer-select input,
html[data-theme="dark"] .drawer-select .v-select__selection,
html[data-theme="dark"] .drawer-select .v-select__selection--comma,
.theme--dark .drawer-select input,
.theme--dark .drawer-select .v-select__selection,
.theme--dark .drawer-select .v-select__selection--comma {
  color: #f5f5f5 !important;
}

html[data-theme="dark"] .drawer-select .v-icon,
.theme--dark .drawer-select .v-icon {
  color: rgba(245,245,245,0.72) !important;
}

/* fix bug5: 下拉菜单真正可滚动 —— maxHeight 只限外层，内部 list 必须自己 overflow */
.v-menu__content {
  overflow-y: auto !important;
  overflow-x: hidden !important;
}

.v-menu__content .v-list {
  background: rgba(255,255,255,0.98) !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  /* 这里原本写死 max-height:316px !important。
     它会把外层 .v-menu__content 的 menu-props.maxHeight 完全压掉：
     地图下拉共 48 项（含 20 张 mod 图），316px 一屏只露 7 项，
     后面的图必须滚很久才能看到 —— 用户会直接判定"地图少了 N 多张"。
     改成不设上限，由外层按视口算出的 maxHeight 统一约束。 */
  max-height: none !important;
}

.v-menu__content .v-list__tile__title {
  font-size: 13px !important;
  font-weight: 400 !important;
  color: #1a1a1a !important;
  opacity: 1 !important;
  white-space: normal !important;
  overflow: visible !important;
  text-overflow: clip !important;
  line-height: 1.35 !important;
  height: auto !important;
  padding: 6px 0;
}

.v-menu__content .v-list__tile {
  height: auto !important;
  min-height: 42px !important;
  padding-top: 4px !important;
  padding-bottom: 4px !important;
}

.v-menu__content .v-list__tile--active .v-list__tile__title {
  font-weight: 600 !important;
  color: #1565c0 !important;
}

html[data-theme="dark"] .v-menu__content .v-list,
.theme--dark .v-menu__content .v-list {
  background: rgba(38,38,40,0.98) !important;
}

html[data-theme="dark"] .v-menu__content .v-list__tile__title,
.theme--dark .v-menu__content .v-list__tile__title {
  color: #f5f5f5 !important;
}

html[data-theme="dark"] .v-menu__content .v-list__tile--active .v-list__tile__title,
.theme--dark .v-menu__content .v-list__tile--active .v-list__tile__title {
  color: #64b5f6 !important;
}

.drawer-slider { margin: 0 !important; padding: 0 !important; }
.drawer-slider .v-slider__thumb { transform: scale(0.85); }
.drawer-slider .v-slider__ticks { opacity: 0.5; }

.drawer-alert {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 16px 10px;
  padding: 8px 11px;
  border-radius: 9px;
  font-size: 12px;
  background: rgba(1, 87, 155, 0.14);
  border-left: 3px solid #01579b;
  color: inherit;
}
.drawer-alert__icon { font-size: 16px !important; color: #4fc3f7; }

.drawer-groups { margin-bottom: 4px; }
.drawer-groups .v-list__group { margin-bottom: 2px; }
.drawer-groups .v-list__group__header__prepend-icon { margin-right: 0 !important; }

.drawer-groups .v-list-group > .v-list__group__header .v-list__tile {
  font-weight: 600;
  font-size: 12.5px;
  min-height: 44px !important;
  border-left: 2px solid transparent;
  transition: border-color 140ms ease, background 140ms ease;
}

.drawer-groups .v-list-group > .v-list__group__header .v-list__tile:hover {
  background: rgba(128,128,128,0.08);
}

.drawer-groups .v-list-group--active > .v-list__group__header .v-list__tile {
  border-left-color: #1976d2;
}

.drawer-groups .v-list__group__items {
  padding: 2px 0 6px !important;
  background: rgba(128,128,128,0.045);
  border-radius: 0 0 9px 9px;
}

.drawer-groups .v-list__group__items .v-list__tile {
  min-height: 48px !important;
  height: auto !important;
  padding-top: 6px !important;
  padding-bottom: 6px !important;
}

.drawer-groups .v-list__group__items .v-list__tile__title {
  font-size: 12.5px !important;
  line-height: 1.35 !important;
}

.drawer-groups .v-list__group__items .v-list__tile__sub-title {
  font-size: 10.5px !important;
  line-height: 1.35 !important;
  padding-top: 2px !important;
  opacity: 0.68;
  white-space: normal;
}

.drawer-groups .v-list__group__items .v-list__tile__action {
  min-width: 44px !important;
}

.drawer-subfield { padding: 8px 16px 12px; }

/* fix bug2: drawer 已设 :width="330"，Vuetify 自动把 v-content padding 算成 330px。
   此处只需再加 16px 视觉呼吸间距。 */
.v-content .mt-3 {
  padding-left: 16px !important;
  box-sizing: border-box;
  transition: padding-left 180ms ease;
}

.drawer-groups .v-list__group__items .v-layout {
  flex-wrap: wrap !important;
  gap: 4px;
  padding: 4px 0;
}

.drawer-groups .v-list__group__items .v-btn--icon {
  margin: 0 !important;
  width: 44px !important;
  height: 44px !important;
}

.drawer-groups .v-list__group__items .v-btn--icon img { width: 36px !important; }

.v-navigation-drawer .v-toolbar {
  flex: 0 0 auto;
  background: transparent !important;
  box-shadow: none !important;
  border-bottom: 1px solid rgba(128,128,128,0.16);
}

.v-navigation-drawer .v-toolbar__content {
  padding: 0 16px !important;
  height: 48px !important;
}

.v-navigation-drawer .v-toolbar__title {
  font-size: 15px !important;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.v-navigation-drawer .v-divider {
  border-color: rgba(128,128,128,0.14) !important;
  margin: 2px 0;
}

.about-bar {
  flex: 0 0 auto !important;
  position: sticky !important;
  bottom: 0;
  background: rgba(255,255,255,0.92);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(128,128,128,0.16);
  flex-wrap: wrap !important;
  gap: 6px;
}

html[data-theme="dark"] .about-bar,
.theme--dark .about-bar {
  background: rgba(28,28,30,0.92);
}

/* ==================== 点位弹窗（半透明毛玻璃 + 固定字段标题） ==================== */

/* 卡片本体：半透明毛玻璃，浅色默认 */
.pd-card {
  --pd-bg-rgb: 255, 255, 255;
  --pd-fg: rgba(0, 0, 0, 0.87);
  --pd-fg-dim: rgba(0, 0, 0, 0.55);
  --pd-sep: rgba(0, 0, 0, 0.12);
  --pd-input-bg: rgba(0, 0, 0, 0.05);
  --pd-border: rgba(0, 0, 0, 0.10);
  --pd-hover: rgba(0, 0, 0, 0.06);
  --pd-shadow: rgba(0, 0, 0, 0.30);

  background: rgba(var(--pd-bg-rgb), 0.85) !important;
  -webkit-backdrop-filter: blur(12px) saturate(1.2);
  backdrop-filter: blur(12px) saturate(1.2);
  border: 1px solid var(--pd-border) !important;
  border-radius: 14px !important;
  box-shadow: 0 12px 40px var(--pd-shadow) !important;
  color: var(--pd-fg);
  overflow: hidden;
}

/* 深色主题 */
.v-application--is-dark .pd-card,
.theme--dark .pd-card,
html[data-theme="dark"] .pd-card {
  --pd-bg-rgb: 30, 30, 30;
  --pd-fg: rgba(255, 255, 255, 0.92);
  --pd-fg-dim: rgba(255, 255, 255, 0.58);
  --pd-sep: rgba(255, 255, 255, 0.14);
  --pd-input-bg: rgba(255, 255, 255, 0.08);
  --pd-border: rgba(255, 255, 255, 0.13);
  --pd-hover: rgba(255, 255, 255, 0.08);
  --pd-shadow: rgba(0, 0, 0, 0.60);
}

/* 不支持 backdrop-filter 时降级 */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .pd-card { background: rgba(var(--pd-bg-rgb), 0.97) !important; }
}

/* 弹窗遮罩轻微模糊，形成层次（pd-dialog 由 VDialog 的 content-class 附加到 .v-dialog 上） */
.pd-dialog.v-dialog {
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
}

/* 标题栏 */
.pd-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--pd-sep);
}

.pd-header__icon { display: flex; align-items: center; }

.pd-header__title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.pd-header__sub {
  font-size: 11.5px;
  color: var(--pd-fg-dim);
  margin-left: 2px;
}

/* 主体 */
.pd-body { padding: 14px 18px 4px; }

.pd-body--scroll {
  overflow-y: auto;
  padding: 12px 14px 6px;
}

.pd-empty {
  padding: 28px 16px;
  text-align: center;
  color: var(--pd-fg-dim);
  font-size: 13px;
}

/* 字段：固定小标题 + 输入框 */
.pd-field { margin-bottom: 12px; }

.pd-label {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--pd-fg-dim);
  margin-bottom: 4px;
  user-select: none;
}

.pd-req {
  color: #ff5252;
  font-weight: 700;
  font-size: 12px;
  line-height: 1;
}

.pd-unit {
  font-size: 10px;
  opacity: 0.75;
  font-weight: 400;
}

.pd-hint {
  font-size: 11px;
  color: var(--pd-fg-dim);
  margin-left: 10px;
  white-space: nowrap;
}

/* 输入框：贴合半透明卡片 */
.pd-input .v-input__slot {
  background: var(--pd-input-bg) !important;
  border-radius: 8px !important;
  min-height: 38px !important;
  box-shadow: none !important;
}

.pd-input input,
.pd-input textarea {
  font-size: 13.5px !important;
  color: var(--pd-fg) !important;
}

.pd-input input::placeholder { color: var(--pd-fg-dim) !important; }

.pd-input--num input {
  font-family: "Hack", monospace;
  font-size: 12.5px !important;
}

/* 行卡片（管理弹窗） */
.pd-row {
  border: 1px solid var(--pd-sep);
  border-radius: 10px;
  padding: 10px 12px 4px;
  margin-bottom: 10px;
  background: rgba(var(--pd-bg-rgb), 0.35);
  transition: background 140ms ease, border-color 140ms ease;
}

.pd-row:hover {
  background: var(--pd-hover);
  border-color: var(--pd-border);
}

.pd-row--deleted {
  opacity: 0.45;
}

.pd-row--deleted .pd-input input {
  text-decoration: line-through;
}

.pd-row__top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  min-height: 28px;
}

.pd-row__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  padding: 3px 9px 3px 6px;
  border-radius: 20px;
  background: var(--pd-input-bg);
  border: 1px solid var(--pd-sep);
  white-space: nowrap;
}

.pd-row__seq {
  font-family: "Hack", monospace;
  font-size: 10.5px;
  color: var(--pd-fg-dim);
  opacity: 0.8;
}

.pd-row__grid { display: grid; gap: 0 12px; }

.pd-row__grid--2 { grid-template-columns: 1fr 1fr; }

.pd-row__grid--3 { grid-template-columns: 1fr 1fr 0.7fr; }

/* 小按钮（定位 / 删除） */
.pd-mini-btn {
  min-width: 0 !important;
  height: 28px !important;
  padding: 0 10px !important;
  border-radius: 7px !important;
  font-size: 12px !important;
  text-transform: none !important;
  letter-spacing: 0 !important;
  color: var(--pd-fg) !important;
  background: transparent !important;
}

.pd-mini-btn:hover { background: var(--pd-hover) !important; }

.pd-mini-btn--del { color: #ff6b6b !important; }
.pd-mini-btn--del:hover { background: rgba(255, 107, 107, 0.12) !important; }

.pd-mini-btn--undo { color: #4caf50 !important; }
.pd-mini-btn--undo:hover { background: rgba(76, 175, 80, 0.12) !important; }

/* 底部操作栏 */
.pd-actions {
  display: flex;
  align-items: center;
  padding: 10px 18px 12px;
  border-top: 1px solid var(--pd-sep);
}

.pd-actions__hint {
  font-size: 11px;
  color: var(--pd-fg-dim);
}

.pd-btn {
  min-width: 72px !important;
  height: 34px !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  text-transform: none !important;
  letter-spacing: 0 !important;
  color: var(--pd-fg) !important;
  background: var(--pd-input-bg) !important;
}

.pd-btn:hover { background: var(--pd-hover) !important; }

.pd-btn--primary {
  color: #fff !important;
  background: #1976d2 !important;
  font-weight: 500;
}

.pd-btn--primary:hover { background: #1565c0 !important; }

/* 落点坐标显示（放置弹窗） */
.pd-coord {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: "Hack", monospace;
  font-size: 12px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--pd-input-bg);
  border: 1px solid var(--pd-sep);
}

.pd-coord__k {
  font-size: 10.5px;
  color: var(--pd-fg-dim);
  font-weight: 400;
}

.pd-coord__v { color: var(--pd-fg); }

/* 弹窗出现动画 */
.pd-dialog .v-dialog {
  animation: pd-pop 180ms cubic-bezier(0.2, 0.9, 0.3, 1.15);
  border-radius: 14px;
  overflow: hidden;
}

@keyframes pd-pop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}

/* ==================== 右键菜单（半透明毛玻璃 + 三区横排） ==================== */

/* 覆写 Vuetify 1.5 的 .v-menu__content 默认外观（全站仅此处 1 个 v-menu）
   VMenu 1.5.24 不支持 content-class，故直接命中默认类名 */
.v-menu__content {
  background: transparent !important;
  box-shadow: none !important;
  border-radius: 12px !important;
  /* fix bug5: 移除 overflow:visible，改由前面的 overflow-y:auto 生效，
     否则菜单永远无法滚动 */
}

.ctx-menu {
  /* 主题变量：浅色默认 */
  --ctx-bg-rgb: 255, 255, 255;
  --ctx-fg: rgba(0, 0, 0, 0.87);
  --ctx-fg-dim: rgba(0, 0, 0, 0.55);
  --ctx-sep: rgba(0, 0, 0, 0.16);
  --ctx-hover: rgba(0, 0, 0, 0.07);
  --ctx-border: rgba(0, 0, 0, 0.12);
  --ctx-shadow: rgba(0, 0, 0, 0.28);

  background: rgba(var(--ctx-bg-rgb), 0.85);
  -webkit-backdrop-filter: blur(10px) saturate(1.2);
  backdrop-filter: blur(10px) saturate(1.2);
  border: 1px solid var(--ctx-border);
  border-radius: 12px;
  box-shadow: 0 8px 32px var(--ctx-shadow);
  color: var(--ctx-fg);
  overflow: hidden;
  animation: ctx-pop 150ms cubic-bezier(0.2, 0.9, 0.3, 1.2);
  transform-origin: top left;
  user-select: none;
}

/* 深色主题：跟随 Vuetify 的 v-application class */
.v-application--is-dark .ctx-menu,
.theme--dark .ctx-menu {
  --ctx-bg-rgb: 30, 30, 30;
  --ctx-fg: rgba(255, 255, 255, 0.92);
  --ctx-fg-dim: rgba(255, 255, 255, 0.55);
  --ctx-sep: rgba(255, 255, 255, 0.18);
  --ctx-hover: rgba(255, 255, 255, 0.10);
  --ctx-border: rgba(255, 255, 255, 0.14);
  --ctx-shadow: rgba(0, 0, 0, 0.55);
}

/* 出现动画 */
@keyframes ctx-pop {
  from {
    opacity: 0;
    transform: scale(0.94);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 标题栏 */
.ctx-menu__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 12px 6px;
  border-bottom: 1px solid var(--ctx-sep);
}

.ctx-menu__title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  opacity: 0.9;
}

.ctx-menu__hint {
  font-family: "Hack", monospace;
  font-size: 11px;
  color: var(--ctx-fg-dim);
}

/* 主体区：三区横排 */
.ctx-menu__body {
  display: flex;
  align-items: stretch;
  padding: 8px 10px;
}

.ctx-menu__group {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.ctx-menu__group-label {
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.05em;
  color: var(--ctx-fg-dim);
  margin-bottom: 5px;
  white-space: nowrap;
}

.ctx-menu__row {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

/* 竖分隔线 */
.ctx-menu__sep {
  width: 1px;
  margin: 2px 10px;
  background: var(--ctx-sep);
  flex: 0 0 auto;
}

/* 按钮 */
.ctx-menu__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  margin: 0 1px;
  border: none;
  outline: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: background 120ms ease, transform 120ms ease;
  -webkit-tap-highlight-color: transparent;
}

.ctx-menu__btn:hover {
  background: var(--ctx-hover);
  transform: scale(1.1);
}

.ctx-menu__btn:active {
  transform: scale(0.96);
}

.ctx-menu__btn img,
.ctx-menu__btn svg {
  display: block;
  pointer-events: none;
}

/* 底部提示 */
.ctx-menu__footer {
  padding: 5px 12px 6px;
  border-top: 1px solid var(--ctx-sep);
  font-size: 10px;
  color: var(--ctx-fg-dim);
  text-align: right;
}

/* 不支持 backdrop-filter 时降级：加深背景保证可读 */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .ctx-menu {
    background: rgba(var(--ctx-bg-rgb), 0.97);
  }
}

.flex {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}

.column {
  flex-direction: column;
}

/* for bottom bar to work in safari 8*/
.content--wrap {
  height: 100%!important;
}

.absolute-layer {
  position: absolute;
  top: 0; bottom: 0; left: 0; right: 0;
}

/* FIXME: Vuetify a-la-carte changes class order of switches. This hack restores normal behaviour */
.v-input--selection-controls .v-input__slot {
  margin-bottom: 0;
}
/* ============ theme / about ============ */
.about-bar .about-btn {
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.about-bar .about-credit {
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.28);
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}
html[data-theme="light"] .about-bar .about-credit,
.theme-light .about-bar .about-credit {
  background: rgba(255, 255, 255, 0.8);
  color: #333;
  text-shadow: none;
}
.about-title { font-weight: 600; }
.about-body { padding-top: 6px; }
.about-meta { opacity: 0.66; font-size: 12px; margin-top: 6px; }
.about-github-btn { text-transform: none; }

/* 浅色主题：drawer 与卡片背景更干净 */
html[data-theme="light"] .v-navigation-drawer__border,
html[data-theme="light"] .v-navigation-drawer__content {
  background-color: #f7f7f7 !important;
}

/* 主题切换按钮圆角 */
.theme-toggle .v-btn {
  border-radius: 8px;
  margin: 0 2px;
  text-transform: none;
  min-width: 52px;
}
/* ===== 线上 10/3 版优化：about 按钮胶囊化 ===== */
.about-bar .about-btn {
  border-radius: 22px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  height: 44px;
  min-height: 44px;
  padding: 0 9px !important;
  margin: 0 !important;
  justify-content: center;
  align-items: center;
  display: inline-flex !important;
  white-space: nowrap;
  flex: 0 0 auto !important;
}
.about-bar .about-credit {
  padding: 0 9px;
  border-radius: 22px;
  background: rgba(0, 0, 0, 0.28);
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}
.theme-light .about-bar .about-credit,
html[data-theme="light"] .about-bar .about-credit {
  background: rgba(255, 255, 255, 0.8);
  color: #333;
  text-shadow: none;
}
.about-bar .about-btn { border-radius: 10px; }

/* fix: 展开地图/性能设置时列表被压缩导致重叠 */
.v-navigation-drawer .v-list { flex: 0 0 auto; }
.v-navigation-drawer .v-list__group__items { position: static; flex: 0 0 auto; }
.v-navigation-drawer .v-list__group__items > div,
.v-navigation-drawer .v-list__group__items .v-list { min-width: 100%; }

/* 标题与外观主题组拉开距离（与组件内 inline 值一致） */
.v-navigation-drawer > .v-list > .v-list__tile:first-child { margin-top: 28px; }
.v-navigation-drawer .v-toolbar__content { padding-bottom: 4px; }

/* 标记大小三档按钮 */
.marker-size-toggle .v-btn {
  min-width: 40px;
  padding: 0 8px;
  text-transform: none;
}

/* ===== about-bar 三按钮均衡排布防遮挡 ===== */
.about-bar {
  display: flex !important;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 6px 8px !important;
  margin-left: 0;
  max-width: 100%;
  box-sizing: border-box;
  z-index: 1500;
  overflow: visible;
  position: relative;
  left: 0;
  bottom: 0;
}
.about-bar .v-btn { flex: 0 0 auto; }
.about-bar { flex-wrap: nowrap; }
.about-bar .about-btn:first-child { margin-left: 0 !important; }

/* ============================================================
   移动端适配（2026-10-24）
   目标设备：手机竖屏（<=640px）。桌面端样式完全不受影响。
   要点：
   1) 高度一律走 --psmc-vh（visualViewport 实测），不用 100vh，
      否则 iOS/安卓地址栏会吃掉一截，底部留白。
   2) 触屏没有 hover，所有靠 hover 才出现的元素都要常驻。
   3) 可点区域至少 44px，符合手指触控。
   4) 输入框字号 >=16px，避免 iOS 聚焦时强制缩放整页。
   ============================================================ */

/* 全局：移动端用实测视口高度铺满，消除底部空白 */
html.psmc-mobile,
html.psmc-mobile body {
  height: var(--psmc-vh, 100dvh) !important;
  min-height: var(--psmc-vh, 100dvh) !important;
  overflow: hidden !important;
  overscroll-behavior: none;
  -webkit-text-size-adjust: 100%;
}
html.psmc-mobile .application,
html.psmc-mobile .application--wrap {
  height: var(--psmc-vh, 100dvh) !important;
  min-height: var(--psmc-vh, 100dvh) !important;
  display: flex !important;
  flex-direction: column !important;
}
html.psmc-mobile .v-content {
  height: var(--psmc-vh, 100dvh) !important;
  padding: 0 !important;
  flex: 1 1 auto !important;
  display: flex !important;
  flex-direction: column !important;
}
html.psmc-mobile .v-content__wrap {
  height: 100% !important;
  flex: 1 1 auto !important;
  display: flex !important;
  flex-direction: column !important;
}
/* 内容层的绝对定位容器在移动端改为 flex 撑满，避免依赖 100vh 造成高度错配 */
html.psmc-mobile .v-content > .absolute-layer {
  position: relative !important;
  flex: 1 1 auto !important;
  min-height: 0;
}

/* 顶部工具栏：手机不吞状态栏，按钮加大到可点面积 */
html.psmc-mobile .v-toolbar.v-toolbar--floating {
  margin: 8px 8px 0;
  border-radius: 12px;
}
html.psmc-mobile .v-toolbar__content {
  padding: 0 4px;
}
html.psmc-mobile .v-toolbar .v-btn,
html.psmc-mobile .v-toolbar__side-icon {
  min-width: 44px;
  height: 44px;
}

/* 地图选择器：手机上给足宽度，避免长地图名被截断 */
html.psmc-mobile .v-toolbar__title {
  min-width: 0;
  flex: 1 1 auto;
}
html.psmc-mobile .v-toolbar__title .v-select {
  font-size: 15px;
}

/* 底部引导条（未放齐标记时占位，替代原空白） */
.psmc-mhint {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  background: var(--p-surface, #1e1e1e);
  color: var(--p-text, #fff);
  border-top: 1px solid var(--p-border, rgba(255, 255, 255, 0.12));
  font-size: 14px;
  /* 窄屏下必须允许换行，否则按钮会被挤出可视区（360px 实测会只剩文字） */
  flex-wrap: wrap;
  min-height: 44px;
  box-sizing: border-box;
}
.psmc-mhint__txt {
  flex: 1 1 120px;
  min-width: 0;
  opacity: 0.9;
}
.psmc-mhint__btn {
  flex: 0 0 auto;
  min-width: 72px;
  min-height: 40px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: #1976d2;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.psmc-mhint__btn:active { filter: brightness(1.15); }

/* 密位底栏：手机上压紧、字号放大、避开安全区 */
html.psmc-mobile .v-footer.psmc-footer {
  padding: 4px 8px calc(6px + env(safe-area-inset-bottom, 0px));
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
}
html.psmc-mobile .v-footer.psmc-footer .flex.row {
  align-items: center;
  gap: 4px;
}
html.psmc-mobile .v-footer.psmc-footer table {
  font-size: 13px;
}
html.psmc-mobile .v-footer.psmc-footer table tr:last-child td {
  font-size: 17px !important;
  font-weight: 700;
  letter-spacing: 0.5px;
  white-space: nowrap;
}
html.psmc-mobile .v-footer.psmc-footer img {
  width: 40px !important;
}

/* 抽屉：手机端加宽后仍要能整屏滚动，按钮 44px */
html.psmc-mobile .v-navigation-drawer.psmc-drawer {
  height: var(--psmc-vh, 100dvh) !important;
  max-height: var(--psmc-vh, 100dvh) !important;
}
html.psmc-mobile .v-navigation-drawer.psmc-drawer .v-btn {
  min-height: 44px;
}
html.psmc-mobile .v-navigation-drawer.psmc-drawer .v-list__tile {
  height: 48px;
}

/* 输入框 >=16px，否则 iOS 聚焦会缩放整页 */
html.psmc-mobile input,
html.psmc-mobile textarea,
html.psmc-mobile select,
html.psmc-mobile .v-text-field input {
  font-size: 16px !important;
}

/* 弹窗：手机上留出边距，内部可滚，按钮好按 */
html.psmc-mobile .v-dialog {
  margin: 8px !important;
  max-width: calc(100vw - 16px) !important;
}
html.psmc-mobile .v-dialog__content {
  padding: 0 !important;
}
html.psmc-mobile .pd-card {
  max-height: calc(var(--psmc-vh, 100dvh) - 24px);
  display: flex;
  flex-direction: column;
}
html.psmc-mobile .pd-body {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
html.psmc-mobile .pd-btn,
html.psmc-mobile .pd-mini-btn {
  min-height: 40px;
}
html.psmc-mobile .pd-row__grid--2 {
  grid-template-columns: 1fr !important;
}
html.psmc-mobile .pd-row__grid--3,
html.psmc-mobile .pd-row__grid--4 {
  grid-template-columns: 1fr 1fr !important;
}

/* 右键菜单在触屏上由长按触发，尺寸放大便于点选 */
html.psmc-mobile .ctx-menu {
  max-width: calc(100vw - 16px);
}
html.psmc-mobile .ctx-menu__btn {
  width: 52px;
  height: 52px;
}
html.psmc-mobile .ctx-menu__footer {
  display: none; /* 触屏没有右键，提示无意义 */
}

/* 右下角 FAB：抬高避开底部引导条/密位栏，并留安全区 */
html.psmc-mobile .v-btn--floating.v-btn--absolute,
html.psmc-mobile .v-dialog .v-btn--floating {
  margin-bottom: 8px;
}

/* 触屏（无 hover 能力）：把依赖 hover 才显形的元素常驻显示 */
@media (hover: none) {
  .v-btn:hover::before { opacity: 0 !important; }
  .ctx-menu__btn:hover { transform: none !important; }
  .drawer-toggle .v-btn { min-height: 40px; }
}

/* 横屏手机：底部区域压缩，把高度还给地图 */
@media (max-width: 900px) and (orientation: landscape) {
  html.psmc-mobile .v-footer.psmc-footer { padding-top: 0; padding-bottom: 2px; }
  html.psmc-mobile .v-footer.psmc-footer table tr:first-child { display: none; }
  .psmc-mhint { padding-top: 6px; padding-bottom: 6px; }
  html.psmc-mobile .v-toolbar.v-toolbar--floating { margin-top: 4px; }
}

/* 超窄屏（<=360px）：进一步压缩，保证密位能读全 */
@media (max-width: 360px) {
  html.psmc-mobile .v-footer.psmc-footer table tr:last-child td { font-size: 15px !important; }
  html.psmc-mobile .v-footer.psmc-footer img { width: 34px !important; }
  .psmc-mhint { font-size: 13px; padding-left: 10px; padding-right: 10px; }
}

</style>
