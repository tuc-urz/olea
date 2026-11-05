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

    constructor(){

    }

    /**
     * Search through all available search api routes
     *
     * @param searchString
     * @param finishedCallback
     * @param includedModules
     * @returns {Promise<void>}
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
     * Search by a specific type. Ignore the rest.
     *
     * @param type
     * @param searchString
     * @param finishedCallback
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
     * Search a single category without clearing other search results.
     * Uses the current request version to ignore responses after a reset.
     *
     * @param type
     * @param searchString
     * @param finishedCallback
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
     * Invalidate pending searches and clear all stored search results.
     */
    clearSearchResults() {
        SearchService.requestVersion++;

        store.dispatch(onUpdateSearchResultsBooks(null));
        store.dispatch(onUpdateSearchResultsContacts(null));
        store.dispatch(onUpdateSearchResultsRooms(null));
        store.dispatch(onUpdateSearchResultsNews(null));
    }

    /**
     * Search for books by the provided search string and save the result in the redux store
     *
     * @param search
     * @param finishedCallback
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
     * Search for contacts by the provided search string and save the result in the redux store
     *
     * @param search
     * @param finishedCallback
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
     * Search for rooms by the provided search string and save the result in the redux store
     *
     * @param search
     * @param finishedCallback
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
    * Search for news by the provided search string and save the result in the redux store
    *
    * @param search
    * @param finishedCallback
    * @param requestVersion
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