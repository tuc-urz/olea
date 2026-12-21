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

import { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
    Linking,
    Text
} from 'react-native';

import { useTranslation } from 'react-i18next';
import {
    Headline,
    Paragraph,
    TextInput,
    useTheme,
} from 'react-native-paper';

import {
    usePersonalEvents,
    usePersonalEventsCode,
} from '../../context/context-event';

import componentStyles from './styles';

/**
 * Programmseite des Tags der offenen Tür an der TU Chemnitz.
 * Sie wird über den Link im Hinweistext geöffnet, solange noch keine Programm-ID hinterlegt ist.
 */
const TucDayProgramUrl = 'https://www.tu-chemnitz.de/tu/veranstaltungen/tuctag/programm.html';

/**
 * Eingabe der Programm-ID für den Tag der offenen Tür.
 *
 * Erste Ansicht des Event-Moduls, solange noch keine Programm-ID hinterlegt ist.
 * Mit einer gültigen 8-stelligen ID werden die persönlichen Veranstaltungen importiert, alternativ kann ohne ID fortgefahren werden.
 * Alle Farben kommen aus den kontextspezifischen Schlüsseln in `./styles.js`, dadurch folgt die Ansicht dem aktiven hellen oder dunklen Theme.
 *
 * @param {Object} props - Eigenschaften der Komponente
 * @param {function(): void} [props.onClose] - Wird aufgerufen, wenn ohne Programm-ID fortgefahren wird
 * @param {function(): void} [props.onPersonalEventsImported] - Wird aufgerufen, nachdem die persönlichen Veranstaltungen importiert wurden
 */
export default function EventCodeInputComponent({ onClose, onPersonalEventsImported }) {
    const theme = useTheme();
    const { t } = useTranslation();

    const [, refreshPersonalEvents] = usePersonalEvents();
    const [personalEventsCode, setPersonalEventsCode] = usePersonalEventsCode();
    const [personalEventsImportedImporting, setPersonalEventsImportedImporting] = useState(false);
    const [personalEventsCodeInput, setPersonalEventsCodeInput] = useState(personalEventsCode ? personalEventsCode : '');

    const styles = useMemo(
        () => StyleSheet.create(componentStyles(theme)),
        [theme]
    )

    const handleImportButtonPressed = () => {
        setPersonalEventsImportedImporting(true);

        if (personalEventsCodeInput.length < 8) {
            alert(t('eventCode:codeShortError'));
            setPersonalEventsImportedImporting(false);
        } else if (personalEventsCodeInput.length > 8) {
            alert(t('eventCode:codeLongError'));
            setPersonalEventsImportedImporting(false);
        } else {
            setPersonalEventsCode(personalEventsCodeInput);
            refreshPersonalEvents()
                .then(() => setPersonalEventsImportedImporting(false))
                .then(() => onPersonalEventsImported?.());
        }
    }

    return (
        <ScrollView style={styles.container}>
            <KeyboardAvoidingView behavior={"padding"} >
                <View style={styles.paragraph}>
                    <Text style={styles.paragraphText} selectable={true} dataDetectorType={'link'}>
                        {/* Der gespeicherte Code entscheidet über den Text, damit er beim Tippen nicht wechselt */}
                        {
                            personalEventsCode
                                ? t('eventCode:inputEventCode')
                                : <Text style={styles.paragraphText} selectable={true} dataDetectorType={'link'}>
                                    {t('eventCode:notImportedYet')}
                                    <Text style={styles.linkText} selectable={true} dataDetectorType={'link'} onPress={() => Linking.openURL(TucDayProgramUrl)}>
                                        {t('eventCode:tucDayLinkText')}
                                    </Text>
                                </Text>
                        }
                    </Text>
                </View>
                <View style={styles.importTextInput}>
                    {/* Farben des Eingabefelds kommen aus den Style-Schlüsseln codeInputActive, codeInputPlaceholder und codeInputSelection */}
                    <TextInput
                        theme={{ colors: { primary: styles.codeInputActive.color, placeholder: styles.codeInputPlaceholder.color } }}
                        style={styles.paragraphText}
                        maxLength={8}
                        selectionColor={styles.codeInputSelection.color}
                        label={t('eventCode:inputPlaceholder')}
                        value={personalEventsCodeInput}
                        onChangeText={text => setPersonalEventsCodeInput(text.trim())}
                    />
                </View>

                <View style={styles.container}>
                    <TouchableOpacity
                        style={styles.importButton}
                        onPress={handleImportButtonPressed}
                    >
                        <Headline style={styles.importButtonLabel}>
                            {t('eventCode:importButton')}
                        </Headline>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.continueWithoutCodeButton}
                        onPress={() => onClose?.()}>
                        <Headline style={styles.continueWithoutCodeButtonLabel}>{t('eventCode:continueWithoutCodeButton')}</Headline>
                    </TouchableOpacity>
                </View>


                {
                    personalEventsImportedImporting
                        ? <ActivityIndicator style={styles.activity} size="large" color={styles.loadingIndicator.color} />
                        : null
                }
                {
                    personalEventsImportedImporting
                        ? <View style={styles.paragraph}><Paragraph>{t('timetable:importInProgress', '')}</Paragraph></View>
                        : null
                }
            </KeyboardAvoidingView>
        </ScrollView>
    );
}