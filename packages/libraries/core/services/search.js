import { store } from '../redux/store';
import { libraryApi } from '../api/library';
import { roomsApi } from '../api/rooms';
import { telephoneApi } from '../api/telephone';
import { feedApi } from '../api/feed';

import {
    onUpdateSearchTopic,
    onUpdateSearchResultsBooks,
    onUpdateSearchResultsContacts,
    onUpdateSearchResultsRooms,
    onUpdateSearchResultsNews
} from '../redux/actions/state';

export class SearchService {
    static categories = [
        'books',
        'contacts',
        'rooms',
    ];

    // Shared across instances to prevent stale API responses from updating Redux.
    static requestVersion = 0;

    /**
     * Searches all enabled categories and replaces previous search results.
     *
     * @param {string} searchString - Search term.
     * @param {Function} finishedCallback - Called after all current category searches finish.
     * @param {string[]} includedModules - Categories to include in the search.
     * @returns {void}
     */
    searchAll(searchString, finishedCallback, includedModules=SearchService.categories) {
        this.clearSearchResults();

        const requestVersion = SearchService.requestVersion;

        const searchQueries = [];

        if(includedModules.includes('books')) {
            searchQueries.push(new Promise((resolve) => {
                this._searchForBooks(searchString, resolve, requestVersion);
            }));
        }

        if(includedModules.includes('contacts')) {
            searchQueries.push(new Promise((resolve) => {
                this._searchForContacts(searchString, resolve, requestVersion);
            }));
        }

        if(includedModules.includes('rooms')) {
            searchQueries.push(new Promise((resolve) => {
                this._searchForRooms(searchString, resolve, requestVersion);
            }));
        }

      /* TODO Not required at the moment
        const searchNews = new Promise((resolve) => {
            this._searchForNews(searchString, resolve, requestVersion);
        });
       */

        Promise.all(searchQueries).then(() => {
            if (requestVersion === SearchService.requestVersion) {
                finishedCallback();
            }
        });
    }

    /**
     * Searches one category and replaces previous search results.
     *
     * @param {string} type - Category to search.
     * @param {string} searchString - Search term.
     * @param {Function} finishedCallback - Called when the current search finishes.
     * @returns {void}
     */
    searchByType(type, searchString, finishedCallback) {
        this.clearSearchResults();

        const requestVersion = SearchService.requestVersion;

        const searchPromise = new Promise((resolve) => {
            switch (type) {
                case 'books':
                    this._searchForBooks(searchString, resolve, requestVersion);
                    break;
                case 'contacts':
                    this._searchForContacts(searchString, resolve, requestVersion);
                    break;
                case 'rooms':
                    this._searchForRooms(searchString, resolve, requestVersion);
                    break;
                default:
                    resolve();
                    break;
            }
        });

        searchPromise.then(() => {
            if (requestVersion === SearchService.requestVersion) {
                finishedCallback();
            }
        });
    }

    /**
     * Loads results for one category without clearing results from other categories.
     * Reuses the current request version to preserve results from the active search.
     * Responses from invalidated searches are ignored.
     *
     * @param {string} type - Category to search (books, contacts or rooms).
     * @param {string} searchString - Search term.
     * @param {Function} finishedCallback - Called when the current request finishes.
     */
    searchCategory(type, searchString, finishedCallback) {
        const requestVersion = SearchService.requestVersion;

        const searchPromise = new Promise((resolve) => {
            switch (type) {
                case 'books':
                    this._searchForBooks(searchString, resolve, requestVersion);
                    break;
                case 'contacts':
                    this._searchForContacts(searchString, resolve, requestVersion);
                    break;
                case 'rooms':
                    this._searchForRooms(searchString, resolve, requestVersion);
                    break;
                default:
                    resolve();
                    break;
            }
        });

        searchPromise.then(() => {
            if (requestVersion === SearchService.requestVersion) {
                finishedCallback();
            }
        });
    }

    /**
     * Invalidates pending search responses and clears all search results in Redux.
     * Increasing the shared version prevents callbacks from previous searches
     * from restoring outdated results.
     */
    clearSearchResults() {
        SearchService.requestVersion++;

        store.dispatch(onUpdateSearchResultsBooks(null));
        store.dispatch(onUpdateSearchResultsContacts(null));
        store.dispatch(onUpdateSearchResultsRooms(null));
        store.dispatch(onUpdateSearchResultsNews(null));
    }

    /**
     * Searches for books and stores results only if the request is still current.
     *
     * @param {string} search - Search term.
     * @param {Function} finishedCallback - Called after the API request completes.
     * @param {number} requestVersion - Version used to ignore stale responses.
     * @private
     */
    _searchForBooks(search, finishedCallback, requestVersion) {
        let urlEncodedSearch = encodeURIComponent(search);
        libraryApi.getSearchForBooks(urlEncodedSearch, (results) => {
            if (requestVersion === SearchService.requestVersion) {
                store.dispatch(onUpdateSearchResultsBooks(results));
            }
            finishedCallback();
        });
    }

    /**
     * Searches for contacts and stores results only if the request is still current.
     *
     * @param {string} search - Search term.
     * @param {Function} finishedCallback - Called after the API request completes.
     * @param {number} requestVersion - Version used to ignore stale responses.
     * @private
     */
    _searchForContacts(search, finishedCallback, requestVersion) {

        let urlEncodedSearch = encodeURIComponent(search);

        telephoneApi.getSearchForName(urlEncodedSearch, (results) => {
            if (requestVersion === SearchService.requestVersion) {
                store.dispatch(onUpdateSearchResultsContacts(results));
            }
            finishedCallback();
        });
    }

    /**
     * Searches for rooms and stores results only if the request is still current.
     *
     * @param {string} search - Search term.
     * @param {Function} finishedCallback - Called after the API request completes.
     * @param {number} requestVersion - Version used to ignore stale responses.
     * @private
     */
    _searchForRooms(search, finishedCallback, requestVersion) {

        let urlEncodedSearch = encodeURIComponent(search);

        roomsApi.getSearchForRooms(urlEncodedSearch, (results) => {
            if (requestVersion === SearchService.requestVersion) {
                store.dispatch(onUpdateSearchResultsRooms(results));
            }
            finishedCallback();
        });
    }

    /**
     * Loads news from the configured feed and stores results only if the request is still current.
     *
     * @param {string} search - Reserved for the future news search implementation.
     * @param {Function} finishedCallback - Called after the API request completes.
     * @param {number} requestVersion - Version used to ignore stale responses.
     * @private
     */
    _searchForNews(search, finishedCallback, requestVersion) {
        // TODO Replace with code below
        feedApi.getFeedById(3, res => {
            if (requestVersion === SearchService.requestVersion) {
                store.dispatch(onUpdateSearchResultsNews(res));
            }
            finishedCallback();
        });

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
