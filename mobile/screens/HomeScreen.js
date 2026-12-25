
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable
} from "react-native";

export default function HomeScreen({ onNavigate }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Mod(IA)</Text>
        <Text style={styles.greeting}>Olá, estudante! 👋</Text>
        <Text style={styles.subtitle}>
          Vamos aprender algo novo hoje?
        </Text>
      </View>

      <View style={styles.progressCard}>
        <Text style={styles.cardTitle}>O teu progresso</Text>
        <Text style={styles.xp}>⭐ 0 XP</Text>
        <Text style={styles.small}>
          A tua jornada de aprendizagem começa aqui.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Os teus idiomas
      </Text>

      {[
        ["🇬🇧", "Inglês", "English"],
        ["🇫🇷", "Francês", "Français"],
        ["🇨🇳", "Mandarim", "中文"],
        ["🇪🇸", "Espanhol", "Español"]
      ].map((item) => (
        <Pressable
          key={item[1]}
          style={styles.languageCard}
          onPress={() => onNavigate("courses")}
        >
          <Text style={styles.flag}>{item[0]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.language}>{item[1]}</Text>
            <Text style={styles.small}>{item[2]}</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      ))}

      <Pressable
        style={styles.button}
        onPress={() => onNavigate("courses")}
      >
        <Text style={styles.buttonText}>
          Explorar cursos
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC"
  },
  header: {
    padding: 24,
    paddingTop: 35
  },
  logo: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#3156D3",
    marginBottom: 25
  },
  greeting: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172554"
  },
  subtitle: {
    color: "#64748B",
    marginTop: 8
  },
  progressCard: {
    backgroundColor: "#3156D3",
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 18
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold"
  },
  xp: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
    marginTop: 15
  },
  small: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 5
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
    margin: 22
  },
  languageCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 17,
    borderRadius: 15
  },
  flag: {
    fontSize: 30,
    marginRight: 15
  },
  language: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172554"
  },
  arrow: {
    fontSize: 25,
    color: "#3156D3"
  },
  button: {
    backgroundColor: "#3156D3",
    margin: 20,
    padding: 17,
    borderRadius: 13,
    alignItems: "center"
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  }
});
