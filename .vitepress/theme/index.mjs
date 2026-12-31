import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import './custom.css'
import Contents from './Contents.vue'
import Dictionary from './Dictionary.vue'
import ConceptGraph from './ConceptGraph.vue'
import Related from './Related.vue'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-after': () => h(Related) }),
  enhanceApp({ app }) {
    app.component('Contents', Contents)
    app.component('Dictionary', Dictionary)
    app.component('ConceptGraph', ConceptGraph)
  },
}
