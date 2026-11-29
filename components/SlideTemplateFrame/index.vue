<template>
  <div
    :data-testid="`slide-template-${template.id}`"
    class="vz:w-full vz:h-full vz:flex vz:overflow-hidden"
    :class="template.layout === 'sidebar' ? 'vz:flex-row' : 'vz:flex-col'"
    :style="{ backgroundColor: template.canvasBg }"
  >
    <!-- Split Sidebar Layout -->
    <template v-if="template.layout === 'sidebar'">
      <aside
        class="vz:w-[25%] vz:shrink-0 vz:flex vz:flex-col vz:justify-between vz:p-5"
        :style="{ backgroundColor: template.headerBg }"
      >
        <div class="vz:flex vz:flex-col vz:gap-3">
          <div
            class="vz:h-1 vz:w-10"
            :style="{ backgroundColor: template.accentColor }"
          ></div>
          <span
            class="vz:text-[11px] vz:font-bold vz:tracking-wider vz:uppercase"
            :style="{ color: template.kickerColor }"
          >
            {{ template.kicker }}
          </span>
          <h3
            class="vz:title-03 vz:leading-snug vz:tracking-tight"
            :style="{ color: template.titleColor }"
          >
            {{ title }}
          </h3>
          <div v-if="$slots.actions" class="vz:pt-2 vz:flex vz:flex-wrap vz:gap-1">
            <slot name="actions" />
          </div>
        </div>

        <div
          v-if="slideNumber && totalSlides"
          class="vz:text-xs vz:font-medium"
          :style="{ color: template.footerColor }"
        >
          Slide {{ slideNumber }} / {{ totalSlides }}
        </div>
      </aside>

      <div class="vz:flex-1 vz:min-w-0 vz:min-h-0 vz:p-4 vz:flex vz:flex-col">
        <div
          class="vz:flex-1 vz:min-h-0 vz:w-full vz:rounded-md vz:border vz:p-3"
          :style="{ backgroundColor: template.cardBg, borderColor: template.cardBorder }"
        >
          <slot />
        </div>
      </div>
    </template>

    <!-- Banner & Editorial Top-Header Layouts -->
    <template v-else>
      <div
        v-if="template.layout === 'editorial' || template.id === 'midnight-dark'"
        class="vz:h-1.5 vz:w-full vz:shrink-0"
        :style="{ backgroundColor: template.accentColor }"
      ></div>

      <header
        class="vz:px-6 vz:py-3 vz:shrink-0 vz:flex vz:items-center vz:justify-between vz:gap-4"
        :class="
          template.layout === 'editorial'
            ? 'vz:border-b'
            : ''
        "
        :style="{
          backgroundColor: template.headerBg,
          borderColor: template.layout === 'editorial' ? template.cardBorder : 'transparent',
        }"
      >
        <div
          class="vz:flex vz:flex-col vz:min-w-0"
          :class="template.titleAlign === 'center' && !$slots.actions ? 'vz:w-full vz:items-center' : 'vz:items-start'"
        >
          <span
            v-if="template.id !== 'executive-slate'"
            class="vz:text-[10px] vz:font-bold vz:tracking-wider vz:uppercase"
            :style="{ color: template.kickerColor }"
          >
            {{ template.kicker }}
          </span>
          <div
            class="vz:title-03 vz:tracking-tight vz:truncate"
            :style="{ color: template.titleColor }"
          >
            {{ title }}
          </div>
        </div>

        <div v-if="$slots.actions" class="vz:flex vz:flex-wrap vz:items-center vz:gap-1 vz:pr-10">
          <slot name="actions" />
        </div>
      </header>

      <div
        v-if="template.id === 'executive-slate'"
        class="vz:h-1 vz:w-full vz:shrink-0"
        :style="{ backgroundColor: template.accentColor }"
      ></div>

      <div class="vz:flex-1 vz:min-h-0 vz:w-full vz:p-4 vz:flex vz:flex-col">
        <div
          class="vz:flex-1 vz:min-h-0 vz:w-full vz:rounded-md vz:p-2"
          :class="template.id === 'executive-slate' ? '' : 'vz:border vz:shadow-xs'"
          :style="{
            backgroundColor: template.cardBg,
            borderColor: template.id === 'executive-slate' ? 'transparent' : template.cardBorder,
          }"
        >
          <slot />
        </div>
      </div>

      <footer
        v-if="showFooter && slideNumber && totalSlides"
        class="vz:px-6 vz:pb-2 vz:pt-0.5 vz:shrink-0 vz:text-xs vz:font-medium"
        :class="template.titleAlign === 'left' ? 'vz:text-left' : 'vz:text-right'"
        :style="{ color: template.footerColor }"
      >
        Slide {{ slideNumber }} of {{ totalSlides }} • DataDeck
      </footer>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getSlideTemplate, type SlideTemplateId } from '~/utils/slideTemplates'

const props = withDefaults(
  defineProps<{
    templateId?: SlideTemplateId
    title: string
    slideNumber?: number
    totalSlides?: number
    showFooter?: boolean
  }>(),
  {
    showFooter: false,
  }
)

const template = computed(() => getSlideTemplate(props.templateId))
</script>
