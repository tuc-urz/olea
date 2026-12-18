import { store } from '../redux/store'
import { libraryApi } from '../api/library'
import { roomsApi } from '../api/rooms'
import { telephoneApi } from '../api/telephone'
import { feedApi } from '../api/feed'

import {
  onUpdateSearchResultsBooks,
  onUpdateSearchResultsContacts,
  onUpdateSearchResultsRooms,
  onUpdateSearchResultsNews
} from '../redux/actions/state'

/**
 * Coordinates asynchronous searches across the supported search categories.
 *
 * Search results are stored in Redux and shared across service instances.
 * A shared request version identifies the active search and prevents
 * delayed API responses from overwriting newer results.
 *
 * New searches invalidate previous requests, while additional category
 * searches reuse the active version to preserve existing results.
 */
export class SearchService {
  static categories = [
    'books',
    'contacts',
    'rooms'
  ]

  // Keep the version static because different service instances share
  // the same search results in Redux.
  // Each new search or explicit reset increments this version, invalidating
  // previous requests without cancelling the underlying API calls.
  static requestVersion = 0

  /**
   * Starts a new search across the requested categories.
   *
   * Previous results are cleared and pending requests are invalidated.
   * Category requests run in parallel to reduce the overall loading time.
   * The completion callback is only invoked if the search is still active
   * after all category requests have finished.
   *
   * @param {string} searchString - Submitted search term.
   * @param {Function} finishedCallback - Called when the active search completes.
   * @param {string[]} [includedModules=SearchService.categories] - Categories to search.
   * @returns {void}
   */
  searchAll (searchString, finishedCallback, includedModules = SearchService.categories) {
    this.clearSearchResults()

    const requestVersion = SearchService.requestVersion

    const searchQueries = []

    if (includedModules.includes('books')) {
      searchQueries.push(new Promise((resolve) => {
        this._searchForBooks(searchString, resolve, requestVersion)
      }))
    }

    if (includedModules.includes('contacts')) {
      searchQueries.push(new Promise((resolve) => {
        this._searchForContacts(searchString, resolve, requestVersion)
      }))
    }

    if (includedModules.includes('rooms')) {
      searchQueries.push(new Promise((resolve) => {
        this._searchForRooms(searchString, resolve, requestVersion)
      }))
    }

    /* TODO Not required at the moment
        const searchNews = new Promise((resolve) => {
            this._searchForNews(searchString, resolve, requestVersion);
        });
       */

    Promise.all(searchQueries).then(() => {
      if (requestVersion === SearchService.requestVersion) {
        finishedCallback()
      }
    })
  }

  /**
   * Starts a new search restricted to a single category.
   *
   * Unlike searchCategory, this method clears all previous results and
   * invalidates pending requests because it starts a new search rather
   * than extending an existing one.
   *
   * @param {string} type - Category to search (books, contacts or rooms).
   * @param {string} searchString - Submitted search term.
   * @param {Function} finishedCallback - Called when the active search completes.
   * @returns {void}
   */
  searchByType (type, searchString, finishedCallback) {
    this.clearSearchResults()

    const requestVersion = SearchService.requestVersion

    const searchPromise = new Promise((resolve) => {
      switch (type) {
        case 'books':
          this._searchForBooks(searchString, resolve, requestVersion)
          break
        case 'contacts':
          this._searchForContacts(searchString, resolve, requestVersion)
          break
        case 'rooms':
          this._searchForRooms(searchString, resolve, requestVersion)
          break
        default:
          resolve()
          break
      }
    })

    searchPromise.then(() => {
      if (requestVersion === SearchService.requestVersion) {
        finishedCallback()
      }
    })
  }

  /**
   * Extends the active search by loading an additional category.
   *
   * Reuses the current request version and preserves existing results.
   * This allows missing categories to be loaded when the user switches
   * search tabs without repeating the initial search.
   *
   * The caller must provide the original submitted search term to keep
   * results from different categories associated with the same search.
   *
   * @param {string} type - Category to search (books, contacts or rooms).
   * @param {string} searchString - Search term of the active search.
   * @param {Function} finishedCallback - Called when the category request completes
   *   and the search is still active.
   * @returns {void}
   */
  searchCategory (type, searchString, finishedCallback) {
    const requestVersion = SearchService.requestVersion

    const searchPromise = new Promise((resolve) => {
      switch (type) {
        case 'books':
          this._searchForBooks(searchString, resolve, requestVersion)
          break
        case 'contacts':
          this._searchForContacts(searchString, resolve, requestVersion)
          break
        case 'rooms':
          this._searchForRooms(searchString, resolve, requestVersion)
          break
        default:
          resolve()
          break
      }
    })

    searchPromise.then(() => {
      if (requestVersion === SearchService.requestVersion) {
        finishedCallback()
      }
    })
  }

  /**
   * Clears all stored search results and invalidates pending search requests.
   *
   * Increment the shared request version before clearing Redux so that
   * delayed API responses cannot restore results from a previous search.
   *
   * The underlying API requests are not cancelled. Their responses are
   * ignored when their captured version no longer matches the active version.
   *
   * The submitted search term and local UI state are managed by the caller.
   *
   * @returns {void}
   */
  clearSearchResults () {
    SearchService.requestVersion++

    store.dispatch(onUpdateSearchResultsBooks(null))
    store.dispatch(onUpdateSearchResultsContacts(null))
    store.dispatch(onUpdateSearchResultsRooms(null))
    store.dispatch(onUpdateSearchResultsNews(null))
  }

  /**
   * Searches for books and stores results only if the request is still current.
   *
   * @param {string} search - Search term.
   * @param {Function} finishedCallback - Completes the internal Promise,
   *   even if the request has been invalidated.
   * @param {number} requestVersion - Version captured when the request started.
   * @private
   */
  _searchForBooks (search, finishedCallback, requestVersion) {
    const urlEncodedSearch = encodeURIComponent(search)
    libraryApi.getSearchForBooks(urlEncodedSearch, (results) => {
      if (requestVersion === SearchService.requestVersion) {
        store.dispatch(onUpdateSearchResultsBooks(results))
      }

      // Resolve the pending Promise even when the response is stale.
      finishedCallback()
    })
  }

  /**
   * Searches for contacts and stores results only if the request is still current.
   *
   * @param {string} search - Search term.
   * @param {Function} finishedCallback - Completes the internal Promise,
   *   even if the request has been invalidated.
   * @param {number} requestVersion - Version captured when the request started.
   * @private
   */
  _searchForContacts (search, finishedCallback, requestVersion) {
    const urlEncodedSearch = encodeURIComponent(search)

    telephoneApi.getSearchForName(urlEncodedSearch, (results) => {
      if (requestVersion === SearchService.requestVersion) {
        store.dispatch(onUpdateSearchResultsContacts(results))
      }

      // Resolve the pending Promise even when the response is stale.
      finishedCallback()
    })
  }

  /**
   * Searches for rooms and stores results only if the request is still current.
   *
   * @param {string} search - Search term.
   * @param {Function} finishedCallback - Completes the internal Promise,
   *   even if the request has been invalidated.
   * @param {number} requestVersion - Version captured when the request started.
   * @private
   */
  _searchForRooms (search, finishedCallback, requestVersion) {
    const urlEncodedSearch = encodeURIComponent(search)

    roomsApi.getSearchForRooms(urlEncodedSearch, (results) => {
      if (requestVersion === SearchService.requestVersion) {
        store.dispatch(onUpdateSearchResultsRooms(results))
      }

      // Resolve the pending Promise even when the response is stale.
      finishedCallback()
    })
  }

  /**
   * Loads news from the configured feed and stores results only if the request is still current.
   *
   * @param {string} search - Reserved for the future news search implementation.
   * @param {Function} finishedCallback - Completes the internal Promise,
   *   even if the request has been invalidated.
   * @param {number} requestVersion - Version captured when the request started.
   * @private
   */
  _searchForNews (search, finishedCallback, requestVersion) {
    // TODO Replace with code below
    feedApi.getFeedById(3, res => {
      if (requestVersion === SearchService.requestVersion) {
        store.dispatch(onUpdateSearchResultsNews(res))
      }

      // Resolve the pending Promise even when the response is stale.
      finishedCallback()
    })

    /*
        const urlEncodedSearch = encodeURIComponent(search);

        feedApi.getSearchForNews(urlEncodedSearch, (results) => {
            if (requestVersion === SearchService.requestVersion) {
                store.dispatch(onUpdateSearchResultsNews(results));
            }
            finishedCallback();
        });
        */
  }
}
