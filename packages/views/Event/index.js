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
  Keyboard,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from 'react-native'

import { useTranslation } from 'react-i18next'
import {
  Appbar,
  Searchbar,
  useTheme
} from 'react-native-paper'
import {
  TabView,
  TabBar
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
 * Normalisiert einen Text für die Suche: Kleinschreibung und ohne diakritische Zeichen,
 * damit z. B. "horsaal" auch "Hörsaal" und "cafe" auch "Café" findet.
 * @param {*} value - Zu normalisierender Wert
 * @returns {string} Normalisierter Text, leer für nicht vorhandene Werte
 */
function normalizeSearchText (value) {
  // null/undefined als leeren Text behandeln, andere Werte in Text umwandeln
  return String(value ?? '')
    // Groß-/Kleinschreibung angleichen: "Hörsaal" -> "hörsaal"
    .toLowerCase()
    // Normalisieren des Suchstrings: Zeichen mit Akzent in Grundbuchstabe + Akzentzeichen zerlegen ("ö" -> "o" + Trema)
    // N: Normalization – Unicode-Normalisierung, damit gleich aussehende Zeichen auch gleich gespeichert sind
    // F: Form – eine der vier festgelegten Unicode-Normalformen (NFC, NFD, NFKC, NFKD)
    // D: Decomposition – kanonische Zerlegung statt Zusammensetzung (C: Composition)
    .normalize('NFD')
    // abgetrennte Akzentzeichen (Unicode-Block "Combining Diacritical Marks") entfernen: "hörsaal" -> "horsaal"
    .replace(/[\u0300-\u036f]/g, '')
}

/**
 * Filtert Veranstaltungen anhand eines Suchbegriffs.
 * Durchsucht werden Titel, Beschreibung, Ort und der übersetzte Veranstaltungstyp.
 * Besteht der Suchbegriff aus mehreren Wörtern, muss jedes Wort vorkommen.
 * @param {Object[]|null|undefined} events - Zu filternde Veranstaltungen
 * @param {string} query - Suchbegriff
 * @param {function} t - Übersetzungsfunktion für den Veranstaltungstyp
 * @returns {Object[]|null|undefined} Gefilterte Veranstaltungen, unverändert wenn kein Suchbegriff gesetzt ist
 */
function filterEvents (events, query, t) {
  // Suchbegriff normalisieren (Kleinschreibung, ohne Akzente) und in einzelne Suchwörter zerlegen
  const terms = normalizeSearchText(query)
    // an Leerraum (Leerzeichen, Tabs, Zeilenumbrüche) in Wörter trennen
    .split(/\s+/)
    // leere Einträge entfernen, z. B. durch führende, abschließende oder doppelte Leerzeichen
    .filter(Boolean)

  if (Array.isArray(events) && terms.length > 0) {
    // Nur Veranstaltungen behalten, in denen jedes Suchwort vorkommt
    return events.filter(event => {
      const haystack = normalizeSearchText(
        [
          event?.title,
          event?.description,
          event?.location,
          event?.type ? t(`event:type:${event.type}`) : null
        ].join(' ')
      )
      // Treffer, wenn jedes Suchwort im Suchtext der Veranstaltung vorkommt
      // every: true nur, wenn die Bedingung für alle Suchwörter gilt (UND-Verknüpfung)
      // includes: true, wenn das Suchwort als Teilstring im Suchtext steht, z. B. "vor" in "vortrag"
      return terms.every(term => haystack.includes(term))
    })
  } else {
    // Ohne Veranstaltungsliste (wird noch geladen) oder ohne Suchbegriff unverändert zurückgeben
    return events
  }
}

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
        // Tipps auf Elemente der Liste wirken auch bei geöffneter Tastatur, z. B. auf den Link zum Veranstaltungsort
        // handled: Die Tastatur bleibt offen, wenn ein antippbares Element den Tipp verarbeitet. Sonst schließt sie sich.
        keyboardShouldPersistTaps='handled'
        // Die Tastatur schließt sich, sobald die Liste mit dem Finger gezogen wird
        // on-drag: Schließen beim Beginn der Ziehbewegung (unterstützt von iOS und Android)
        keyboardDismissMode='on-drag'
        // Zusätzliche Absicherung: Tastatur beim Beginn des Scrollens explizit schließen
        onScrollBeginDrag={Keyboard.dismiss}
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
 * Tab "Weitere Veranstaltungen": alle Veranstaltungen, nach Startzeit sortiert und nach dem Suchbegriff gefiltert.
 * @param {Object} props - Eigenschaften der Komponente
 * @param {string} props.query - Aktueller Suchbegriff
 */
function AllEventList ({ query }) {
  const [events, refreshEvents] = useEvents()
  const { t } = useTranslation()

  // Veranstaltungen neu vom Server laden, sobald die Liste angezeigt wird, damit keine veralteten gespeicherten Daten zu sehen sind
  // refreshEvents ist im EventContext per useCallback stabil und ändert sich nur mit dem API-Client, deshalb läuft der Effekt praktisch nur einmal
  useEffect(
    () => {
      refreshEvents()
    },
    [refreshEvents]
  )

  const filteredEvents = useMemo(
    () => filterEvents(events, query, t),
    [events, query, t]
  )

  return (
    <EventList
      events={filteredEvents}
      emptyText={
        query?.trim()
          ? t('event:search.noResults', { query: query.trim() })
          : t('event:noEvents')
      }
    />
  )
}

/**
 * Tab "Meine Veranstaltungen": persönliche Veranstaltungen, nach dem Suchbegriff gefiltert.
 * @param {Object} props - Eigenschaften der Komponente
 * @param {string} props.query - Aktueller Suchbegriff
 */
function SelectedEventList ({ query }) {
  const [personalEvents, refreshPersonalEvents] = usePersonalEvents()
  const { t } = useTranslation()

  useEffect(
    () => {
      refreshPersonalEvents()
    },
    [refreshPersonalEvents]
  )

  const filteredEvents = useMemo(
    () => filterEvents(personalEvents, query, t),
    [personalEvents, query, t]
  )

  return (
    <EventList
      events={filteredEvents}
      emptyText={
        query?.trim()
          ? t('event:search.noResults', { query: query.trim() })
          : t('event:noPersonalEvents')
      }
    />
  )
}

export default function EventsView (props) {
  const [personalEventsCode] = usePersonalEventsCode()
  const theme = useTheme()
  const { themeStyles } = theme;
  const { t } = useTranslation()
  const navigation = useNavigation()

  const [showCodeInput, setShowCodeInput] = useState(!personalEventsCode)
  const [tabIndex, setTabIndex] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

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

  // Rendert den Inhalt des jeweiligen Event-Tabs und reicht dabei den aktuellen Suchbegriff weiter
  const renderEventTabScene = useCallback(
    ({ route }) => {
      switch (route.key) {
        case 'personal_events':
          return <SelectedEventList query={searchQuery} />
        case 'all_events':
          return <AllEventList query={searchQuery} />
        default:
          return null
      }
    },
    [searchQuery]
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
              <Searchbar
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={Keyboard.dismiss}
                returnKeyType='search'
                icon={props => <IconsOpenasist {...props} icon='search' color={styles.searchBarIcon.color} />}
                style={styles.searchBar}
                inputStyle={styles.searchBarInput}
                placeholder={t('event:search.placeholder')}
                placeholderTextColor={styles.searchBarPlaceholder.color}
                clearAccessibilityLabel={t('accessibility:search:searchBarClearButton')}
                // nur Android: Farbe des Cursors und der Auswahlmarker. Unter iOS gibt es diese Props nicht, sie werden ignoriert.
                cursorColor={styles.searchBarAccent.color}
                selectionHandleColor={styles.searchBarAccent.color}
                // Plattformunterscheidung, weil selectionColor auf iOS und Android unterschiedlich wirkt:
                // iOS: selectionColor färbt Cursor, Auswahlmarker und markierten Text gemeinsam, weil cursorColor und selectionHandleColor dort fehlen.
                // Ergebnis unter iOS: Cursor und Auswahl erscheinen in der Akzentfarbe der Suche, so wie unter Android.
                // Android: Cursor und Auswahlmarker kommen bereits aus den beiden Props oben, selectionColor färbt nur den Hintergrund des markierten Texts.
                // Ergebnis unter Android: Markierter Text wird in der Primärfarbe des Themes hinterlegt, wie in der Suchansicht der App.
                selectionColor={Platform.OS === 'ios' ? styles.searchBarAccent.color : theme.colors.primary}
              />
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
                renderScene={renderEventTabScene}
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
