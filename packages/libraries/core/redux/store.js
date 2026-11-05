import { createStore, applyMiddleware, compose } from 'redux';
import { offline } from '../../redux-offline';
import offlineConfig from '../..//redux-offline/lib/defaults';
import { persistStore, persistReducer, createTransform } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import asyncDispatchMiddleware from './asyncDispatch';
import rootReducer from './reducers';

// Reset temporary search data when persisting and restoring the Redux state.
// Other properties of stateReducer remain unchanged.
const searchStateTransform = createTransform(
  (inboundState) => ({
    ...inboundState,
    searchTopic: '',
    searchResults: {
      books: null,
      contacts: null,
      rooms: null,
      news: null
    }
  }),
  (outboundState) => ({
    ...outboundState,
    searchTopic: '',
    searchResults: {
      books: null,
      contacts: null,
      rooms: null,
      news: null
    }
  }),
  { whitelist: ['stateReducer'] }
);

// Configure Redux Persist.
// Persist all root reducers except apiReducer.
// Temporary search data is reset by searchStateTransform.
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  version: 1,
  blacklist: ['apiReducer'],
  transforms: [searchStateTransform]
};

// Wrap the root reducer with persistReducer to enable persistence
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Custom persist function that works with redux-persist v6
// This replaces redux-offline's internal persistence
const customPersist = (store, options, callback) => {
  // Since we're using persistReducer, we just need to call persistStore
  // without any additional configuration
  const persistor = persistStore(store, callback);
  return persistor;
};

// Create custom offline config that uses our custom persist function
const customOfflineConfig = {
  ...offlineConfig,
  persist: customPersist,
  persistOptions: {} // Empty since we handle persistence through persistReducer
};

export const store = createStore(persistedReducer, compose(offline(customOfflineConfig), applyMiddleware(asyncDispatchMiddleware)));
export const persistor = persistStore(store);
