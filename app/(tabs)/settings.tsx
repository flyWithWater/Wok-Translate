import * as Linking from "expo-linking";
import React from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useT } from "../../src/i18n";
import { useSettings } from "../../src/store/settings";
import { useTheme } from "../../src/theme/useTheme";
import RadioGroup from "../../src/ui/components/RadioGroup";
import SettingsRow from "../../src/ui/components/SettingsRow";

export default function SettingsTab() {
  const { settings, setLanguage, setMeasurementSystem, setTheme } =
    useSettings();
  const t = useT();
  const { colors } = useTheme();

  const pkg = require("../../package.json");
  const version = pkg?.version ?? "0.0.0";

  const handlePrivacyPress = () => {
    Linking.openURL(
      "https://changshengzhang.tech/privacy/wok-translate/",
    ).catch((err) => {
      console.warn("Failed to open privacy policy", err);
    });
  };

  return (
      <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t("settings.language")}
        </Text>
        <SettingsRow title="">
          <RadioGroup
            value={settings.language}
            onChange={(v) => setLanguage(v as any)}
            options={[
              { value: "system", label: t("settings.languageSystem") },
              { value: "zh", label: t("settings.languageZh") },
              { value: "en", label: t("settings.languageEn") },
            ]}
          />
        </SettingsRow>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t("settings.measurementSystem")}
        </Text>
        <SettingsRow title="">
          <RadioGroup
            value={settings.measurementSystem}
            onChange={(v) => setMeasurementSystem(v as any)}
            options={[
              {
                value: "NZ",
                label: "NZ",
                description: t("settings.measurementNZDesc"),
              },
              {
                value: "AU",
                label: "AU",
                description: t("settings.measurementAUDesc"),
              },
              {
                value: "US",
                label: "US",
                description: t("settings.measurementUSDesc"),
              },
            ]}
          />
        </SettingsRow>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t("settings.theme")}
        </Text>
        <SettingsRow title="">
          <RadioGroup
            value={settings.theme}
            onChange={(v) => setTheme(v as any)}
            options={[
              { value: "system", label: t("settings.themeSystem") },
              { value: "light", label: t("settings.themeLight") },
              { value: "dark", label: t("settings.themeDark") },
            ]}
          />
        </SettingsRow>

        <View style={styles.about}>
          <Text style={[styles.aboutTitle, { color: colors.text }]}>
            {t("settings.about")}
          </Text>
          <Text style={[styles.aboutText, { color: colors.textMuted }]}>
            {t("settings.version")}: {version}
          </Text>
          <Text style={[styles.aboutText, { color: colors.textMuted }]}>
            {"© 2026"}
          </Text>
          <Text
            style={[
              styles.aboutText,
              { color: colors.textMuted, marginTop: 8 },
            ]}
          >
            {t("settings.privacyStatement")}
          </Text>
          <Pressable onPress={handlePrivacyPress} accessibilityRole="link">
            <Text style={[styles.aboutLink, { color: colors.accent }]}>
              {t("settings.privacyPolicy")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 16 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 6,
  },
  about: { marginTop: 24, paddingVertical: 12 },
  aboutTitle: { fontSize: 16, fontWeight: "700" },
  aboutText: { fontSize: 14, marginTop: 6 },
  aboutLink: { fontSize: 14, marginTop: 8 },
});
