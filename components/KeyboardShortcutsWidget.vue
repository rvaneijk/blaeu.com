<!--
 * @author Blaeu Privacy Response Team
 * @copyright Copyright © 2019 - 2026 Team Blaeu. Content is licensed under CC BY 4.0 unless otherwise noted. All Rights Reserved.
 * @license CC BY 4.0
-->
<template>
  <div ref="widgetRef" class="keyboard-shortcuts-widget">
    <div
      id="keyboard-shortcuts-controls"
      class="keyboard-shortcuts-widget-panel"
      :class="{ open: isOpen }"
      role="dialog"
      aria-labelledby="keyboard-shortcuts-widget-title"
    >
      <div class="keyboard-shortcuts-widget-header">
        <h2 id="keyboard-shortcuts-widget-title" class="keyboard-shortcuts-widget-title">
          Keyboard shortcuts
        </h2>
        <button
          class="keyboard-shortcuts-widget-close"
          aria-label="Close keyboard shortcuts menu"
          @click="closeWidget"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="keyboard-shortcuts-widget-content">
        <p class="shortcuts-intro">Hold Alt and press the key.</p>

        <section v-for="group in shortcutGroups" :key="group.title" class="shortcut-group">
          <h3 class="shortcut-group-title">{{ group.title }}</h3>
          <ul class="shortcut-list">
            <li v-for="shortcut in group.items" :key="shortcut.keys" class="shortcut-row">
              <span class="shortcut-keys">
                <template v-for="(key, keyIndex) in shortcut.keys.split('+')" :key="keyIndex">
                  <span v-if="keyIndex > 0" aria-hidden="true">+</span>
                  <kbd>{{ key }}</kbd>
                </template>
              </span>
              <span>{{ shortcut.description }}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import { useNuxtApp } from '#app'
  import { globalState } from '~/composables/globalState'
  import type { KeyboardEventHandler, MouseEventHandler } from '~/types/events'
  import { isHTMLElement } from '~/types/events'

  const isOpen = ref(false)
  let keyboardHandler: KeyboardEventHandler | null = null
  let documentClickHandler: MouseEventHandler | null = null
  let toggleHandler: (() => void) | null = null

  const closeAllWidgetsHandler = (event: CustomEvent): void => {
    if (event.detail && event.detail.except !== 'keyboard-shortcuts') {
      closeWidget()
    }
  }

  const openKeyboardShortcutsHandler = (): void => {
    const closeEvent = new CustomEvent('close-all-widgets', {
      detail: { except: 'keyboard-shortcuts' },
    })
    document.dispatchEvent(closeEvent)

    globalState.activeWidget = 'keyboard-shortcuts'

    isOpen.value = true

    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce('Keyboard shortcuts widget opened', 'assertive')
    }
  }
  const widgetRef = ref<HTMLElement | null>(null)

  const shortcutGroups = [
    {
      title: 'Navigation',
      items: [
        { keys: 'Alt+0', description: 'Back to top' },
        { keys: 'Alt+1', description: 'Skip to main content' },
        { keys: 'Alt+2', description: 'Jump to navigation menu' },
        { keys: 'Alt+9', description: 'Jump to last section' },
        { keys: 'Alt+O', description: 'Page outline' },
      ],
    },
    {
      title: 'Text',
      items: [
        { keys: 'Alt+D', description: 'Dyslexia-friendly font on or off' },
        { keys: 'Alt+L', description: 'Step through line spacing' },
        { keys: 'Alt+R', description: 'Right-aligned text on or off' },
      ],
    },
    {
      title: 'Colour and images',
      items: [
        { keys: 'Alt+X', description: 'Step through contrast levels' },
        { keys: 'Alt+M', description: 'Dark mode on or off' },
        { keys: 'Alt+G', description: 'Black and white on or off' },
        { keys: 'Alt+I', description: 'Hide or show images' },
      ],
    },
    {
      title: 'Focus and motion',
      items: [
        { keys: 'Alt+F', description: 'Focus mode on or off' },
        { keys: 'Alt+Z', description: 'Reduce motion on or off' },
      ],
    },
    {
      title: 'Pages and panels',
      items: [
        { keys: 'Alt+/', description: 'Open this list' },
        { keys: 'Alt+K', description: 'Open or close this list' },
        { keys: 'Alt+C', description: 'Cookie policy' },
        { keys: 'Alt+P', description: 'Privacy statement' },
        { keys: 'Alt+T', description: 'Terms of use' },
      ],
    },
    {
      title: 'Browser',
      items: [
        { keys: 'Tab', description: 'Next link or control' },
        { keys: 'Shift+Tab', description: 'Previous link or control' },
        { keys: 'Enter', description: 'Follow a link or press a button' },
        { keys: 'Space', description: 'Press a button or tick a box' },
        { keys: 'Esc', description: 'Close this panel' },
      ],
    },
  ]

  // Export methods for external use
  defineExpose({
    openWidget: () => {
      // Toggle widget state
      isOpen.value = !isOpen.value

      // Announce to screen readers
      const { $announce } = useNuxtApp()
      if ($announce) {
        $announce(
          isOpen.value ? 'Keyboard shortcuts widget opened' : 'Keyboard shortcuts widget closed',
          'assertive'
        )
      }
    },
  })

  const closeWidget = (): void => {
    isOpen.value = false

    // Clear active widget in global state if this was the active one
    if (globalState.activeWidget === 'keyboard-shortcuts') {
      globalState.activeWidget = null
    }
  }

  const setupKeyboardHandler = (): void => {
    keyboardHandler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && isOpen.value) {
        closeWidget()
      }
    }
    if (keyboardHandler) {
      document.addEventListener('keydown', keyboardHandler)
    }
  }

  const setupToggleWidget = (): (() => void) => {
    return (): void => {
      isOpen.value = !isOpen.value

      if (isOpen.value) {
        const closeEvent = new CustomEvent('close-all-widgets', {
          detail: { except: 'keyboard-shortcuts' },
        })
        document.dispatchEvent(closeEvent)
        globalState.activeWidget = 'keyboard-shortcuts'
      } else if (globalState.activeWidget === 'keyboard-shortcuts') {
        globalState.activeWidget = null
      }

      const { $announce } = useNuxtApp()
      if ($announce) {
        $announce(
          isOpen.value ? 'Keyboard shortcuts opened' : 'Keyboard shortcuts closed',
          'assertive'
        )
      }
    }
  }

  const setupClickOutsideHandler = (): void => {
    documentClickHandler = (e: MouseEvent): void => {
      const target = e.target
      if (
        isOpen.value &&
        widgetRef.value &&
        target instanceof Element &&
        isHTMLElement(widgetRef.value) &&
        !widgetRef.value.contains(target)
      ) {
        closeWidget()
      }
    }
    if (documentClickHandler) {
      document.addEventListener('mousedown', documentClickHandler)
    }
  }

  const setupEventListeners = (toggleWidget: () => void): void => {
    toggleHandler = toggleWidget
    document.addEventListener('close-all-widgets', closeAllWidgetsHandler)
    document.addEventListener('open-keyboard-shortcuts', openKeyboardShortcutsHandler)
    document.addEventListener('toggle-keyboard-shortcuts', toggleHandler)
  }

  onMounted(() => {
    setupKeyboardHandler()
    const toggleWidget = setupToggleWidget()
    setupClickOutsideHandler()
    setupEventListeners(toggleWidget)
  })

  onBeforeUnmount(() => {
    if (keyboardHandler) {
      document.removeEventListener('keydown', keyboardHandler)
    }
    if (documentClickHandler) {
      document.removeEventListener('mousedown', documentClickHandler)
    }
    document.removeEventListener('close-all-widgets', closeAllWidgetsHandler)
    document.removeEventListener('open-keyboard-shortcuts', openKeyboardShortcutsHandler)
    if (toggleHandler) {
      document.removeEventListener('toggle-keyboard-shortcuts', toggleHandler)
    }
  })
</script>

<style scoped>
  .keyboard-shortcuts-widget {
    font-family:
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      'Segoe UI',
      Roboto,
      Oxygen,
      Ubuntu,
      Cantarell,
      'Open Sans',
      'Helvetica Neue',
      sans-serif;
  }

  /* Same place and frame as the accessibility panel */
  .keyboard-shortcuts-widget-panel {
    position: fixed;
    top: 68px;
    right: 16px;
    width: 320px;
    background-color: white;
    border-radius: 12px;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
    padding: 16px;
    display: none;
    flex-direction: column;
    gap: 16px;
    max-height: calc(100vh - 100px);
    overflow-y: auto;
    z-index: 5300;
  }

  .keyboard-shortcuts-widget-panel.open {
    display: flex;
  }

  @media (max-width: 640px) {
    .keyboard-shortcuts-widget-panel.open {
      width: 100vw;
      max-height: 100vh;
      inset: 0;
      border-radius: 0;
      z-index: 9999;
    }
  }

  .keyboard-shortcuts-widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eaeaea;
    padding-bottom: 12px;
    margin-bottom: 4px;
  }

  .keyboard-shortcuts-widget-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  .keyboard-shortcuts-widget-close {
    background: transparent;
    border: none;
    color: #777;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
  }

  .keyboard-shortcuts-widget-close:hover {
    color: #333;
    background-color: #f5f5f5;
  }

  .keyboard-shortcuts-widget-close:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  .keyboard-shortcuts-widget-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .shortcuts-intro {
    font-size: 14px;
    color: #555;
    margin: 0;
  }

  .shortcut-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .shortcut-group-title {
    font-size: 14px;
    font-weight: 500;
    color: #444;
    margin: 0;
  }

  .shortcut-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .shortcut-row {
    display: grid;
    grid-template-columns: 96px 1fr;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #333;
  }

  .shortcut-keys {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #777;
  }

  kbd {
    background-color: #f5f5f5;
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 1px 6px;
    font-family:
      ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
      monospace;
    font-size: 12px;
    color: #333;
    min-width: 22px;
    text-align: center;
  }
</style>
