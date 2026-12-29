<script setup>
import { computed, ref } from 'vue'
import componentsData from './data/components-view.json'
import tokenData from './data/tokens.json'
const nav = [
  {id:'components',label:'组件中心',icon:'▦'},
  {id:'guidelines',label:'设计规范',icon:'◇'},
  {id:'cases',label:'模块案例',icon:'▤'},
  {id:'tokens',label:'Token 变量',icon:'◉'},
  {id:'icons',label:'图标资源',icon:'✳'}
]
const active = ref('components')
const search = ref('')
const selectedName = ref('Button')
const showWorkbench = ref(false)
const showAdmin = ref(false)
const tab = ref('overview')
const activeCategory = ref('全部')
const current = computed(()=>componentsData.components.find(c=>c.name===selectedName.value)||componentsData.components[0])
const categories = computed(()=>['全部',...new Set(componentsData.components.map(c=>c.module))])
const filtered = computed(()=>componentsData.components.filter(c=>(activeCategory.value==='全部'||c.module===activeCategory.value)&&(`${c.name} ${c.label} ${c.module}`).toLowerCase().includes(search.value.toLowerCase())))
const pageTitle = computed(()=>nav.find(n=>n.id===active.value)?.label||'管理中心')
const figmaBase = `https://www.figma.com/design/${componentsData.fileKey}/`
function figmaUrl(nodeId){return nodeId?`${figmaBase}?node-id=${encodeURIComponent(nodeId.replace(':','-'))}`:figmaBase}
function codeFor(c){return `import { ${c.name} } from '@dcar/ui'\nimport '@dcar/ui/style.css'\n\n// ${c.label}\n// 根据组件规范配置 Props 与交互\n<${c.name} />`}
function copy(text){navigator.clipboard?.writeText(text)}
function openWorkbench(){showWorkbench.value=true}
function selectComponent(name){selectedName.value=name;tab.value='overview'}
const tokenGroups = computed(()=>[...new Set(tokenData.map(t=>t.name.split('/')[0]))])
const tokenGroup = ref('全部')
const visibleTokens = computed(()=>tokenData.filter(t=>tokenGroup.value==='全部'||t.name.startsWith(tokenGroup.value+'/')))
</script>

<template>
<div class="shell">
  <aside class="sidebar">
    <div class="brand"><div class="brand-mark">Lx</div><div><b>Lx-UI</b><small>DESIGN SYSTEM</small></div></div>
    <div class="side-label">WORKSPACE</div>
    <nav><button v-for="n in nav" :key="n.id" :class="{active:active===n.id}" @click="active=n.id"><span class="nav-ico">{{n.icon}}</span>{{n.label}}</button></nav>
    <div class="side-bottom">
      <div class="version"><i></i><div><b>组件库 V{{componentsData.version}}</b><small>Private workspace</small></div></div>
      <button class="admin-btn" @click="showAdmin=!showAdmin">⚙　管理中心 <span>↗</span></button>
    </div>
  </aside>
  <main class="main">
    <header class="topbar"><div class="crumb">Lx-UI <span>/</span> {{pageTitle}}</div><div class="top-right"><label class="search"><span>⌕</span><input v-model="search" placeholder="搜索组件、规范、案例…"></label><span class="avatar">LX</span></div></header>
    <div v-if="active==='components'" class="content">
      <div class="heading"><div><div class="eyebrow">COMPONENT LIBRARY</div><h1>组件中心</h1><p>基于真实 Lx-UI V1.0.31 组件目录，查看组件变体、Figma 映射和 Vue 包接入方式。</p></div><button class="primary" @click="openWorkbench">打开完整交互工作台 ↗</button></div>
      <div class="metrics"><div><small>组件目录</small><b>{{componentsData.components.length}}</b><em>来自 catalog.json</em></div><div><small>Token 变量</small><b>{{tokenData.length}}</b><em>来自 tokens.json</em></div><div><small>Figma 文件</small><b>已映射</b><em>{{componentsData.fileKey}}</em></div><div><small>Vue 包</small><b>V{{componentsData.version}}</b><em>@dcar/ui</em></div></div>
      <div class="component-layout">
        <aside class="catalog panel">
          <div class="catalog-head"><b>组件目录</b><span>{{filtered.length}} / {{componentsData.components.length}}</span></div>
          <div class="category-scroll"><button v-for="c in categories" :key="c" :class="{selected:activeCategory===c}" @click="activeCategory=c">{{c}}</button></div>
          <div class="component-scroll">
            <button v-for="c in filtered" :key="c.name" :class="{chosen:selectedName===c.name}" @click="selectComponent(c.name)">
              <span>{{c.label}}</span><small>{{c.name}}</small>
            </button>
          </div>
        </aside>
        <section class="detail">
          <div class="panel preview">
            <div class="panel-head"><div><h2>{{current.label}} <small>{{current.name}}</small></h2><p>组件预览由 V1.0.31 完整交互工作台提供；此处展示已导入的真实目录和变体元数据。</p></div><span class="status">真实目录</span></div>
            <div class="preview-stage">
              <div class="preview-placeholder"><div class="preview-symbol">◈</div><b>{{current.label}}</b><span>{{current.variantCount}} 个 Figma 变体记录</span><button @click="openWorkbench">在交互工作台中预览 ↗</button></div>
            </div>
            <div class="preview-foot"><span>完整工作台已随平台包内置，可独立打开。</span><a href="/workbench.html" target="_blank" rel="noreferrer">打开工作台</a></div>
          </div>
          <div class="panel detail-panel">
            <div class="tabs"><button :class="{on:tab==='overview'}" @click="tab='overview'">组件规范</button><button :class="{on:tab==='variants'}" @click="tab='variants'">Figma 变体</button><button :class="{on:tab==='code'}" @click="tab='code'">Vue Code</button><button :class="{on:tab==='mapping'}" @click="tab='mapping'">映射信息</button></div>
            <div v-if="tab==='overview'" class="detail-body">
              <div class="info-block"><label>组件名称</label><b>{{current.label}} / {{current.name}}</b></div>
              <div class="info-block"><label>组件分类</label><b>{{current.module}}</b></div>
              <div class="info-block wide"><label>Figma Properties 对应关系</label><div class="chips"><span v-for="(v,k) in current.properties" :key="k">{{k}} <i>→</i> {{typeof v==='string'?v:JSON.stringify(v)}}</span><em v-if="!Object.keys(current.properties||{}).length">该组件无声明属性映射</em></div></div>
              <div class="info-block wide"><label>变体覆盖</label><b>{{current.variantCount}} 个变体</b><p>具体状态与属性值见「Figma 变体」标签。无变体记录不代表组件不可用。</p></div>
            </div>
            <div v-else-if="tab==='variants'" class="detail-body">
              <div class="info-block wide"><label>Figma 变体（{{current.variantCount}}）</label><div v-if="current.variants.length" class="variant-list"><div v-for="v in current.variants" :key="v.nodeId" class="variant-row"><div><b>{{v.nodeId}}</b><small>{{JSON.stringify(v.props||{})}}</small></div><a :href="figmaUrl(v.nodeId)" target="_blank" rel="noreferrer">打开 Figma ↗</a></div></div><p v-else>当前目录没有独立变体记录。</p></div>
            </div>
            <div v-else-if="tab==='code'" class="detail-body code-body">
              <div class="code-note">以下为基于真实 npm 包导出的调用入口示例，不是单独的 Vue SFC 源文件。当前上传包提供的是构建后的 ESM 组件包。</div>
              <pre>{{codeFor(current)}}</pre><button class="copy" @click="copy(codeFor(current))">复制代码</button>
              <div class="package-links"><a href="/assets/dcar-ui/dcar-ui-1.0.31.tgz" download>下载 @dcar/ui 1.0.31 安装包</a><a href="/assets/dcar-ui/index.mjs" target="_blank">查看构建入口文件</a><a href="/assets/dcar-ui/style.css" target="_blank">查看组件样式</a></div>
            </div>
            <div v-else class="detail-body">
              <div class="info-block"><label>Figma 文件 Key</label><b>{{componentsData.fileKey}}</b></div>
              <div class="info-block"><label>组件映射标识</label><b>{{current.mappingKey}}</b></div>
              <div class="info-block wide"><label>Figma 源文件</label><a :href="figmaBase" target="_blank" rel="noreferrer">打开 Lx-UI Figma 组件库 ↗</a></div>
              <div class="info-block wide"><label>映射说明</label><p>映射清单来自组件包 figma-component-mapping.json。映射状态为 local manifest；当前包未声明已发布原生 Code Connect。</p></div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <div v-else-if="active==='guidelines'" class="content">
      <div class="heading"><div><div class="eyebrow">DESIGN PRINCIPLES</div><h1>设计规范</h1><p>设计原则与项目约束以当前 Skill、MCP guidelines 和正式案例为准。</p></div></div>
      <div class="guide-grid">
        <article class="panel guide"><i>◉</i><h3>品牌与色彩</h3><p>语义色、色阶、使用场景与对比度要求。</p></article>
        <article class="panel guide"><i>Aa</i><h3>字体与排版</h3><p>DIN Alternate 数字字体、字体家族、字号、字重与行高。</p></article>
        <article class="panel guide"><i>▤</i><h3>栅格与布局</h3><p>页面留白、栅格、自适应重排和平台断点。</p></article>
        <article class="panel guide"><i>↔</i><h3>间距与边界</h3><p>间距体系、圆角、卡片边界与固定 1px 分割线。</p></article>
        <article class="panel guide"><i>⌁</i><h3>交互与动效</h3><p>状态反馈、过渡、动效节奏与可访问性。</p></article>
        <article class="panel guide"><i>▣</i><h3>平台适配</h3><p>Web、iOS、Android 必要差异与统一品牌原则。</p></article>
      </div>
      <div class="panel note"><b>已确认的项目约束</b><p>数字使用 DIN Alternate；横竖分割线固定 1px；常规卡片无阴影，白色卡片无外描边。完整规则继续从 Skill 2.1.0 与 MCP guidelines 维护，不在此页复制成第二事实源。</p><a href="/source/Lx-UI-Skill-2.1.0.zip" download>下载当前 Skill 源包</a></div>
    </div>

    <div v-else-if="active==='cases'" class="content">
      <div class="heading"><div><div class="eyebrow">MODULE & PAGE PATTERNS</div><h1>模块案例</h1><p>沉淀真实业务页面与可复用模块。原始 HTML 案例已随平台包迁入。</p></div><a class="primary link-primary" href="/cases/index.html" target="_blank">打开案例索引 ↗</a></div>
      <div class="case-grid">
        <article class="panel case-card"><div class="case-cover green"><span>01</span><b>李校来啦 · 陪练端</b></div><div class="case-info"><h3>陪练端 V3 招募与业务案例</h3><p>来自组件 Skill 内的原始 HTML 与素材，可作为真实页面案例查看。</p><a href="/cases/lx-coaching/李校来啦-陪练端 V3 招募海报.html" target="_blank">打开原始 HTML 案例 ↗</a></div></article>
        <article class="panel case-card"><div class="case-cover pale"><span>02</span><b>组件组合示例</b></div><div class="case-info"><h3>Vue 组件工作台</h3><p>组件预览、交互与组合展示。</p><a href="/workbench.html" target="_blank">打开完整工作台 ↗</a></div></article>
        <article class="panel case-card"><div class="case-cover sand"><span>03</span><b>AI 页面工作流</b></div><div class="case-info"><h3>页面构建规范</h3><p>由 MCP 与 Skill 提供页面设计、匹配和验收流程。</p><a href="/source/Lx-UI-MCP-Server-2.1.0-rc1.zip" download>下载 MCP 源包</a></div></article>
      </div>
    </div>

    <div v-else-if="active==='tokens'" class="content">
      <div class="heading"><div><div class="eyebrow">DESIGN TOKENS</div><h1>Token 变量</h1><p>直接读取组件包中的真实 58 个 Figma 颜色变量。</p></div><span class="status">58 tokens</span></div>
      <div class="token-toolbar"><button v-for="g in ['全部',...tokenGroups]" :key="g" :class="{selected:tokenGroup===g}" @click="tokenGroup=g">{{g}}</button></div>
      <div class="token-grid"><article v-for="t in visibleTokens" :key="t.name" class="panel token-card"><div class="swatch" :style="{background:t.hex}"></div><div class="token-text"><small>{{t.name}}</small><b>{{t.hex}}</b><p>{{t.description}}</p><button @click="copy(t.web)">复制 CSS 变量</button></div></article></div>
    </div>

    <div v-else class="content">
      <div class="heading"><div><div class="eyebrow">ICON ASSETS</div><h1>图标资源</h1><p>组件包已提供 Icon 组件及图标映射；完整图标预览可在工作台查看。</p></div><button class="primary" @click="openWorkbench">打开图标工作台 ↗</button></div>
      <div class="panel icon-panel"><div class="icon-symbol">✳</div><h3>Icon 组件</h3><p>通过受控语义名称调用图标，避免页面重复内嵌 SVG。</p><div class="meta-row"><span>Figma Icon 映射</span><b>已包含在映射清单</b></div><div class="meta-row"><span>组件包</span><b>@dcar/ui V1.0.31</b></div><a href="/assets/dcar-ui/dcar-ui-1.0.31.tgz" download>下载图标所在组件包</a></div>
    </div>

    <div v-if="showWorkbench" class="workbench-modal">
      <div class="workbench-top"><div><b>Lx-UI · Vue 组件交互工作台</b><small>原始 V1.0.31 工作台 · 独立运行</small></div><button @click="showWorkbench=false">关闭 ×</button></div>
      <iframe src="/workbench.html" title="Lx-UI Vue Component Workbench"></iframe>
    </div>
    <div v-if="showAdmin" class="drawer"><div class="drawer-head"><b>管理中心</b><button @click="showAdmin=false">×</button></div><a href="/source/Lx-Ui-Components-v1.0.31.zip" download>Components V1.0.31 源资产包</a><a href="/source/Lx-UI-MCP-Server-2.1.0-rc1.zip" download>MCP Server 2.1.0 RC1 源包</a><a href="/source/Lx-UI-Skill-2.1.0.zip" download>Skill 2.1.0 源包</a><p>管理 API、账号认证、数据库和正式发布流水线尚未接入；此入口当前仅用于查看迁移资产。</p></div>
  </main>
</div>
</template>