# CometChat Vue App — Integration Guide

A Vue 3 + Vite application integrated with the [CometChat Vue UI Kit](https://www.cometchat.com/docs/ui-kit/vue).

---

## Step 1: Create a New Vue 3 Application

```sh
npm create vue@latest cometchat-vue-app
cd cometchat-vue-app
npm install
npm run dev
```

---

## Step 2: Create a CometChat App and Collect Keys

1. Sign in to the [CometChat Dashboard](https://app.cometchat.com/)
2. Create a new app.
3. From **QuickStart** or **API & Auth Keys**, note:
   - `APP_ID`
   - `REGION`
   - `AUTH_KEY`

---

## Step 3: Install the CometChat Vue UI Kit

```sh
npm install @cometchat/chat-uikit-vue @cometchat/uikit-shared @cometchat/uikit-elements @cometchat/uikit-resources
```

Optional — only if you plan to add calling features:

```sh
npm install @cometchat/calls-sdk-javascript
```

---

## Step 4: Fix TypeScript `.vue` Module Resolution

TypeScript does not recognise `.vue` files by default. Add a module declaration to `env.d.ts`:

```ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
```

---

## Step 5: Reset Default CSS

Replace the boilerplate styles in `src/assets/main.css` to allow the chat UI to fill the full viewport. The default Vite template adds padding, max-width, and grid layout that break the chat layout:

```css
@import './base.css';

*,
*::before,
*::after {
  box-sizing: border-box;
}

body,
html {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

#app {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}
```

---

## Step 6: Initialize CometChat UI Kit (`src/main.ts`)

Import the UI Kit stylesheet and initialize before mounting the app. Use `?.` optional chaining on `getLoggedinUser()` and `login()` — their return types are `Promise | undefined`.

```ts
import './assets/main.css'
import '@cometchat/chat-uikit-vue/dist/style.css'

import { createApp } from 'vue'
import App from './App.vue'
import { UIKitSettingsBuilder } from '@cometchat/uikit-shared'
import { CometChatUIKit } from '@cometchat/chat-uikit-vue'

const COMETCHAT_CONSTANTS = {
  APP_ID: 'APP_ID',     // Replace with your App ID
  REGION: 'REGION',     // Replace with your App Region
  AUTH_KEY: 'AUTH_KEY', // Replace with your Auth Key
}

const UID = 'UID' // Replace with the UID of the user you want to log in

const UIKitSettings = new UIKitSettingsBuilder()
  .setAppId(COMETCHAT_CONSTANTS.APP_ID)
  .setRegion(COMETCHAT_CONSTANTS.REGION)
  .setAuthKey(COMETCHAT_CONSTANTS.AUTH_KEY)
  .subscribePresenceForFriends()
  .build()

function mountApp() {
  createApp(App).mount('#app')
}

CometChatUIKit.init(UIKitSettings)?.then(() => {
  CometChatUIKit.getLoggedinUser()
    ?.then((user) => {
      if (!user) {
        CometChatUIKit.login(UID)
          ?.then((user) => {
            console.log('Login Successful:', { user })
            mountApp()
          })
          .catch(console.log)
      } else {
        mountApp()
      }
    })
    .catch(console.log)
})
```

> **Note:** `Auth Key` is for POC / early development only. Use Auth Token-based login in production.

---

## Step 7: Render Conversations + Messages (`src/App.vue`)

Instead of the composite `CometChatConversationsWithMessages`, wire `CometChatConversations` and `CometChatMessages` manually. This ensures:

- Sent messages appear immediately in the message list
- The conversation list updates its last-message preview in real time
- Switching conversations always renders a clean message view (via `:key`)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CometChatConversations, CometChatMessages } from '@cometchat/chat-uikit-vue'
import { CometChat } from '@cometchat/chat-sdk-javascript'

const activeUser = ref<CometChat.User | undefined>(undefined)
const activeGroup = ref<CometChat.Group | undefined>(undefined)

function onConversationClick(conversation: CometChat.Conversation) {
  const conversationWith = conversation.getConversationWith()
  if (conversationWith instanceof CometChat.User) {
    activeUser.value = conversationWith
    activeGroup.value = undefined
  } else if (conversationWith instanceof CometChat.Group) {
    activeGroup.value = conversationWith as CometChat.Group
    activeUser.value = undefined
  }
}
</script>

<template>
  <div style="display: flex; width: 100vw; height: 100vh; overflow: hidden;">
    <!-- Conversations sidebar -->
    <div style="width: 320px; flex-shrink: 0; height: 100%; border-right: 1px solid #e0e0e0;">
      <CometChatConversations :on-item-click="onConversationClick" />
    </div>

    <!-- Messages panel -->
    <div style="flex: 1; height: 100%;">
      <CometChatMessages
        v-if="activeUser || activeGroup"
        :key="activeUser?.getUid() ?? activeGroup?.getGuid()"
        :user="activeUser"
        :group="activeGroup"
      />
      <div
        v-else
        style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999; font-family: sans-serif;"
      >
        Select a conversation to start messaging
      </div>
    </div>
  </div>
</template>
```

### Why not `CometChatConversationsWithMessages`?

The composite component has a known v4 limitation where messages sent by the logged-in user don't reliably update the conversation list preview. The manual wiring above fixes this by:

- Giving each component independent real-time SDK listeners
- Using `:key` to fully remount `CometChatMessages` on conversation switch, preventing stale state

---

## Features

- Conversation list with real-time last-message previews
- One-to-one and group message threads
- Typing indicators and read/delivery receipts
- Media messages and extensions (depending on enabled features)

---

## Project Setup

```sh
npm install
```

### Development

```sh
npm run dev
```

### Production Build

```sh
npm run build
```
