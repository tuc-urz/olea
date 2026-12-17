/**
 * Styles der Event-Karte.
 *
 * Die Komponente verwendet ausschließlich die hier definierten kontextspezifischen Schlüssel.
 * Jeder Schlüssel wird einer generischen Theme-Farbe (`background`, `text`, `subtitle`, ...) zugeordnet, die jedes App-Theme für den hellen und dunklen Modus definiert.
 * Ein Wechsel der Darstellung braucht dadurch keine zusätzliche Logik, und einzelne Farben der Karte lassen sich hier an einer Stelle ändern.
 *
 * @param {Object} theme - Aktives react-native-paper-Theme der App
 * @returns {Object} Style-Definitionen für `StyleSheet.create`
 */
export default function (theme) {
  return {
    // Kartencontainer, sieht aus wie die Karten der Stundenplan-Liste
    card: {
      marginLeft: theme.paddings.default,
      marginRight: theme.paddings.default,
      marginTop: 10,
      marginBottom: 10,
      backgroundColor: theme.colors.background,
      paddingVertical: theme.paddings.small,
      paddingHorizontal: theme.paddings.default,
      flex: 1,
      flexDirection: 'row',
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 1
      },
      shadowOpacity: 0.15,
      shadowRadius: 0.32,
      elevation: 3
    },
    // Zusätzlicher Innenabstand, wenn die vergrößerte Schrift aktiviert ist
    courseCard: {
      paddingLeft: 5
    },
    // Veranstaltungstyp und Uhrzeit, z. B. "Vortrag | 15:00 - 15:30"
    type: {
      fontSize: theme.fontSizes.l,
      color: theme.colors.subtitle
    },
    // Titel der Veranstaltung bei normaler und vergrößerter Schrift
    title: {
      fontSize: theme.fontSizes.xl,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.text
    },
    titleBigFont: {
      fontSize: theme.fontSizes.xl,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.text
    },
    // Veranstaltungsort, der bei vorhandener URL zusätzlich als Link dargestellt wird
    location: {
      fontSize: theme.fontSizes.subtitle,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.subtitle
    },
    locationLink: {
      textDecorationLine: 'underline',
      color: theme.colors.textAccent
    },
    // Beschreibung: äußerer Textblock und verschachtelter innerer Text
    description: {
      fontSize: theme.fontSizes.m,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.subtitle
    },
    descriptionText: {
      color: theme.colors.lecturerNameText
    },
    // Inhaltsbereich mit allen Texten der Karte
    otherCourseContainer: {
      padding: theme.paddings.xsmall,
      width: '100%',
      backgroundColor: 'transparent'
    },
    // Optionaler Stern zum Auswählen der Veranstaltung: Position und Icon-Farbe
    starPosition: {
      position: 'absolute',
      top: 10,
      right: 10
    },
    starIcon: {
      color: theme.colors.icon
    }
  }
}
