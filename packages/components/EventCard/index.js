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

import { useState, useMemo } from 'react'
import { StyleSheet, View, TouchableOpacity, Pressable, Linking, Alert } from 'react-native'

import { useTheme, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { useIncreaseFontSize } from '../../libraries/core';
import IconsOpenasist from '../../libraries/icons-openasist'

import componentStyles from './styles'

/**
 * Karte für eine einzelne Veranstaltung, z. B. vom Tag der offenen Tür.
 *
 * Wird von der Event-Ansicht in beiden Tabs ("Meine Veranstaltungen" und "Weitere Veranstaltungen") verwendet.
 * Alle Farben kommen aus den kontextspezifischen Schlüsseln in `./styles.js`, dadurch folgt die Karte dem aktiven hellen oder dunklen Theme.
 *
 * @param {Object} props - Eigenschaften der Komponente
 * @param {{start: string, end: string}} [props.times] - Formatierte Start- und Endzeit
 * @param {string} [props.type] - Übersetzter Veranstaltungstyp, z. B. "Vortrag"
 * @param {string} [props.title] - Titel der Veranstaltung
 * @param {string} [props.location] - Ort, der unter der Beschreibung angezeigt wird
 * @param {string} [props.locationUrl] - Optionale URL, über die der Ort antippbar wird
 * @param {string} [props.description] - Beschreibung der Veranstaltung
 * @param {boolean} [props.starrable] - Zeigt einen Stern zum Auswählen der Veranstaltung
 * @param {function(boolean): void} [props.onSelectionChange] - Wird beim Antippen des Sterns mit dem neuen Auswahlzustand aufgerufen
 */
export default function EventCardComponent (props) {
  const componentName = EventCardComponent.name
  const theme = useTheme();
  // Barrierefreiheits-Einstellung "Schrift vergrößern" aus dem Redux-Store
  const isBigFont = useIncreaseFontSize();
  const { t } = useTranslation();

  const {
    times,
    type,
    title,
    location,
    locationUrl,
    description,
    starrable,
    onSelectionChange
  } = props

  // Lokaler Auswahlzustand des Sterns, Änderungen werden der Elternkomponente über onSelectionChange mitgeteilt
  const [isSelected, setIsSelected] = useState(false)

  // Styles neu erzeugen, sobald sich das Theme ändert, z. B. beim Wechsel in den Dunkelmodus
  const styles = useMemo(() => StyleSheet.create(componentStyles(theme)), [theme])

  const handleSelectionChange = () => {
    const nextIsSelected = !isSelected
    setIsSelected(nextIsSelected)
    onSelectionChange?.(nextIsSelected)
  }

  const titleStyle = isBigFont ? styles.titleBigFont : styles.title

  return (
    <View style={[styles.card, isBigFont ? styles.courseCard : null, { elevation: 0 }]}>
      <View style={styles.otherCourseContainer}>
        {type || times
          ? (
            <Text style={styles.type}>
              {type ? <Text style={{ fontWeight: 'bold' }}>{type}</Text> : null}

              {type && times ? ' | ' : null}

              {times ? `${times?.start} - ${times?.end} ` : null}
            </Text>
            )
          : null}

        {title ? <Text style={titleStyle}>{title}</Text> : null}

        {description
          ? (
            <Text style={styles.description}>
              <Text style={styles.descriptionText}>{description}</Text>
            </Text>
            )
          : null}

        {/* Der Ort ist nur antippbar, wenn eine URL vorhanden ist */}
        {location
          ? (
            <Pressable
              onPress={
              locationUrl
                ? () =>
                    Linking.openURL(locationUrl).catch((reason) => {
                      console.debug(componentName, ':', 'can`t open link', ':', reason)
                      // Nutzer informieren, dass der Link nicht geöffnet werden konnte, z. B. weil keine passende App vorhanden ist
                      Alert.alert(
                        t('event:locationLinkAlert:title'),
                        t('event:locationLinkAlert:message', { link: locationUrl }),
                        [
                          { text: t('event:locationLinkAlert:okButton'), style: 'default', isPreferred: true }
                        ]
                      );
                    })
                : null
            }
            >
              <Text style={[styles.location, locationUrl ? styles.locationLink : null]}>
                {location}
              </Text>
            </Pressable>
            )
          : null}
      </View>

      {starrable
        ? (
          <View style={styles.starPosition}>
            <TouchableOpacity onPress={handleSelectionChange}>
              <IconsOpenasist
                icon={isSelected ? 'star-selected' : 'star'}
                size={25}
                color={styles.starIcon.color}
              />
            </TouchableOpacity>
          </View>
          )
        : null}
    </View>
  )
}
