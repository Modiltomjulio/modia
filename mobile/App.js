
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Pressable,
  ScrollView
} from "react-native";

const languages = [
  { id: "en", name: "Inglês", subtitle: "English", flag: "🇬🇧" },
  { id: "fr", name: "Francês", subtitle: "Français", flag: "🇫🇷" },
  { id: "zh", name: "Mandarim", subtitle: "中文", flag: "🇨🇳" },
  { id: "es", name: "Espanhol", subtitle: "Español", flag: "🇪🇸" }
];

export default function App() {
  const [selected, setSelected] = useState(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>Mod(IA)</Text>
        <Text style={styles.subtitle}>ACADEMY</Text>

        <Text style={styles.welcome}>
          Aprende novos idiomas.
        </Text>

        <Text style={styles.description}>
          Escolhe o idioma que desejas estudar.
        </Text>

        {languages.map((language) => (
          <Pressable
            key={language.id}
            style={[
              styles.card,
              selected === language.id && styles.selected
            ]}
            onPress={() => setSelected(language.id)}
          >
            <Text style={styles.flag}>{language.flag}</Text>

            <View style={styles.languageInfo}>
              <Text style={styles.languageName}>
                {language.name}
              </Text>
              <Text style={styles.languageSubtitle}>
                {language.subtitle}
              </Text>
            </View>

            <Text style={styles.arrow}>
              {selected === language.id ? "✓" : "›"}
            </Text>
          </Pressable>
        ))}

        <Text style={styles.teacher}>
          Teacher · AI Language Assistant
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC"
  },
  content: {
    padding: 24,
    paddingTop: 55
  },
  logo: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#3156D3",
    textAlign: "center"
  },
  subtitle: {
    textAlign: "center",
    color: "#64748B",
    letterSpacing: 5,
    marginBottom: 55
  },
  welcome: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 10
  },
  description: {
    fontSize: 15,
    color: "#64748B",
    marginBottom: 25
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },
  selected: {
    borderColor: "#3156D3",
    backgroundColor: "#EEF2FF"
  },
  flag: {
    fontSize: 32,
    marginRight: 15
  },
  languageInfo: {
    flex: 1
  },
  languageName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172554"
  },
  languageSubtitle: {
    color: "#64748B",
    marginTop: 4
  },
  arrow: {
    fontSize: 25,
    color: "#3156D3"
  },
  teacher: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 35
  }
});
