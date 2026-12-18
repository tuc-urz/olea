import { createStore, applyMiddleware, compose } from 'redux'
import { offline } from '../../redux-offline'
import offlineConfig from '../..//redux-offline/lib/defaults'
import {
  persistStore,
  persistReducer,
  createTransform
} from 'redux-persist'
import AsyncStorage from '@react-native-async-storage/async-storage'

import asyncDispatchMiddleware from './asyncDispatch'
import rootReducer from './reducers'

/**
 * Clears temporary search data while preserving other state properties.
 *
 * Search terms and results belong to the current search session and
 * should not be restored after restarting the app.
 * Other persisted state properties remain unaffected.
 *
 * @param {Object} state - State of the stateReducer.
 * @returns {Object} State with empty search terms and results.
 */
function resetTemporarySearchState (state) {
  return {
    ...state,
    searchTopic: '',
    searchResults: {
      contacts: [],
      rooms: [],
      books: [],
      news: []
    }
  }
}

// Apply the reset in both directions to prevent search data from being
// persisted and to discard previously stored search data on rehydration.
// Restrict the transform to stateReducer to preserve other reducers.
const searchStateTransform = createTransform(
  resetTemporarySearchState,
  resetTemporarySearchState,
  { whitelist: ['stateReducer'] }
)

// Configure Redux Persist.
// Persist all root reducers except apiReducer.
// Temporary search data is reset by searchStateTransform.
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  version: 1,
  blacklist: ['apiReducer'],
  transforms: [searchStateTransform]
}

// Wrap the root reducer with persistReducer to enable persistence
const persistedReducer = persistReducer(persistConfig, rootReducer)

// Custom persist function that works with redux-persist v6
// This replaces redux-offline's internal persistence
const customPersist = (store, options, callback) => {
  // Since we're using persistReducer, we just need to call persistStore
  // without any additional configuration
  const persistor = persistStore(store, callback)
  return persistor
}

// Create custom offline config that uses our custom persist function
const customOfflineConfig = {
  ...offlineConfig,
  persist: customPersist,
  persistOptions: {} // Empty since we handle persistence through persistReducer
}

export const store = createStore(persistedReducer, compose(offline(customOfflineConfig), applyMiddleware(asyncDispatchMiddleware)))
export const persistor = persistStore(store)
