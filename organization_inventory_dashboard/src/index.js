// import React from 'react'
// import { loadConfig } from "./config";
// import { waitForConfig } from "./waitForConfig";
// import { createRoot } from 'react-dom/client'
// import { Provider } from 'react-redux'
// import 'core-js'

// import App from './App'
// import store from './store'

// createRoot(document.getElementById('root')).render(
//   <Provider store={store}>
//     <App />
//   </Provider>,
// )


import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'core-js'

import App from './App'
import store from './store'

import { loadConfig } from "./config"

const bootstrap = async () => {
  try {
    // 1. Load runtime config FIRST
    await loadConfig()

    // 2. Now safely start React app
    createRoot(document.getElementById('root')).render(
      <Provider store={store}>
        <App />
      </Provider>
    )

  } catch (error) {
    console.error("App failed to start:", error)
  }
}

bootstrap()