import './assets/main.css'
import '@cometchat/chat-uikit-vue/dist/style.css'

import { createApp } from 'vue'
import App from './App.vue'
import { UIKitSettingsBuilder } from '@cometchat/uikit-shared'
import { CometChatUIKit } from '@cometchat/chat-uikit-vue'

const COMETCHAT_CONSTANTS = {
  APP_ID: '275166c6886e4a4d',   // Replace with your App ID
  REGION: 'in',   // Replace with your App Region
  AUTH_KEY: '30b8ed1aeff456bc57de6b1d7e5a8dd7ea5464bc', // Replace with your Auth Key
}

const UID = 'cometchat-uid-1' // Replace with the UID of the user you want to log in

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
