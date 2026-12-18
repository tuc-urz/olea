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

import {
  useState,
  useMemo,
  useEffect,
  useCallback
} from 'react'
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from 'react-native'

import { useTranslation } from 'react-i18next'
import {
  Appbar,
  useTheme
} from 'react-native-paper'
import {
  TabView,
  TabBar,
  SceneMap
} from 'react-native-tab-view'
import { useNavigation } from '@react-navigation/native'

import { DateTime } from 'luxon'

import EventContextProvider, { usePersonalEvents, usePersonalEventsCode, useEvents } from '../../context/context-event'
import AppbarComponent from '../../components/AppBar'
import IconsOpenasist from '../../libraries/icons-openasist'
import EventCodeInputComponent from '../../components/EventCodeInput'
import EventCardComponent from '../../components/EventCard';

import componentStyles from './styles'

/**
 * Liste von Veranstaltungskarten mit Lade- und Leerzustand.
 * @param {Object} props - Eigenschaften der Komponente
 * @param {Object[]|null|undefined} props.events - Anzuzeigende Veranstaltungen. Ist der Wert kein Array, werden die Veranstaltungen noch geladen.
 * @param {string} [props.emptyText] - Hinweis, wenn keine Veranstaltungen anzuzeigen sind
 */
function EventList ({ events, emptyText }) {
  const theme = useTheme()
  const { t } = useTranslation()

  const styles = useMemo(
    () => StyleSheet.create(componentStyles(theme)),
    [theme]
  )

  // Eigene Callback für die FlatList: renderItem erwartet eine Funktion, die für jede Zeile die Karte einer Veranstaltung liefert
  // Die FlatList ruft sie nur für sichtbare Zeilen auf, weil sie lange Listen virtualisiert
  // Die Funktion steht in der Komponente, weil sie die Übersetzungsfunktion t aus useTranslation für den Veranstaltungstyp braucht
  // useCallback übergibt bei jedem Rendern dieselbe Funktion, sonst müsste die FlatList alle sichtbaren Zeilen neu zeichnen
  // Neu erzeugt wird die Funktion nur, wenn sich t ändert, z. B. nach einem Sprachwechsel
  const renderEvent = useCallback(
    ({ item: event }) => {
      const startTime = DateTime.fromISO(event.begin).toLocaleString(DateTime.TIME_24_SIMPLE)
      const endTime = DateTime.fromISO(event.end).toLocaleString(DateTime.TIME_24_SIMPLE)

      return (
        <EventCardComponent
          type={event?.type ? t(`event:type:${event.type}`) : null}
          title={event?.title}
          location={event?.location}
          locationUrl={event?.locationUrl}
          description={event?.description}
          times={{ start: startTime, end: endTime }}
        />
      )
    },
    [t]
  )

  if (Array.isArray(events)) {
    // Veranstaltungen sind geladen und werden als Liste angezeigt
    return (
      <FlatList
        data={events}
        keyExtractor={(event, index) => String(event?.id ?? index)}
        renderItem={renderEvent}
        ListEmptyComponent={
          emptyText
            ? (
              <View style={styles.content}>
                <Text style={styles.emptyText}>{emptyText}</Text>
              </View>
              )
            : null
        }
      />
    )
  } else {
    // Veranstaltungen werden noch geladen oder konnten nicht abgerufen werden
    return (
      <View style={styles.content}>
        <Text style={styles.emptyText}>{t('canteen:notAvailable')}</Text>
        <ActivityIndicator style={styles.activity} size='large' color={styles.loadingIndicator.color} />
      </View>
    )
  }
}

/**
 * Tab "Weitere Veranstaltungen": alle Veranstaltungen, nach Startzeit sortiert.
 */
function AllEventList () {
  const [events, refreshEvents] = useEvents()
  const { t } = useTranslation()

  useEffect(
    () => {
      refreshEvents()
    },
    [refreshEvents]
  )

  return (
    <EventList
      events={events}
      emptyText={t('event:noEvents')}
    />
  )
}

/**
 * Tab "Meine Veranstaltungen": persönliche Veranstaltungen.
 */
function SelectedEventList () {
  const [personalEvents, refreshPersonalEvents] = usePersonalEvents()
  const { t } = useTranslation()

  useEffect(
    () => {
      refreshPersonalEvents()
    },
    [refreshPersonalEvents]
  )

  return (
    <EventList
      events={personalEvents}
      emptyText={t('event:noPersonalEvents')}
    />
  )
}

const TabViewScenes = SceneMap({
  all_events: AllEventList,
  personal_events: SelectedEventList
})

export default function EventsView (props) {
  const [personalEventsCode] = usePersonalEventsCode()
  const theme = useTheme()
  const { themeStyles } = theme;
  const { t } = useTranslation()
  const navigation = useNavigation()

  const [showCodeInput, setShowCodeInput] = useState(!personalEventsCode)
  const [tabIndex, setTabIndex] = useState(0)

  const tabRoutes = useMemo(
    () =>
      [
        {
          key: 'personal_events',
          title: t('event:tabs.selected'),
          accessibilityLabel: t('accessibility:event.selected')
        },
        {
          key: 'all_events',
          title: t('event:tabs.all'),
          accessibilityLabel: t('accessibility:event.all')
        }
      ],
    [t]
  )

  const styles = useMemo(
    () => StyleSheet.create(componentStyles(theme)),
    [theme]
  )

  // Zurück-Button in der App-Bar
  const leftAction = useMemo(
    () => (
      <Appbar.Action
        icon={props => <IconsOpenasist {...props} icon='back' color={styles.appbarIcon.color} />}
        onPress={() => {
          navigation.goBack()
        }}
      />
    ),
    [styles, navigation]
  )

  // Button in der App-Bar, der die Eingabe des Veranstaltungscodes ein- und ausblendet
  const rightAction = useMemo(
    () => (
      <Appbar.Action
        icon={showCodeInput ? 'table' : 'table-plus'}
        color={styles.appbarIcon.color}
        onPress={() => setShowCodeInput(showCodeInput => !showCodeInput)}
      />
    ),
    [showCodeInput, setShowCodeInput, styles]
  )

  const closeCodeInput = useCallback(
    () => setShowCodeInput(false),
    [setShowCodeInput]
  )

  const closeCodeInputAndShowPersonalEvents = useCallback(
    () => {
      setTabIndex(tabRoutes.findIndex(route => route.key === 'personal_events'))
      setShowCodeInput(false)
    },
    [tabRoutes, setShowCodeInput, setTabIndex]
  )

  return (
    <SafeAreaView style={[styles.container, themeStyles.appSafeAreaContainer]}>
      <View>
        <AppbarComponent
          {...props}
          title={t('menu:titles.event')}
          leftAction={leftAction}
          rightAction={rightAction}
        />
      </View>
      {
        showCodeInput
          ? (
            <EventCodeInputComponent
              {...props}
              onClose={closeCodeInput}
              onPersonalEventsImported={closeCodeInputAndShowPersonalEvents}
            />
            )
          : (
            <View style={themeStyles.container}>
              <TabView
                index={tabIndex}
                navigationState={{ index: tabIndex, routes: tabRoutes }}
                initialLayout={{ height: 0, width: Dimensions.get('window').width }}
                onIndexChange={setTabIndex}
                renderTabBar={props =>
                  <TabBar
                    {...props}
                    style={themeStyles.tabs}
                    labelStyle={themeStyles.tab}
                    activeColor={themeStyles.tabs.activeColor}
                    inactiveColor={themeStyles.tabs.inactiveColor}
                    indicatorStyle={themeStyles.tabIndicator}
                    tabStyle={{ paddingHorizontal: 20 }}
                  />}
                renderScene={TabViewScenes}
              />
            </View>
            )
      }
    </SafeAreaView>
  )
}

export function APIProvidetEventsView (props) {
  return (
    <EventContextProvider>
      <EventsView
        {...props}
      />
    </EventContextProvider>
  )
}
