/**
 * Styles der Eingabe der Programm-ID im Event-Modul.
 *
 * Die Komponente verwendet nur kontextspezifische Schlüssel, die Zuordnung zu den generischen Theme-Farben passiert hier.
 * Da jedes App-Theme diese Farben für den hellen und dunklen Modus definiert, folgt die Ansicht ohne zusätzliche Logik der aktiven Darstellung.
 *
 * @param {Object} theme - Aktives react-native-paper-Theme der App
 * @returns {Object} Style-Definitionen für `StyleSheet.create`
 */
export default function(theme) {
    return {
        selectOption: {
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between'
        },
        listItemTitle: {
            fontSize: theme.fontSizes.l
        },
        listItemDescription: {
            fontSize: theme.fontSizes.m,
            color: theme.colors.textLighter
        },
        buttonLabel: {
            fontSize: theme.fontSizes.m,
            color: theme.colors.text,
        },
        dialogTitle: {
            fontSize: theme.fontSizes.l,
            lineHeight: theme.lineHeights.xxl
        },
        dialogContent: {
            fontSize: theme.fontSizes.m,
            color: theme.colors.text,
        },
        listItems: {
            flex: 1,

        },
        container: {
            flex: 1,
            backgroundColor: theme.colors.contentBackground,
          },
        paragraph: {
            paddingTop: theme.paddings.default,
            paddingLeft: theme.paddings.default,
            paddingRight: theme.paddings.default
          },
          // Einleitungstext und Text im Eingabefeld
          paragraphText: {
              fontSize: theme.fontSizes.l,
              lineHeight: theme.lineHeights.l,
              color: theme.colors.text
          },
          // Link zur Seite, auf der die Programm-ID erstellt werden kann
          linkText: {
              fontSize: theme.fontSizes.l,
              lineHeight: theme.lineHeights.l,
              textDecorationLine: 'underline',
              color: theme.colors.textAccent
          },
          importButtonLabel: {
            color: theme.colors.messages.noticeText,
            ...theme.fonts.medium,
            fontSize: theme.fontSizes.xl,
            lineHeight: theme.lineHeights.l,
            marginLeft: theme.paddings.small
          },
          // Beschriftung des Buttons "Ohne Programm-ID fortfahren" in Akzentfarbe, damit sie in beiden Modi lesbar ist
          continueWithoutCodeButtonLabel:{
            color: theme.colors.textAccent,
            ...theme.fonts.medium,
            fontSize: theme.fontSizes.xl,
            lineHeight: theme.lineHeights.l,
            marginLeft: theme.paddings.small
          },
          importTextInput:{
            paddingLeft: theme.paddings.default,
            paddingRight: theme.paddings.default
          },
          // Farben des Eingabefelds: aktiver Zustand, Platzhalter und Textauswahl
          codeInputActive: {
            color: theme.colors.textInput
          },
          codeInputPlaceholder: {
            color: theme.colors.textLighter
          },
          codeInputSelection: {
            color: theme.colors.textInputSelection
          },
          // Farbe des Ladeindikators während des Imports
          loadingIndicator: {
            color: theme.colors.loadingIndicator
          },
          orText:{
            fontSize: theme.fontSizes.l,
            lineHeight: theme.lineHeights.xxl,
            textAlign: "center"
          },
          importButton:{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 10,
            marginLeft: 20,
            marginRight: 20,
            padding: theme.paddings.small,
            flex: 1,
            backgroundColor: theme.colors.primary,
            borderBottomRightRadius: 10,
            borderBottomLeftRadius: 10,
            borderTopRightRadius: 10,
            borderTopLeftRadius: 10
          },
          // Umrandeter Button "Ohne Programm-ID fortfahren", der Rahmen nutzt dieselbe Akzentfarbe wie die Beschriftung
          continueWithoutCodeButton:{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 10,
            marginLeft: 20,
            marginRight: 20,
            padding: theme.paddings.small,
            flex: 1,
            borderColor: theme.colors.textAccent,
            borderWidth: 1,
            borderBottomRightRadius: 10,
            borderBottomLeftRadius: 10,
            borderTopRightRadius: 10,
            borderTopLeftRadius: 10
          }

    }
}
