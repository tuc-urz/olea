/**
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React, {
    useState,
    useEffect,
    useMemo,
    useRef
} from 'react';

import {
    StyleSheet,
    SafeAreaView,
    View,
    ActivityIndicator,
    Platform
} from 'react-native';
import { connect } from 'react-redux'
import { Searchbar, Text, withTheme } from 'react-native-paper';
import { TabView, TabBar } from 'react-native-tab-view';
import { withTranslation } from "react-i18next";

import NetInfo from '@react-native-community/netinfo';

import { SearchService } from '../../libraries/core';
import { store } from '../../libraries/core/redux/store';
import { onUpdateSearchTopic } from '../../libraries/core/redux/actions/state';

import componentStyles from "./styles";
import IconsOpenasist from '../../libraries/icons-openasist';
import AppbarComponent from '../../components/AppBar';
import SearchResultsComponent from '../../components/SearchResults';


/**
 * Search View
 *
 * Shows a search view with taps for every category.
 *
 * Parameters:
 *  - none
 *
 * Navigation-Parameters:
 *  - none
 */


function SearchView(props) {
    const [searchTabIndex, setSearchTabIndex] = useState(0);
    const [hasConnection, setHasConnection] = useState(true);
    const [inProgress, setInProgress] = useState(false);
    const [searchString, setSearchString] = useState(props.searchTopic ? props.searchTopic : '');
    // Distinguish an untouched search from a completed search without results.
    const [hasSearched, setHasSearched] = useState(false);
    // Track requested categories to avoid duplicate requests when switching tabs.
    const requestedCategoriesRef = useRef([]);
    const [loadingCategories, setLoadingCategories] = useState([]);

    // Clear search results when the search screen is unmounted.
    // Tab switches and opening detail modals should preserve the search state.
    useEffect(() => {
        return () => {
            store.dispatch(onUpdateSearchTopic(''));
            new SearchService().clearSearchResults();
        };
    }, []);

    const { theme, theme: { themeStyles, colors }, t } = props;
    const activeSearchCategories = props?.theme?.appSettings?.modules?.search?.activeCategories ?? SearchService.categories;

    const searchTabRoutes = useMemo(
        () => [
            { key: 'all', title: t('search:tabs.all') },
            ...activeSearchCategories.map(activeSearchCategory => ({
                key: activeSearchCategory,
                title: t(`search:tabs.${activeSearchCategory}`)
            }))
        ],
        [activeSearchCategories, t]
    );

    const activeSearchCategory = searchTabRoutes[searchTabIndex]?.key ?? 'all';

    useEffect(
        () => NetInfo.addEventListener(state => setHasConnection(state.isInternetReachable && state.isConnected)),
        [NetInfo]
    );

    const styles = useMemo(
        () => StyleSheet.create(componentStyles(theme)),
        [theme]
    )

    /**
     * Resets the search input, loading states and stored results.
     * Invalidates pending responses so cleared results cannot reappear.
     */
    const _clearSearch = () => {
        setSearchString('');
        setInProgress(false);
        setHasSearched(false);
        requestedCategoriesRef.current = [];
        setLoadingCategories([]);
        store.dispatch(onUpdateSearchTopic(''));
        new SearchService().clearSearchResults();
    };

    const _onPressButton = () => {
        // Avoid invalid API requests for whitespace-only search terms.
        if (searchString.trim().length > 0) {
            _executeSearch();
        } else {
            _clearSearch();
        }
    };

    /**
     * Starts a search for the selected category or all enabled categories.
     * Tracks requested categories so missing results can be loaded
     * when the user switches tabs.
     */
    const _executeSearch = () => {
        const includedSearches = props.theme.appSettings.modules.search.activeCategories;
        const searchService = new SearchService();

        // Record the categories requested by this search.
        requestedCategoriesRef.current = searchTabIndex > 0
            ? [searchTabRoutes[searchTabIndex].key]
            : [...includedSearches];

        setLoadingCategories([]);

        store.dispatch(onUpdateSearchTopic(searchString));
        setHasSearched(false);
        setInProgress(true);

        if (searchTabIndex > 0 && searchTabRoutes.length > 0) {
            searchService.searchByType(
                searchTabRoutes[searchTabIndex]?.key,
                searchString,
                () => {
                    setInProgress(false);
                    setHasSearched(true);
                });
        } else {
            searchService.searchAll(searchString, () => {
                setInProgress(false);
                setHasSearched(true);
            }, includedSearches);
        }
    };

    // Load categories skipped by the initial search when the user switches tabs.
    // Preserve existing results while fetching the missing categories.
    useEffect(() => {
        if (!hasSearched || !props.searchTopic) {
            return;
        }

        const activeRoute = searchTabRoutes[searchTabIndex]?.key;

        const requiredCategories = activeRoute === 'all'
            ? activeSearchCategories
            : [activeRoute];

        const missingCategories = requiredCategories.filter(
            category =>
                SearchService.categories.includes(category) &&
                !requestedCategoriesRef.current.includes(category)
        );

        if (missingCategories.length === 0) {
            return;
        }

        // Mark requests before starting them to avoid duplicate API calls.
        requestedCategoriesRef.current = [
            ...requestedCategoriesRef.current,
            ...missingCategories
        ];

        setLoadingCategories(previous => [
            ...previous,
            ...missingCategories
        ]);

        const searchService = new SearchService();

        missingCategories.forEach(category => {
            searchService.searchCategory(
                category,
                props.searchTopic,
                () => {
                    setLoadingCategories(previous =>
                        previous.filter(item => item !== category)
                    );
                }
            );
        });
    }, [
        hasSearched,
        searchTabIndex,
        props.searchTopic,
        activeSearchCategories,
        searchTabRoutes
    ]);

    /**
     * Checks whether the requested route is waiting for search results.
     *
     * @param {{key: string}} route - Search tab route.
     * @returns {boolean} Whether the route should display a loading indicator.
     */
    const _isRouteLoading = (route) => {
        if (inProgress) {
            return true;
        }

        const categories = route.key === 'all'
            ? activeSearchCategories
            : [route.key];

        return hasSearched && categories.some(category =>
            loadingCategories.includes(category) ||
            !requestedCategoriesRef.current.includes(category)
        );
    };

    /**
     * Render the top bar for categories
     *
     * @param props
     * @returns {*}
     * @private
     */
    const _renderTabBar = (props) => {

        return (
            <View style={styles.tabBarContainer}>
                <TabBar
                    {...props}
                    scrollEnabled
                    style={themeStyles.tabs}
                    activeColor={themeStyles.tabs.activeColor}
                    inactiveColor={themeStyles.tabs.inactiveColor}
                    labelStyle={themeStyles.tab}
                    indicatorStyle={themeStyles.tabIndicator}
                    tabStyle={{ width: 'auto', paddingHorizontal: 20 }}
                />
                <Searchbar
                    onSubmitEditing={() => _onPressButton()}
                    onIconPress={() => _onPressButton()}
                    onChangeText={(text) => {
                        if (text === '') {
                            _clearSearch();
                        } else {
                            setSearchString(text);
                        }
                    }}
                    icon={props => <IconsOpenasist {...props} icon={'search'} color={colors.icon} />}
                    style={styles.searchBar}
                    inputStyle={styles.searchBarInput}
                    value={searchString}
                    placeholder={t(`search:placeholders.${activeSearchCategory}`, {
                        defaultValue: t('search:title')
                    })}
                    placeholderTextColor={colors.textLighter}
                    clearAccessibilityLabel={t('accessibility:search:searchBarClearButton')}
                    cursorColor={colors.searchAccent}
                    selectionHandleColor={colors.searchAccent}
                    selectionColor={Platform.OS === 'ios'
                        ? (colors.searchAccent ?? colors.primary)
                        : colors.primary}
                />
                {activeSearchCategory === 'rooms' &&
                    !hasSearched &&
                    !inProgress &&
                    !searchString &&
                    theme?.appSettings?.modules?.search?.roomSearchExamples?.length > 0 &&
                    <View style={styles.searchExamplesContainer}>
                        <Text style={styles.searchExamples}>
                            {t('search:examplesLabel', { defaultValue: 'Zum Beispiel' })}: {theme?.appSettings?.modules?.search?.roomSearchExamples?.join(' · ')}
                        </Text>
                    </View>
                }
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, themeStyles.appSafeAreaContainer]}>
            <AppbarComponent title={t('search:title')} {...props} />
            <TabView
                style={styles}
                navigationState={{ index: searchTabIndex, routes: searchTabRoutes }}
                renderScene={
                    ({ route, jumpTo }) =>
                        hasConnection
                          ? <View style={styles.containerInner}>
                                {
                                    _isRouteLoading(route)
                                        ? <View style={[styles.containerInner, styles.containerLoading]}>
                                        <Text>{t('search:inProgress')}</Text>
                                        <ActivityIndicator
                                            style={styles.activity}
                                            size="large"
                                            color={props.theme.colors.loadingIndicator}
                                        />
                                    </View>
                                    : !hasSearched
                                        ? <View style={[styles.containerInner, styles.containerLoading]}>
                                            <IconsOpenasist
                                                icon="search"
                                                size={48}
                                                color={colors.icon}
                                            />
                                            <Text style={styles.title}>
                                                {searchTabRoutes.find(tab => tab.key === route.key)?.title ?? t('search:title')}
                                            </Text>
                                            <Text style={styles.subtitle}>
                                                {t(`search:hints.${route.key}`, {
                                                    defaultValue: t('search:hints.all')
                                                })}
                                            </Text>
                                        </View>
                                        : <SearchResultsComponent type={route.key} {...props} />
                                }
                            </View>
                          : <View style={[styles.containerInner, styles.containerLoading]}>
                                <IconsOpenasist icon={"search"} size={48} color={props.theme.colors.loadingIndicator} />
                                <Text style={styles.title}>{t('search:noInternetTitle')}</Text>
                                <Text style={styles.subtitle}>{t('search:noInternetSubtitle')}</Text>
                            </View>

                }
                renderTabBar={_renderTabBar}
                onIndexChange={setSearchTabIndex}
            />
        </SafeAreaView>
    );

}

const mapStateToProps = state => {
    return {
        pluginComponent: state.pluginReducer.search.component,
        pluginStyles: state.pluginReducer.search.styles,
        searchTopic: state.stateReducer.searchTopic
    };
};

export default connect(mapStateToProps, null)(withTranslation()(withTheme(SearchView)));




