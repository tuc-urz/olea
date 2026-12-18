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
} from 'react'

import {
  StyleSheet,
  SafeAreaView,
  View,
  ActivityIndicator,
  Platform
} from 'react-native'
import { connect } from 'react-redux'
import { Searchbar, Text, withTheme } from 'react-native-paper'
import { TabView, TabBar } from 'react-native-tab-view'
import { withTranslation } from 'react-i18next'

import NetInfo from '@react-native-community/netinfo'

import { SearchService } from '../../libraries/core'
import { store } from '../../libraries/core/redux/store'
import { onUpdateSearchTopic } from '../../libraries/core/redux/actions/state'

import componentStyles from './styles'
import IconsOpenasist from '../../libraries/icons-openasist'
import AppbarComponent from '../../components/AppBar'
import SearchResultsComponent from '../../components/SearchResults'

/**
 * Displays a category-based search interface for the enabled search modules.
 *
 * Search input and loading states are managed locally, while the submitted
 * search term and results are stored in Redux. This allows results to remain
 * available when switching categories or opening result details.
 *
 * Categories not included in the initial search are loaded on demand.
 * Temporary search data is cleared when the search screen is unmounted.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.theme - Theme and application-specific search settings.
 * @param {Function} props.t - Translation function.
 * @param {string} props.searchTopic - Previously submitted search term from Redux.
 * @returns {React.ReactElement} Search screen.
 */
function SearchView (props) {
  const [searchTabIndex, setSearchTabIndex] = useState(0)
  const [hasConnection, setHasConnection] = useState(true)

  // Tracks the initial search independently of subsequent category requests.
  const [inProgress, setInProgress] = useState(false)

  // Keep the editable input separate from the submitted search term in Redux.
  const [searchString, setSearchString] = useState(props.searchTopic ? props.searchTopic : '')

  // Distinguish an untouched search from a completed search without results.
  const [hasSearched, setHasSearched] = useState(false)

  // Track requested categories across renders without triggering additional renders.
  // This prevents duplicate API requests when switching between search tabs.
  const requestedCategoriesRef = useRef([])

  // Track pending category requests separately to update their loading indicators.
  const [loadingCategories, setLoadingCategories] = useState([])

  // Clear temporary search data on unmount rather than on every focus change.
  // Switching tabs or opening result details should not discard the active search.
  // Clearing the results also invalidates pending API responses, preventing
  // outdated results from reappearing when the search screen is opened again.
  useEffect(() => {
    return () => {
      store.dispatch(onUpdateSearchTopic(''))
      new SearchService().clearSearchResults()
    }
  }, [])

  const { theme, theme: { themeStyles, colors }, t } = props

  // University-specific settings determine which search categories are available.
  // Fall back to the default categories if no configuration is provided.
  const activeSearchCategories = props?.theme?.appSettings?.modules?.search?.activeCategories ?? SearchService.categories

  const searchTabRoutes = useMemo(
    () => [
      { key: 'all', title: t('search:tabs.all') },
      ...activeSearchCategories.map(activeSearchCategory => ({
        key: activeSearchCategory,
        title: t(`search:tabs.${activeSearchCategory}`)
      }))
    ],
    [activeSearchCategories, t]
  )

  const activeSearchCategory = searchTabRoutes[searchTabIndex]?.key ?? 'all'

  useEffect(
    () => NetInfo.addEventListener(state => setHasConnection(state.isInternetReachable && state.isConnected)),
    [NetInfo]
  )

  const styles = useMemo(
    () => StyleSheet.create(componentStyles(theme)),
    [theme]
  )

  /**
   * Clears the current search while preserving the selected category.
   *
   * Both local UI state and Redux search data must be cleared to keep
   * the search input, category loading indicators and results consistent.
   * Pending API responses are invalidated so they cannot restore cleared results.
   */
  const _clearSearch = () => {
    setSearchString('')
    setInProgress(false)
    setHasSearched(false)
    requestedCategoriesRef.current = []
    setLoadingCategories([])
    store.dispatch(onUpdateSearchTopic(''))
    new SearchService().clearSearchResults()
  }

  const _onPressButton = () => {
    // Avoid invalid API requests for whitespace-only search terms.
    if (searchString.trim().length > 0) {
      _executeSearch()
    } else {
      _clearSearch()
    }
  }

  /**
   * Starts a new search using the currently selected category.
   *
   * The "all" tab requests every enabled category, while individual tabs
   * initially request only their own category to avoid unnecessary API calls.
   *
   * The submitted search term is stored in Redux so that additional
   * categories can be loaded later using the same term, even if the user
   * has already edited the search input.
   *
   * Previously requested categories and loading states are reset because
   * they belong to the preceding search.
   */
  const _executeSearch = () => {
    const includedSearches = props.theme.appSettings.modules.search.activeCategories
    const searchService = new SearchService()

    // Record the categories requested by this search.
    requestedCategoriesRef.current = searchTabIndex > 0
      ? [searchTabRoutes[searchTabIndex].key]
      : [...includedSearches]

    setLoadingCategories([])

    store.dispatch(onUpdateSearchTopic(searchString))
    setHasSearched(false)
    setInProgress(true)

    if (searchTabIndex > 0 && searchTabRoutes.length > 0) {
      searchService.searchByType(
        searchTabRoutes[searchTabIndex]?.key,
        searchString,
        () => {
          setInProgress(false)
          setHasSearched(true)
        })
    } else {
      searchService.searchAll(searchString, () => {
        setInProgress(false)
        setHasSearched(true)
      }, includedSearches)
    }
  }

  // Load missing categories on demand after the initial search has completed.
  // The "all" tab requires results from every enabled category, while an
  // individual tab only requires results from its own category.
  //
  // Use the submitted search term from Redux rather than the editable input
  // to keep all category results associated with the same search.
  //
  // Previously loaded results are preserved, and categories already requested
  // are excluded to avoid redundant API calls.
  useEffect(() => {
    if (!hasSearched || !props.searchTopic) {
      return
    }

    const activeRoute = searchTabRoutes[searchTabIndex]?.key

    const requiredCategories = activeRoute === 'all'
      ? activeSearchCategories
      : [activeRoute]

    const missingCategories = requiredCategories.filter(
      category =>
        SearchService.categories.includes(category) &&
                !requestedCategoriesRef.current.includes(category)
    )

    if (missingCategories.length === 0) {
      return
    }

    // Mark requests before starting them to avoid duplicate API calls.
    requestedCategoriesRef.current = [
      ...requestedCategoriesRef.current,
      ...missingCategories
    ]

    setLoadingCategories(previous => [
      ...previous,
      ...missingCategories
    ])

    const searchService = new SearchService()

    missingCategories.forEach(category => {
      searchService.searchCategory(
        category,
        props.searchTopic,
        () => {
          setLoadingCategories(previous =>
            previous.filter(item => item !== category)
          )
        }
      )
    })
  }, [
    hasSearched,
    searchTabIndex,
    props.searchTopic,
    activeSearchCategories,
    searchTabRoutes
  ])

  /**
   * Determines whether a search tab should display a loading indicator.
   *
   * During the initial search, all tabs display a loading indicator.
   * Afterwards, a tab remains in a loading state while any required
   * category is still pending or has not yet been requested.
   *
   * The "all" tab depends on every enabled search category.
   *
   * @param {{key: string}} route - Search tab route with its category key.
   * @returns {boolean} Whether the tab is waiting for search results.
   */
  const _isRouteLoading = (route) => {
    if (inProgress) {
      return true
    }

    const categories = route.key === 'all'
      ? activeSearchCategories
      : [route.key]

    return hasSearched && categories.some(category =>
      loadingCategories.includes(category) ||
            !requestedCategoriesRef.current.includes(category)
    )
  }

  /**
   * Renders the category tabs, search input and optional room search examples.
   *
   * Placeholders depend on the selected category. University-specific room
   * examples are displayed only before a room search has been started and
   * while the search input is empty.
   *
   * @param {Object} props - Tab bar properties supplied by react-native-tab-view.
   * @returns {React.ReactElement} Search controls.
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
              _clearSearch()
            } else {
              setSearchString(text)
            }
          }}
          icon={props => <IconsOpenasist {...props} icon='search' color={colors.icon} />}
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
                      </View>}
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.container, themeStyles.appSafeAreaContainer]}>
      <AppbarComponent title={t('search:title')} {...props} />
      <TabView
        style={styles}
        navigationState={{ index: searchTabIndex, routes: searchTabRoutes }}
        renderScene={
          ({ route, jumpTo }) =>
            hasConnection
              ? (
                <View style={styles.containerInner}>
                  {
                    _isRouteLoading(route)
                      ? (
                        <View style={[styles.containerInner, styles.containerLoading]}>
                          <Text>{t('search:inProgress')}</Text>
                          <ActivityIndicator
                            style={styles.activity}
                            size='large'
                            color={props.theme.colors.loadingIndicator}
                          />
                        </View>
                        )
                      : !hasSearched
                          ? (
                            <View style={[styles.containerInner, styles.containerLoading]}>
                              <IconsOpenasist
                                icon='search'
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
                            )
                          : <SearchResultsComponent type={route.key} {...props} />
                  }
                </View>
                )
              : (
                <View style={[styles.containerInner, styles.containerLoading]}>
                  <IconsOpenasist icon='search' size={48} color={props.theme.colors.loadingIndicator} />
                  <Text style={styles.title}>{t('search:noInternetTitle')}</Text>
                  <Text style={styles.subtitle}>{t('search:noInternetSubtitle')}</Text>
                </View>
                )
        }
        renderTabBar={_renderTabBar}
        onIndexChange={setSearchTabIndex}
      />
    </SafeAreaView>
  )
}

const mapStateToProps = state => {
  return {
    pluginComponent: state.pluginReducer.search.component,
    pluginStyles: state.pluginReducer.search.styles,
    searchTopic: state.stateReducer.searchTopic
  }
}

export default connect(mapStateToProps, null)(withTranslation()(withTheme(SearchView)))
