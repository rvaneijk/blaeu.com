<!--
 * @author Blaeu Privacy Response Team
 * @copyright Copyright © 2019 - 2026 Team Blaeu. Content is licensed under CC BY 4.0 unless otherwise noted. All Rights Reserved.
 * @license CC BY 4.0
-->
<!-- 
  @component AccessibilityWidget
  @description Floating widget that provides accessibility controls for the site
  Controls include reduced motion, high contrast, focus mode, font size,
  font family options, and widget positioning. Settings are persisted
  to localStorage via the globalState composable.
-->
<template>
  <div ref="widgetRef" class="accessibility-widget">
    <!-- Widget panel with controls (triggered from navbar icon) -->
    <div
      id="accessibility-controls"
      class="accessibility-widget-panel"
      :class="{ open: isOpen }"
      role="dialog"
      aria-labelledby="accessibility-widget-title"
    >
      <div class="accessibility-widget-header">
        <h2 id="accessibility-widget-title" class="accessibility-widget-title">
          Accessibility settings
        </h2>
        <button
          class="accessibility-widget-close"
          aria-label="Close accessibility menu"
          @click="toggleWidget"
        >
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div class="accessibility-widget-content">
        <div class="accessibility-control">
          <button
            class="reset-button"
            :aria-expanded="outlineOpen"
            aria-controls="page-outline"
            @click="toggleOutline"
          >
            Page outline
          </button>
          <ul v-if="outlineOpen" id="page-outline" class="page-outline">
            <li v-if="outline.length === 0" class="page-outline-empty">No headings on this page</li>
            <li v-for="item in outline" :key="item.index">
              <button
                class="page-outline-item"
                :class="`level-${item.level}`"
                @click="goToHeading(item.index)"
              >
                <span class="page-outline-tag">H{{ item.level }}</span>
                {{ item.text }}
              </button>
            </li>
          </ul>
        </div>

        <!-- Font family control (moved to top) -->
        <div class="accessibility-control">
          <label id="font-family-control-label">Font Family</label>
          <div class="button-group" role="radiogroup" aria-labelledby="font-family-control-label">
            <button
              class="control-button"
              :class="{ active: currentFontFamily === 'default' }"
              role="radio"
              :aria-checked="currentFontFamily === 'default'"
              aria-label="Default font"
              @click="setFontFamily('default')"
            >
              Default
            </button>
            <button
              class="control-button"
              :class="{ active: currentFontFamily === 'dyslexic' }"
              role="radio"
              :aria-checked="currentFontFamily === 'dyslexic'"
              aria-label="Dyslexic friendly font"
              @click="setFontFamily('dyslexic')"
            >
              Dyslexia-friendly
            </button>
          </div>
        </div>

        <!-- Font size controls -->
        <div class="accessibility-control">
          <label for="font-size-control">Text size</label>
          <div class="button-group">
            <button
              class="control-button"
              aria-label="Decrease text size"
              @click="changeFontSize('decrease')"
            >
              <span class="font-size-label-sm">A−</span>
              <span class="sr-only">Smaller</span>
            </button>
            <button class="control-button" aria-label="Reset text size" @click="resetFontSize()">
              <span class="font-size-label-md">A</span>
              <span class="sr-only">Default</span>
            </button>
            <button
              class="control-button"
              aria-label="Increase text size"
              @click="changeFontSize('increase')"
            >
              <span class="font-size-label-lg">A+</span>
              <span class="sr-only">Larger</span>
            </button>
          </div>
        </div>

        <div class="accessibility-control">
          <label id="lineHeightLevel-control-label">Line spacing</label>
          <div class="button-group" role="group" aria-labelledby="lineHeightLevel-control-label">
            <button
              class="control-button"
              aria-label="Decrease line spacing"
              @click="stepDisplay('lineHeightLevel', -1, 'Line spacing')"
            >
              <span class="font-size-label-sm">
                <i class="fa-solid fa-bars" aria-hidden="true"></i>
                −
              </span>
            </button>
            <button
              class="control-button"
              aria-label="Reset line spacing"
              @click="stepDisplay('lineHeightLevel', 0, 'Line spacing')"
            >
              <span class="font-size-label-md">
                <i class="fa-solid fa-bars" aria-hidden="true"></i>
              </span>
            </button>
            <button
              class="control-button"
              aria-label="Increase line spacing"
              @click="stepDisplay('lineHeightLevel', 1, 'Line spacing')"
            >
              <span class="font-size-label-lg">
                <i class="fa-solid fa-bars" aria-hidden="true"></i>
                +
              </span>
            </button>
          </div>
        </div>

        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="text-align-right"
              :checked="globalState.textAlign === 'right'"
              type="checkbox"
              @change="
                setDisplay(
                  'textAlign',
                  globalState.textAlign === 'right' ? 'default' : 'right',
                  globalState.textAlign === 'right'
                    ? 'Right-aligned text off'
                    : 'Right-aligned text on'
                )
              "
            />
            <label for="text-align-right">Right-aligned text</label>
          </div>
        </div>

        <div class="accessibility-control">
          <label id="contrastLevel-control-label">Contrast</label>
          <div class="button-group" role="group" aria-labelledby="contrastLevel-control-label">
            <button
              class="control-button"
              aria-label="Decrease contrast"
              @click="stepDisplay('contrastLevel', -1, 'Contrast')"
            >
              <span class="font-size-label-sm">
                <i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i>
                −
              </span>
            </button>
            <button
              class="control-button"
              aria-label="Reset contrast"
              @click="stepDisplay('contrastLevel', 0, 'Contrast')"
            >
              <span class="font-size-label-md">
                <i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i>
              </span>
            </button>
            <button
              class="control-button"
              aria-label="Increase contrast"
              @click="stepDisplay('contrastLevel', 1, 'Contrast')"
            >
              <span class="font-size-label-lg">
                <i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i>
                +
              </span>
            </button>
          </div>
        </div>

        <!-- Dark mode control -->
        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="dark-mode"
              v-model="darkModeEnabled"
              type="checkbox"
              @change="handleDarkModeToggle"
            />
            <label for="dark-mode">Dark mode</label>
          </div>
        </div>

        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="grayscale"
              :checked="globalState.grayscale"
              type="checkbox"
              @change="setDisplay('grayscale', !globalState.grayscale, 'Black and white')"
            />
            <label for="grayscale">Black and white</label>
          </div>
        </div>

        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="hide-images"
              :checked="globalState.hideImages"
              type="checkbox"
              @change="setDisplay('hideImages', !globalState.hideImages, 'Hide images')"
            />
            <label for="hide-images">Hide images</label>
          </div>
        </div>

        <!-- Focus mode control (separated from enhanced focus) -->
        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="focus-mode"
              v-model="focusModeEnabled"
              type="checkbox"
              @change="toggleFocusMode"
            />
            <label for="focus-mode">Focus mode</label>
          </div>
        </div>

        <!-- Motion reduction control -->
        <div class="accessibility-control">
          <div class="control-switch">
            <input
              id="reduce-motion"
              v-model="reduceMotion"
              type="checkbox"
              @change="toggleReduceMotion"
            />
            <label for="reduce-motion">Reduce motion</label>
            <span id="reduce-motion-desc" class="sr-only">
              Enable to pause videos and reduce animations.
            </span>
          </div>
        </div>

        <!-- Reset all settings -->
        <div class="accessibility-control">
          <button
            class="reset-button"
            aria-label="Reset all accessibility settings"
            @click="resetAll"
          >
            Reset all settings
          </button>
        </div>

        <!-- Keyboard shortcuts hint -->
        <div class="accessibility-control keyboard-shortcuts-hint" @click="showKeyboardShortcuts">
          <div class="flex items-center text-sm text-gray-500 cursor-pointer hover:text-gray-700">
            <i class="fa-solid fa-circle-info h-4 w-4 mr-2" aria-hidden="true"></i>
            <span>
              Press
              <kbd class="bg-gray-100 px-1 rounded border border-gray-300 text-xs">Alt</kbd>
              +
              <kbd class="bg-gray-100 px-1 rounded border border-gray-300 text-xs">/</kbd>
              for keyboard shortcuts
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Keyboard Shortcuts Widget Component (no need for modal anymore) -->
  <KeyboardShortcutsWidget />
</template>

<script setup lang="ts">
  /**
   * Import section with logical grouping:
   * 1. Vue core functionality
   * 2. Local components
   * 3. Composables/state management
   */
  import { ref, nextTick, onMounted, onBeforeUnmount, watch, defineAsyncComponent } from 'vue'
  import { useNuxtApp } from '#app'
  const fontsOpendyslexicUrl = '/assets/css/fonts-opendyslexic.css'
  // Convert widget to lazy loading for better bundle optimization
  const KeyboardShortcutsWidget = defineAsyncComponent(
    () => import('~/components/KeyboardShortcutsWidget.vue')
  )
  import { globalState } from '~/composables/globalState'
  import { useDarkMode } from '~/composables/useDarkMode'
  import type { KeyboardEventHandler, MouseEventHandler } from '~/types/events'
  import type { FontSizeLevel, LineHeightLevel } from '~/types/accessibility'
  import { isHTMLElement } from '~/types/events'
  import {
    applyDisplaySettings,
    defaultDisplaySettings,
    displayClasses,
    type DisplaySettings,
  } from '~/utils/a11yDisplay'

  /**
   * Component's reactive state variables
   */
  const isOpen = ref(false) // Controls widget open/closed state
  const fontSizeLevel = ref(0) // Font size adjustment: 0 is default, -2 to +3 range
  const focusModeEnabled = ref(false) // Controls focus mode functionality
  const reduceMotion = ref(false) // Controls motion reduction for animations and videos
  const captionsEnabled = ref(false) // Controls video caption visibility
  const currentFontFamily = ref('default') // Font family selection: 'default' or 'dyslexic'
  const hasVideos = ref(false) // Tracks if videos are present on the page (for caption controls)
  const widgetRef = ref<HTMLElement | null>(null) // Reference to widget DOM element

  const stepDisplay = (
    key: 'contrastLevel' | 'lineHeightLevel',
    direction: -1 | 0 | 1,
    label: string
  ): void => {
    const next = direction === 0 ? 0 : Math.min(3, Math.max(-1, globalState[key] + direction))
    setDisplay(
      key,
      next as DisplaySettings[typeof key],
      next === 0 ? `${label} default` : `${label} ${next > 0 ? '+' : ''}${next}`
    )
  }

  const currentDisplay = (): DisplaySettings => ({
    contrastLevel: globalState.contrastLevel,
    lineHeightLevel: globalState.lineHeightLevel,
    textAlign: globalState.textAlign,
    grayscale: globalState.grayscale,
    hideImages: globalState.hideImages,
  })

  const setDisplay = (
    key: keyof DisplaySettings,
    value: DisplaySettings[keyof DisplaySettings],
    label: string
  ): void => {
    Object.assign(globalState, { [key]: value })
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce(typeof value === 'boolean' ? `${label} ${value ? 'on' : 'off'}` : label, 'polite')
    }
  }

  const outlineOpen = ref(false)
  const outline = ref<{ index: number; level: number; text: string }[]>([])
  let headings: HTMLElement[] = []

  const collectHeadings = (): void => {
    const root =
      document.getElementById('main-content') ?? document.querySelector('main') ?? document.body
    headings = Array.from(root.querySelectorAll<HTMLElement>('h1, h2, h3, h4')).filter(
      h =>
        h.getClientRects().length > 0 &&
        !h.closest('.sr-only, [aria-hidden="true"]') &&
        !widgetRef.value?.contains(h) &&
        Boolean(h.textContent?.trim())
    )
    outline.value = headings.map((h, index) => ({
      index,
      level: Number(h.tagName.charAt(1)),
      text: h.textContent?.trim().replace(/\s+/g, ' ') ?? '',
    }))
  }

  const toggleOutline = (): void => {
    if (!outlineOpen.value) collectHeadings()
    outlineOpen.value = !outlineOpen.value
  }

  const goToHeading = (index: number): void => {
    const heading = headings[index]
    if (!heading) return
    closeWidget()
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
    heading.scrollIntoView({ block: 'start', behavior: reduceMotion.value ? 'auto' : 'smooth' })
    heading.focus({ preventScroll: true })
  }

  const openOutline = async (): Promise<void> => {
    if (!isOpen.value) toggleWidget()
    collectHeadings()
    outlineOpen.value = true
    await nextTick()
    widgetRef.value?.querySelector<HTMLElement>('.page-outline-item')?.focus()
  }

  // Alt+L, R, G, I, O from the keyboardShortcuts plugin
  const shortcutActions: Record<string, () => void> = {
    'line-height': () => {
      const next = ((Math.max(0, globalState.lineHeightLevel) + 1) % 4) as LineHeightLevel
      setDisplay(
        'lineHeightLevel',
        next,
        next === 0 ? 'Line spacing default' : `Line spacing ${next} of 3`
      )
    },
    'text-align': () => {
      const right = globalState.textAlign !== 'right'
      setDisplay(
        'textAlign',
        right ? 'right' : 'default',
        right ? 'Right-aligned text on' : 'Right-aligned text off'
      )
    },
    grayscale: () => setDisplay('grayscale', !globalState.grayscale, 'Black and white'),
    'hide-images': () => setDisplay('hideImages', !globalState.hideImages, 'Hide images'),
    outline: () => void openOutline(),
  }

  // Dark mode
  const { isDark, toggleDarkMode } = useDarkMode()
  const darkModeEnabled = ref(isDark.value)

  // Keep local ref in sync with composable
  watch(isDark, newVal => {
    darkModeEnabled.value = newVal
  })

  const handleDarkModeToggle = (): void => {
    toggleDarkMode()
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce(darkModeEnabled.value ? 'Dark mode enabled' : 'Dark mode disabled', 'polite')
    }
  }

  /**
   * Event handler references for cleanup
   */
  let keyboardHandler: KeyboardEventHandler | null = null // Keyboard event handler reference
  let documentClickHandler: MouseEventHandler | null = null // Click outside handler reference
  let toggleWidgetHandler: (() => void) | null = null
  let closeAllWidgetsHandler: ((event: Event) => void) | null = null
  let toggleDyslexicHandler: (() => void) | null = null
  let toggleDarkModeHandler: (() => void) | null = null
  const a11yShortcutHandler = (event: Event): void => {
    shortcutActions[(event as CustomEvent<string>).detail]?.()
  }

  /**
   * Toggles the visibility of the accessibility widget
   * When opening, closes all other widgets via custom event
   * Manages global state for coordinating between widgets
   */
  const toggleWidget = (): void => {
    isOpen.value = !isOpen.value
    outlineOpen.value = false

    // If opening the widget, close all other widgets
    if (isOpen.value) {
      // First, trigger the close-all-widgets event
      const closeEvent = new CustomEvent('close-all-widgets', {
        detail: { except: 'accessibility' },
      })
      document.dispatchEvent(closeEvent)

      // Update global state to track active widget
      globalState.activeWidget = 'accessibility'
    } else if (globalState.activeWidget === 'accessibility') {
      // If closing the widget and this was the active one, clear global state
      globalState.activeWidget = null
    }

    // Add body class to help with global styling when accessibility panel is open
    if (import.meta.client) {
      if (isOpen.value) {
        document.body.classList.add('accessibility-panel-open')
      } else {
        document.body.classList.remove('accessibility-panel-open')
      }
    }

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce(
        isOpen.value ? 'Accessibility menu opened' : 'Accessibility menu closed',
        'assertive'
      )
    }
  }

  const closeWidget = (): void => {
    isOpen.value = false
    outlineOpen.value = false

    // Clear active widget in global state if this was the active one
    if (globalState.activeWidget === 'accessibility') {
      globalState.activeWidget = null
    }

    // Remove body class
    if (import.meta.client) {
      document.body.classList.remove('accessibility-panel-open')
    }
  }

  const changeFontSize = (direction: string): void => {
    if (direction === 'increase') {
      fontSizeLevel.value = Math.min(fontSizeLevel.value + 1, 3) as FontSizeLevel // Max level is 3
    } else {
      fontSizeLevel.value = Math.max(fontSizeLevel.value - 1, -2) as FontSizeLevel // Min level is -2
    }

    // Update global state
    globalState.fontSizeLevel = fontSizeLevel.value as FontSizeLevel

    applyFontSize()
    savePreferences()

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce(`Text size ${direction}d`, 'polite')
    }
  }

  const resetFontSize = (): void => {
    fontSizeLevel.value = 0

    // Update global state
    globalState.fontSizeLevel = 0

    applyFontSize()
    savePreferences()

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce('Text size reset to default', 'polite')
    }
  }

  const applyFontSize = (): void => {
    // Remove any existing font size classes
    document.documentElement.classList.remove(
      'font-size-decrease-2',
      'font-size-decrease-1',
      'font-size-increase-1',
      'font-size-increase-2',
      'font-size-increase-3'
    )

    // Apply appropriate class based on level
    if (fontSizeLevel.value !== 0) {
      const directionName = fontSizeLevel.value > 0 ? 'increase' : 'decrease'
      const level = Math.abs(fontSizeLevel.value)
      document.documentElement.classList.add(`font-size-${directionName}-${level}`)
    }
  }

  // Legacy method removed, using toggleFocusMode instead

  const toggleFocusMode = (): void => {
    // Update global state
    globalState.focusMode = focusModeEnabled.value

    applyFocusMode()
    savePreferences()

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      const message = focusModeEnabled.value ? 'Focus mode enabled' : 'Focus mode disabled'
      $announce(message, 'polite')
    }
  }

  const applyFocusMode = (): void => {
    if (focusModeEnabled.value) {
      document.documentElement.classList.add('focus-mode')
      document.documentElement.classList.add('enhanced-focus') // Keep for CSS compatibility
    } else {
      document.documentElement.classList.remove('focus-mode')
      document.documentElement.classList.remove('enhanced-focus') // Keep for CSS compatibility
    }
  }

  const toggleReduceMotion = (): void => {
    // Update global state first - this will keep it in sync across page navigations
    globalState.reduceMotion = reduceMotion.value

    // Remember captions state
    const captionsEnabled = document.documentElement.classList.contains('captions-enabled')

    applyReduceMotion()
    savePreferences()

    // Ensure captions state is preserved after applying reduce motion
    if (captionsEnabled) {
      // Dispatch a separate captions event after the reduce motion event
      // with a slight delay to ensure correct order of operations
      setTimeout(() => {
        try {
          const captionsEvent = new CustomEvent('captionsChange', {
            detail: { enabled: true },
          })
          document.dispatchEvent(captionsEvent)
        } catch (err) {
          console.warn('Error dispatching captionsChange event:', err)
        }
      }, 10)
    }

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      const message = reduceMotion.value
        ? 'Reduced motion enabled, videos paused'
        : 'Reduced motion disabled, videos playing'
      $announce(message, 'polite')
    }
  }

  const applyReduceMotion = (): void => {
    // Store current captions state from global state to ensure consistency
    const captionsEnabled = globalState.videoCaptions

    if (reduceMotion.value) {
      document.documentElement.classList.add('reduce-motion')

      // Dispatch an event to notify video components
      try {
        const reduceMotionEvent = new Event('reduceMotionChange')
        document.dispatchEvent(reduceMotionEvent)
      } catch (err) {
        console.warn('Error dispatching reduceMotionChange event:', err)
      }

      // Directly pause all videos for immediate feedback
      const videos = document.querySelectorAll('video')
      videos.forEach(video => {
        if (video && typeof video.pause === 'function') {
          video.pause()
        }
      })
    } else {
      document.documentElement.classList.remove('reduce-motion')

      // Dispatch an event to notify video components
      try {
        const reduceMotionEvent = new Event('reduceMotionChange')
        document.dispatchEvent(reduceMotionEvent)
      } catch (err) {
        console.warn('Error dispatching reduceMotionChange event:', err)
      }

      // Directly play all videos for immediate feedback
      const videos = document.querySelectorAll('video')
      videos.forEach(video => {
        if (video && typeof video.play === 'function') {
          video.play().catch(err => console.warn('Could not play video:', err))
        }
      })
    }

    // Re-dispatch the appropriate captions event to ensure consistency
    // This ensures captions state is preserved independently from reduce motion
    if (captionsEnabled) {
      // If captions should be enabled, make sure the class is set
      if (!document.documentElement.classList.contains('captions-enabled')) {
        document.documentElement.classList.add('captions-enabled')
      }

      // Dispatch a captions event to ensure all video players update
      try {
        const captionsEvent = new CustomEvent('captionsChange', {
          detail: { enabled: true },
        })
        document.dispatchEvent(captionsEvent)
      } catch (err) {
        console.warn('Error dispatching captionsChange event:', err)
      }
    }

    // Make sure global state is in sync with current captions state
    if (globalState.videoCaptions !== captionsEnabled) {
      globalState.videoCaptions = captionsEnabled
    }
  }

  /**
   * Checks for videos on the page and applies caption settings
   * Synchronizes UI state with global state and updates captions
   * on all video elements when videos are present
   */
  const toggleCaptions = (): void => {
    // Check if page has videos before applying captions
    const pageHasVideos = document.querySelectorAll('video').length > 0

    // Make sure our UI state matches the global state, even during initialization
    if (captionsEnabled.value !== globalState.videoCaptions) {
      captionsEnabled.value = globalState.videoCaptions
    }

    // Update global state regardless of whether videos are present
    // This ensures the setting persists between pages
    globalState.videoCaptions = captionsEnabled.value

    // Update hasVideos reactive property to ensure UI is in sync
    hasVideos.value = pageHasVideos

    // Only apply captions if there are videos on the page
    if (pageHasVideos) {
      // Use the keyboard shortcut handler from the plugin to toggle captions
      const nuxtApp = useNuxtApp()
      if (
        nuxtApp &&
        '$toggleCaptions' in nuxtApp &&
        typeof nuxtApp.$toggleCaptions === 'function'
      ) {
        nuxtApp.$toggleCaptions()
      } else {
        // Fallback if the plugin function isn't available
        if (captionsEnabled.value) {
          document.documentElement.classList.add('captions-enabled')

          // Enable native captions
          const videos = document.querySelectorAll('video')
          videos.forEach(video => {
            const tracks = video.textTracks
            if (tracks && tracks.length > 0) {
              for (const track of Array.from(tracks)) {
                if (track.kind === 'captions') {
                  track.mode = 'showing'
                }
              }
            }
          })

          // Announce to screen readers
          const { $announce } = useNuxtApp()
          if ($announce) {
            $announce('Video captions enabled', 'polite')
          }
        } else {
          document.documentElement.classList.remove('captions-enabled')

          // Disable native captions
          const videos = document.querySelectorAll('video')
          videos.forEach(video => {
            const tracks = video.textTracks
            if (tracks && tracks.length > 0) {
              for (const track of Array.from(tracks)) {
                if (track.kind === 'captions') {
                  track.mode = 'hidden'
                }
              }
            }
          })

          // Announce to screen readers
          const { $announce } = useNuxtApp()
          if ($announce) {
            $announce('Video captions disabled', 'polite')
          }
        }
      }
    } else {
      // If no videos are present, just update the UI state but don't add the DOM class
      if (captionsEnabled.value) {
        // Announce to screen readers that the setting is saved but no videos found
        const { $announce } = useNuxtApp()
        if ($announce) {
          $announce('Video captions enabled, but no videos found on this page', 'polite')
        }
      } else {
        document.documentElement.classList.remove('captions-enabled')
        const { $announce } = useNuxtApp()
        if ($announce) {
          $announce('Video captions disabled', 'polite')
        }
      }
    }

    // Ensure settings are saved to localStorage
    savePreferences()
  }

  const setFontFamily = (fontFamily: string): void => {
    currentFontFamily.value = fontFamily

    // Update global state
    globalState.fontFamily = fontFamily === 'dyslexic' ? 'dyslexic' : 'default'

    // Keep default font size for dyslexic font
    if (fontFamily === 'dyslexic') {
      fontSizeLevel.value = 0 // Set to default size
      globalState.fontSizeLevel = 0
      applyFontSize()
    } else if (currentFontFamily.value === 'dyslexic' && fontFamily === 'default') {
      // Reset font size when switching back to default
      fontSizeLevel.value = 0
      globalState.fontSizeLevel = 0
      applyFontSize()
    }

    applyFontFamily()
    savePreferences()

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce(
        `${fontFamily === 'dyslexic' ? 'Dyslexic friendly' : 'Default'} font enabled`,
        'polite'
      )
    }
  }

  const applyFontFamily = (): void => {
    if (currentFontFamily.value === 'dyslexic') {
      document.documentElement.classList.add('dyslexic-font')

      // Dynamically load OpenDyslexic fonts only when needed
      if (!document.querySelector('link[rel="stylesheet"][href*="fonts-opendyslexic"]')) {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = fontsOpendyslexicUrl
        link.media = 'all'
        document.head.appendChild(link)
      }
    } else {
      document.documentElement.classList.remove('dyslexic-font')
    }
  }

  const resetAll = (): void => {
    // Reset local state
    fontSizeLevel.value = 0
    focusModeEnabled.value = false
    reduceMotion.value = false
    captionsEnabled.value = false
    currentFontFamily.value = 'default'
    // Reset dark mode if enabled
    if (isDark.value) {
      toggleDarkMode()
    }
    // Don't reset position on reset all - keep user's handedness preference
    // position.value = 'bottom-right';

    // Reset global state
    globalState.fontSizeLevel = 0
    Object.assign(globalState, defaultDisplaySettings)
    globalState.focusMode = false
    globalState.reduceMotion = false
    globalState.videoCaptions = false
    globalState.fontFamily = 'default'
    // Don't reset position in global state either
    // globalState.widgetPosition = 'bottom-right';

    // Apply all resets
    applyFontSize()
    applyFocusMode()
    applyReduceMotion()
    applyFontFamily()

    // Also explicitly update the DOM
    document.documentElement.classList.remove(
      'focus-mode',
      'enhanced-focus',
      'reduce-motion',
      'captions-enabled',
      'dyslexic-font',
      'font-size-decrease-2',
      'font-size-decrease-1',
      'font-size-increase-1',
      'font-size-increase-2',
      'font-size-increase-3'
    )

    // Toggle captions off if they were on
    if (document.documentElement.classList.contains('captions-enabled')) {
      document.documentElement.classList.remove('captions-enabled')
      // Also update video elements directly
      const videos = document.querySelectorAll('video')
      videos.forEach(video => {
        const tracks = video.textTracks
        if (tracks && tracks.length > 0) {
          for (const track of Array.from(tracks)) {
            if (track.kind === 'captions') {
              track.mode = 'hidden'
            }
          }
        }
      })
    }

    // Ensure settings are saved to localStorage
    savePreferences()

    // Also explicitly clear localStorage and set fresh defaults
    if (import.meta.client && localStorage) {
      try {
        const defaultState = {
          reduceMotion: false,
          ...defaultDisplaySettings,
          focusMode: false,
          videoCaptions: false,
          fontFamily: 'default',
          fontSizeLevel: 0,
        }
        localStorage.setItem('accessibility-state', JSON.stringify(defaultState))
      } catch (e) {
        console.error('Error saving reset state to localStorage:', e)
      }
    }

    // Announce to screen readers
    const { $announce } = useNuxtApp()
    if ($announce) {
      $announce('All accessibility settings reset to default except widget position', 'assertive')
    }

    // Dispatch a global reset event for other components
    try {
      const resetEvent = new CustomEvent('accessibilityReset')
      document.dispatchEvent(resetEvent)
    } catch (err) {
      console.warn('Error dispatching accessibilityReset event:', err)
    }
  }

  const showKeyboardShortcuts = (): void => {
    // Close the accessibility widget first
    isOpen.value = false

    // Dispatch event to toggle the keyboard shortcuts widget
    document.dispatchEvent(new CustomEvent('toggle-keyboard-shortcuts'))
  }

  const savePreferences = (): void => {
    if (import.meta.client && window.localStorage) {
      // Only use the primary storage format
      const stateToSave = {
        reduceMotion: reduceMotion.value,
        ...currentDisplay(),
        focusMode: focusModeEnabled.value,
        fontFamily: currentFontFamily.value,
        fontSizeLevel: fontSizeLevel.value,
      }
      localStorage.setItem('accessibility-state', JSON.stringify(stateToSave))
    }
  }

  const loadAccessibilityState = (): unknown | null => {
    if (!import.meta.client || !window.localStorage) {
      return null
    }

    try {
      const savedState = localStorage.getItem('accessibility-state')
      return savedState ? JSON.parse(savedState) : null
    } catch (e) {
      console.error('Error loading accessibility state:', e)
      return null
    }
  }

  const applyFontSettings = (state: Record<string, unknown>): void => {
    if (fontSizeLevel.value === 0 && state.fontSizeLevel !== undefined) {
      fontSizeLevel.value = state.fontSizeLevel as number
    }

    if (currentFontFamily.value === 'default' && state.fontFamily) {
      currentFontFamily.value = state.fontFamily as string
    }
  }

  const applyVisualSettings = (state: Record<string, unknown>): void => {
    if (!focusModeEnabled.value && state.focusMode) {
      focusModeEnabled.value = state.focusMode as boolean
    }

    if (!reduceMotion.value && state.reduceMotion) {
      reduceMotion.value = state.reduceMotion as boolean
    }
  }

  const applyMediaSettings = (state: Record<string, unknown>): void => {
    // For captions, always prioritize the global state's value
    // which was set earlier in onMounted
    if (captionsEnabled.value !== state.videoCaptions) {
      captionsEnabled.value = state.videoCaptions as boolean
    }
  }

  const loadPreferences = (): void => {
    const state = loadAccessibilityState()
    if (!state) {
      return
    }

    applyFontSettings(state as Record<string, unknown>)
    applyVisualSettings(state as Record<string, unknown>)
    applyMediaSettings(state as Record<string, unknown>)
  }

  // Check system preference for reduced motion - currently disabled to ensure reduced motion is always off by default
  const checkSystemReduceMotion = (): void => {
    // Disabled to ensure reduced motion is always off by default
    // if (import.meta.client) {
    //   // Check if user has system-level preference for reduced motion
    //   const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    //
    //   // Only apply if user hasn't explicitly set a preference already
    //   if (prefersReducedMotion && localStorage && !localStorage.getItem('accessibility-preferences')) {
    //     reduceMotion.value = true;
    //     applyReduceMotion();
    //   }
    // }
  }

  // Watch global state for changes and update component state
  watch(
    () => globalState.reduceMotion,
    newValue => {
      if (reduceMotion.value !== newValue) {
        reduceMotion.value = newValue
        applyReduceMotion()
      }
    }
  )

  watch(currentDisplay, applyDisplaySettings)

  watch(
    () => globalState.focusMode,
    newValue => {
      if (focusModeEnabled.value !== newValue) {
        focusModeEnabled.value = newValue
        applyFocusMode()
      }
    }
  )

  watch(
    () => globalState.videoCaptions,
    newValue => {
      if (captionsEnabled.value !== newValue) {
        captionsEnabled.value = newValue

        // If videos are present, toggle captions; otherwise just update the UI state
        if (hasVideos.value) {
          // Apply captions to any videos on the page
          toggleCaptions()
        } else if (import.meta.dev) {
          console.log('Caption setting updated to', newValue, 'but no videos present on this page')
        }

        // Also update localStorage directly to ensure persistence
        try {
          if (import.meta.client && localStorage) {
            const savedState = localStorage.getItem('accessibility-state')
            if (savedState) {
              const state = JSON.parse(savedState)
              state.videoCaptions = newValue
              localStorage.setItem('accessibility-state', JSON.stringify(state))
            }

            // Also update the older preferences format for backward compatibility
            const savedPrefs = localStorage.getItem('accessibility-preferences')
            if (savedPrefs) {
              const prefs = JSON.parse(savedPrefs)
              prefs.captions = newValue
              localStorage.setItem('accessibility-preferences', JSON.stringify(prefs))
            }
          }
        } catch (e) {
          console.error('Error updating captions state in localStorage:', e)
        }
      }
    }
  )

  // Watch for additional accessibility settings
  watch(
    () => globalState.fontFamily,
    newValue => {
      if (currentFontFamily.value !== newValue) {
        currentFontFamily.value = newValue
        applyFontFamily()
      }
    }
  )

  watch(
    () => globalState.fontSizeLevel,
    newValue => {
      if (fontSizeLevel.value !== newValue) {
        fontSizeLevel.value = newValue
        applyFontSize()
      }
    }
  )

  // Helper function to setup video detection and monitoring
  const setupVideoDetection = (): void => {
    // Check if videos are present on the page
    hasVideos.value = document.querySelectorAll('video').length > 0

    // Listen for video elements being added to the page
    if (import.meta.client && window.MutationObserver) {
      const videoObserver = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(node => {
              if (
                node.nodeName === 'VIDEO' ||
                (node instanceof Element &&
                  isHTMLElement(node) &&
                  node.querySelectorAll('video').length > 0)
              ) {
                // Update hasVideos if videos are found
                hasVideos.value = true
              }
            })
          }
        })
      })

      // Start observing the document
      videoObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
      })
    }
  }

  // Helper function to sync global state and load preferences
  const syncGlobalStateAndPreferences = (): void => {
    // Important: Check global state first before loading preferences from localStorage
    // This ensures we sync with the latest state if the user navigated from another page
    if (globalState.videoCaptions !== undefined) {
      captionsEnabled.value = globalState.videoCaptions
    }

    // Load saved preferences from localStorage if available
    loadPreferences()

    // Check system preference for reduced motion
    checkSystemReduceMotion()
  }

  // Helper function to apply all initial settings
  const applyInitialSettings = (): void => {
    // Apply initial settings
    applyFontSize()
    applyDisplaySettings(currentDisplay())
    applyFocusMode() // Updated method instead of applyEnhancedFocus

    // Check global state for reduce motion setting
    if (globalState.reduceMotion) {
      reduceMotion.value = globalState.reduceMotion
    }
    applyReduceMotion()

    // Check all additional global state settings
    if (globalState.fontFamily) {
      currentFontFamily.value = globalState.fontFamily
    }
    applyFontFamily()

    if (globalState.fontSizeLevel !== undefined) {
      fontSizeLevel.value = globalState.fontSizeLevel
    }
    applyFontSize()
  }

  // Helper function to sync final global state
  const syncFinalGlobalState = (): void => {
    // Sync local state to global state
    globalState.reduceMotion = reduceMotion.value
    globalState.focusMode = focusModeEnabled.value
    globalState.videoCaptions = captionsEnabled.value
    globalState.fontFamily = currentFontFamily.value as 'default' | 'dyslexic'
    globalState.fontSizeLevel = fontSizeLevel.value as FontSizeLevel

    applyFontFamily()
  }

  onMounted(async () => {
    setupVideoDetection()
    syncGlobalStateAndPreferences()

    applyInitialSettings()
    syncFinalGlobalState()

    // Apply captions setting if enabled and videos are present
    if (captionsEnabled.value && hasVideos.value) {
      toggleCaptions()
    }

    // Listen for toggle from navbar icon
    toggleWidgetHandler = (): void => {
      toggleWidget()
    }
    document.addEventListener('toggle-accessibility-widget', toggleWidgetHandler)

    // Listen for close-all-widgets event
    closeAllWidgetsHandler = (event: Event): void => {
      const customEvent = event as CustomEvent
      if (customEvent.detail && customEvent.detail.except !== 'accessibility') {
        closeWidget()
      }
    }
    document.addEventListener('close-all-widgets', closeAllWidgetsHandler)

    // Listen for toggle-dyslexic-mode event from Alt+D shortcut
    toggleDyslexicHandler = (): void => {
      const newFontFamily = currentFontFamily.value === 'dyslexic' ? 'default' : 'dyslexic'
      setFontFamily(newFontFamily)
    }
    document.addEventListener('toggle-dyslexic-mode', toggleDyslexicHandler)

    // Listen for toggle-dark-mode event from Alt+M shortcut
    toggleDarkModeHandler = (): void => {
      handleDarkModeToggle()
    }
    document.addEventListener('toggle-dark-mode', toggleDarkModeHandler)
    document.addEventListener('a11y-shortcut', a11yShortcutHandler)

    // Set up keyboard handler for Escape key to close widget
    keyboardHandler = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && isOpen.value) {
        closeWidget()
      }
    }
    document.addEventListener('keydown', keyboardHandler)

    // Set up click outside handler
    documentClickHandler = (e: Event): void => {
      if (
        isOpen.value &&
        widgetRef.value &&
        e.target instanceof Element &&
        !widgetRef.value.contains(e.target)
      ) {
        closeWidget()
      }
    }
    document.addEventListener('mousedown', documentClickHandler)
  })

  onBeforeUnmount(() => {
    // Clean up event listeners
    if (keyboardHandler) {
      document.removeEventListener('keydown', keyboardHandler)
    }
    if (documentClickHandler) {
      document.removeEventListener('mousedown', documentClickHandler)
    }
    if (toggleWidgetHandler) {
      document.removeEventListener('toggle-accessibility-widget', toggleWidgetHandler)
    }
    if (closeAllWidgetsHandler) {
      document.removeEventListener('close-all-widgets', closeAllWidgetsHandler)
    }
    if (toggleDyslexicHandler) {
      document.removeEventListener('toggle-dyslexic-mode', toggleDyslexicHandler)
    }
    if (toggleDarkModeHandler) {
      document.removeEventListener('toggle-dark-mode', toggleDarkModeHandler)
    }
    document.removeEventListener('a11y-shortcut', a11yShortcutHandler)

    // Remove body class if component is unmounted while open
    if (import.meta.client && isOpen.value) {
      document.body.classList.remove('accessibility-panel-open')
    }

    // Remove any applied CSS
    document.documentElement.classList.remove(
      'font-size-decrease-2',
      'font-size-decrease-1',
      'font-size-increase-1',
      'font-size-increase-2',
      'font-size-increase-3'
    )
    document.documentElement.classList.remove(...displayClasses)
    document.documentElement.classList.remove('enhanced-focus')
    document.documentElement.classList.remove('reduce-motion')
    document.documentElement.classList.remove('dyslexic-font')
  })
</script>

<style scoped>
  .accessibility-widget-panel {
    z-index: 10000;
  }
  .font-size-label-sm {
    font-size: 11px;
  }
  .font-size-label-md {
    font-size: 14px;
  }
  .font-size-label-lg {
    font-size: 17px;
  }

  .accessibility-widget {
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

  /* Widget panel — opens below navbar, top-right */
  .accessibility-widget-panel {
    position: fixed !important;
    top: 68px;
    right: 16px;
    width: 280px;
    background-color: white;
    border-radius: 12px;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
    padding: 16px;
    display: none;
    flex-direction: column;
    gap: 16px;
    max-height: calc(100vh - 100px);
    overflow-y: auto;
    z-index: 5000 !important;
  }

  .accessibility-widget-panel.open {
    display: flex;
  }

  /* Mobile view - full screen when expanded */
  @media (max-width: 640px) {
    .accessibility-widget-panel.open {
      position: fixed !important;
      width: 100vw !important;
      max-height: 100vh !important;
      max-width: 100vw !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      border-radius: 0 !important;
      z-index: 9999 !important;
      overflow: auto !important;
      inset: 0 !important;
    }
  }

  /* Panel header */
  .accessibility-widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eaeaea;
    padding-bottom: 12px;
    margin-bottom: 4px;
  }

  .accessibility-widget-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  .accessibility-widget-close {
    background: transparent;
    border: none;
    color: #777;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
  }

  .accessibility-widget-close:hover {
    color: #333;
    background-color: #f5f5f5;
  }

  .accessibility-widget-close:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  /* Widget content */
  .accessibility-widget-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .accessibility-control {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .accessibility-control label {
    font-size: 14px;
    font-weight: 500;
    color: #444;
  }

  /* Button groups */
  .button-group {
    display: flex;
    gap: 8px;
  }

  .control-button {
    background-color: #f5f5f5;
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 8px 4px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
    flex: 1;
    min-width: 0;
    transition: all 0.2s;
  }

  .control-button:hover {
    background-color: #eaeaea;
  }

  .control-button.active {
    background-color: #00a8e6;
    color: white;
    border-color: #00a8e6;
  }

  .control-button:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  /* Switch controls */
  .control-switch {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .control-switch input[type='checkbox'] {
    appearance: none;
    width: 40px;
    height: 24px;
    background-color: #ccc;
    border-radius: 12px;
    position: relative;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .control-switch input[type='checkbox']:checked {
    background-color: #00a8e6;
  }

  .control-switch input[type='checkbox']::before {
    content: '';
    position: absolute;
    width: 18px;
    height: 18px;
    background-color: white;
    border-radius: 50%;
    top: 3px;
    left: 3px;
    transition: transform 0.2s;
  }

  .control-switch input[type='checkbox']:checked::before {
    transform: translateX(16px);
  }

  .control-switch input[type='checkbox']:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  /* Reset button */
  .reset-button {
    background-color: #f5f5f5;
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
    width: 100%;
    transition: all 0.2s;
  }

  .reset-button:hover {
    background-color: #eaeaea;
  }

  .reset-button:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  /* Page outline */
  .page-outline {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .page-outline-empty {
    font-size: 14px;
    color: #555;
  }

  .page-outline-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    text-align: left;
    background: #f8fafc;
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 6px 8px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
  }

  .page-outline-item:hover {
    background-color: #eaeaea;
  }

  .page-outline-item:focus-visible {
    outline: 2px solid #00a8e6;
    outline-offset: 2px;
  }

  .page-outline-item.level-3 {
    margin-left: 12px;
  }

  .page-outline-item.level-4 {
    margin-left: 24px;
  }

  .page-outline-tag {
    flex-shrink: 0;
    background: #00a8e6;
    color: white;
    border-radius: 4px;
    padding: 0 4px;
    font-size: 12px;
    font-weight: 600;
  }

  /* Keyboard shortcuts hint */
  .keyboard-shortcuts-hint {
    margin-top: 4px;
    padding: 8px;
    border-radius: 6px;
    background-color: #f8fafc;
    transition: background-color 0.2s;
  }

  .keyboard-shortcuts-hint:hover {
    background-color: #f1f5f9;
  }

  .keyboard-shortcuts-hint kbd {
    font-family:
      ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
      monospace;
  }
</style>

<style>
  /* Global styles to be applied based on widget settings */

  /* Font size adjustments */
  .font-size-decrease-2 {
    font-size: 85% !important;
  }

  .font-size-decrease-1 {
    font-size: 92.5% !important;
  }

  .font-size-increase-1 {
    font-size: 110% !important;
  }

  .font-size-increase-2 {
    font-size: 120% !important;
  }

  .font-size-increase-3 {
    font-size: 130% !important;
  }

  /* Contrast and black and white share one filter */
  .contrast-1 {
    --a11y-contrast: 1.2;
  }
  .contrast-2 {
    --a11y-contrast: 1.4;
  }
  .contrast-3 {
    --a11y-contrast: 1.75;
  }
  .grayscale-mode {
    --a11y-grayscale: 1;
  }
  .contrast-low {
    --a11y-contrast: 0.85;
  }
  .high-contrast-mode,
  .contrast-low,
  .grayscale-mode {
    filter: contrast(var(--a11y-contrast, 1)) grayscale(var(--a11y-grayscale, 0)) !important;
  }

  /* Line spacing */
  :is(.line-height-tight, .line-height-1, .line-height-2, .line-height-3)
    :is(p, li, dd, dt, blockquote, td, th, figcaption, label) {
    line-height: var(--a11y-line-height) !important;
  }
  .line-height-tight {
    --a11y-line-height: 1.3;
  }
  .line-height-1 {
    --a11y-line-height: 1.8;
  }
  .line-height-2 {
    --a11y-line-height: 2.1;
  }
  .line-height-3 {
    --a11y-line-height: 2.5;
  }

  /* Text alignment */
  .text-align-right :is(p, li, h1, h2, h3, h4, h5, h6, blockquote, dd, dt, figcaption) {
    text-align: right !important;
  }

  /* Hide images. opacity, not visibility: screen readers still get the alt text.
     .a11y-keep: the navbar logo is a link and must stay visible */
  .hide-images :is(img, picture, video, iframe):not(.a11y-keep) {
    opacity: 0 !important;
  }

  /* Enhanced focus - align with focus-mode */
  .enhanced-focus a:focus-visible,
  .enhanced-focus button:focus-visible,
  .enhanced-focus input:focus-visible,
  .enhanced-focus select:focus-visible,
  .enhanced-focus textarea:focus-visible,
  .enhanced-focus [role='button']:focus-visible,
  .enhanced-focus [tabindex]:focus-visible {
    outline: 3px solid #f7c21d !important;
    outline-offset: 3px !important;
    box-shadow: 0 0 0 3px rgba(247, 194, 29, 0.4) !important;
    border-radius: 0.25rem !important;
    transition:
      outline 0.2s ease,
      box-shadow 0.2s ease !important;
  }

  /* Reduced motion */
  .reduce-motion *,
  .reduce-motion *::before,
  .reduce-motion *::after {
    animation-duration: 0.001s !important;
    transition-duration: 0.001s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }

  /* OpenDyslexic font */
  .dyslexic-font body,
  .dyslexic-font p,
  .dyslexic-font li,
  .dyslexic-font a,
  .dyslexic-font h1,
  .dyslexic-font h2,
  .dyslexic-font h3,
  .dyslexic-font h4,
  .dyslexic-font h5,
  .dyslexic-font h6,
  .dyslexic-font button,
  .dyslexic-font input,
  .dyslexic-font textarea,
  .dyslexic-font label,
  .dyslexic-font select,
  .dyslexic-font div,
  .dyslexic-font span,
  .dyslexic-font blockquote,
  .dyslexic-font cite,
  .dyslexic-font article,
  .dyslexic-font section,
  .dyslexic-font th,
  .dyslexic-font td {
    font-family: 'OpenDyslexic', sans-serif !important;
    letter-spacing: 0.5px !important;
    line-height: 1.5 !important;
    font-size: 99% !important; /* Set dyslexic font to 99% of its normal size */
  }

  /* Remove adjustments for widget positioning - now handled by main.css */
  /* These adjustments were causing inconsistent positioning when dyslexic font was enabled */

  /* Language selector styles */
</style>
