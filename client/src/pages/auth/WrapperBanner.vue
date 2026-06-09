<template>
  <div
    :style="`height: 100vh; display: grid; gap: 16px; grid-template-rows: 100%; ${
      !$q.screen.lt.sm ? 'grid-template-columns: 450px 1fr ' : ''
    }`"
  >
    <slot></slot>
    <div class="background" v-if="!$q.screen.lt.sm">
      <div class="title">
        Brindamos servicios de calidad para genera valor económico, social y
        ambiental
      </div>
    </div>
  </div>
</template>

<style scoped>
.background {
  background: url("../../assets/loginimg.jpg");
  background-size: cover;
  box-shadow: -10px 0px 8px -1px #0000003b;
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
}
.title {
  width: 70%;
  text-align: right;
  font-size: 2rem;
  font-weight: bold;
  color: white;
  line-height: 1.2;
  margin-right: 1rem;
  margin-bottom: 1rem;
}
</style>
