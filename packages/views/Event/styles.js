export default function(theme) {
    return {
      activity: {
        padding: 20
      },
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
      loadingIndicator: {
        color: theme.colors.loadingIndicator
      },
      timeslotChevron: {
        color: theme.colors.icon
      },
      timeslotHeader: {
        backgroundColor: theme.colors.surface ?? theme.colors.background
      },
      timeslotIcon: {
        color: theme.colors.icon
      },
      timeslotTitle: {
        fontSize: theme.fontSizes.l,
        ...theme.fonts.light,
        marginTop: 10,
        marginBottom: 10,
        color: theme.colors.text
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
