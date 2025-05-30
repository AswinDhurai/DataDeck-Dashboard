<template>
  <NuxtPage />
</template>

<!-- <template>
  <div id="app">

      <div class="reveal">
      <div class="slides">
        <section data-background-color="red">Single Horizontal Slide</section>

        <section>
 
          <section data-background-color="green">Vertical Slide 1</section> 
          <section data-background-color="blue">Vertical Slide 2</section>
        </section>


        <section> <Clock/> </section> 

        <section data-markdown>
          <textarea data-template>
            ## Slide 1
            A paragraph with some text and a [link](https://hakim.se).
            ---
            ## Slide 2
            ---
            ## Slide 3
          </textarea>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
import Reveal from 'reveal.js/dist/reveal.js';
import Markdown from 'reveal.js/plugin/markdown/markdown.js';
import 'reveal.js/dist/reveal.css'
import 'reveal.js/dist/theme/blood.css'
export default {
  name: 'app',
  components: {
    Path: "./components/Clock.vue"
  },
  mounted() {
    Reveal.initialize({
      plugins: [Markdown],
      controlsLayout: 'edges',
      keyboard: true,
    }
    );
  },
}
</script>

<style>
/* @import url('./node_modules/reveal.js/dist/reveal.css');
@import url('./node_modules/reveal.js/dist/theme/blood.css'); */
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  height: 100%;
  width: 100%;
}

#__nuxt {
  height: 100%;
  width: 100%;
}
.reveal section {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style> -->