/**
 * Styles der Event-Ansicht (Tag der offenen Tür).
 *
 * Die Ansicht verwendet nur kontextspezifische Schlüssel, die Zuordnung zu den generischen Theme-Farben passiert hier.
 * Da jedes App-Theme diese Farben für den hellen und dunklen Modus definiert, folgt die Ansicht ohne zusätzliche Logik der aktiven Darstellung.
 *
 * @param {Object} theme - Aktives react-native-paper-Theme der App
 * @returns {Object} Style-Definitionen für `StyleSheet.create`
 */
export default function(theme) {
    return {
      activity: {
        padding: 20
      },
      // Farbe des Zurück- und des Import-Icons in der App-Bar
      appbarIcon: {
        color: theme.colors.appbarIconColor ?? theme.colors.primaryText
      },
      arrowIcon: {
        marginStart: 'auto',
        marginEnd: 10,
      },
      companyCity:{
        fontSize: theme.fontSizes.s,
        paddingTop: theme.paddings.xsmall,
        color: theme.colors.secondaryText
      },
      container: {
          flex: 1,
          backgroundColor: theme.colors.background,
      },
      containerErrorMsg: {
        flex: 1,
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
        margin: theme.paddings.default,
      },
      content: {
        backgroundColor: theme.colors.background,
        flex: 1,
        padding: "2%",
      },
      date:{
        fontSize: theme.fontSizes.s,
        paddingTop: theme.paddings.xsmall
      },
      // Hinweistexte, wenn keine Veranstaltungen vorhanden sind oder noch geladen wird
      emptyText: {
        color: theme.colors.text
      },
      header: {
        backgroundColor: theme.colors.background,
        padding: 10,
        flexDirection: "row",
        justifyContent: 'flex-start',
        alignItems: 'center',
      },
      innerContainer: {
        padding: 40,
        marginTop: 200
      },
      // Farbe des Ladeindikators, während Veranstaltungen geladen werden
      loadingIndicator: {
        color: theme.colors.loadingIndicator
      },
      // Suchleiste oberhalb der Tabs
      searchBar: {
        borderRadius: 0,
        height: 50,
        paddingHorizontal: theme.paddings.small,
        shadowOpacity: 0.0,
        elevation: 0,
        backgroundColor: theme.colors.surface ?? theme.colors.background,
        borderBottomColor: theme.colors.accent,
        borderBottomWidth: 1
      },
      searchBarAccent: {
        color: theme.colors.searchAccent ?? theme.colors.primary
      },
      searchBarIcon: {
        color: theme.colors.icon
      },
      searchBarInput: {
        fontSize: theme.fontSizes.l,
        minHeight: 0,
        color: theme.colors.text
      },
      searchBarPlaceholder: {
        color: theme.colors.textLighter
      },
      title:{
        fontSize: theme.fontSizes.xxl,
        color: theme.colors.jobsTitleColor
      },
      titleNoJobs:{
        fontSize: theme.fontSizes.xxl,
        color: theme.colors.jobsTitleColor,
        textAlign: 'center',
        marginBottom: theme.paddings.default
      },
    }
};
