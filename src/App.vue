<script setup>
import { ref } from "vue";
const active = ref("组件预览");
const tabs = ["组件预览", "设计规范", "Token 变量", "模块案例", "图标资源", "MCP 映射", "版本管理"];
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="/">Lx-UI <span>DESIGN SYSTEM</span></a>
      <nav aria-label="主导航">
        <button v-for="tab in tabs" :key="tab" :class="{ active: active === tab }" @click="active = tab">{{ tab }}</button>
      </nav>
      <span class="version">V1.0</span>
    </header>
    <main>
      <section class="intro"><p class="eyebrow">LX-UI COMPONENT PLATFORM</p><h1>{{ active }}</h1><p>统一的组件、设计规范与开发资源平台。</p></section>
      <section class="content-card"><h2>{{ active }}</h2><p>平台基础工程已建立。接下来将迁入现有组件文档、真实 Vue 组件、Token、Figma 映射和 SVG 图标资产。</p></section>
    </main>
  </div>
</template>
