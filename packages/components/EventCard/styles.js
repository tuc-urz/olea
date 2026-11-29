export default function (theme) {
  return {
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
    courseCard: {
      paddingLeft: 5
    },
    type: {
      fontSize: theme.fontSizes.l,
      color: theme.colors.subtitle
    },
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
    location: {
      fontSize: theme.fontSizes.subtitle,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.subtitle
    },
    locationLink: {
      textDecorationLine: 'underline',
      color: theme.colors.textAccent
    },
    description: {
      fontSize: theme.fontSizes.m,
      paddingTop: theme.paddings.xsmall,
      color: theme.colors.subtitle
    },
    descriptionText: {
      color: theme.colors.lecturerNameText
    },
    otherCourseContainer: {
      padding: theme.paddings.xsmall,
      width: '100%',
      backgroundColor: 'transparent'
    },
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
