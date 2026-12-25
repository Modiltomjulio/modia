
import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet
} from "react-native";

export default function ProgressScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>O teu progresso</Text>
      <Text style={styles.subtitle}>
        Acompanha a tua evolução na Mod(IA) Academy.
      </Text>

      <View style={styles.mainCard}>
        <Text style={styles.xp}>0 XP</Text>
        <Text style={styles.cardText}>Experiência acumulada</Text>
      </View>

      <Text style={styles.sectionTitle}>Os teus idiomas</Text>

      {[
        { name: "Inglês", flag: "🇬🇧" },
        { name: "Francês", flag: "🇫🇷" },
        { name: "Mandarim", flag: "🇨🇳" },
        { name: "Espanhol", flag: "🇪🇸" }
      ].map((language) => (
        <View key={language.name} style={styles.card}>
          <Text style={styles.flag}>{language.flag}</Text>
          <View style={styles.info}>
            <Text style={styles.language}>{language.name}</Text>
            <Text style={styles.detail}>0 aulas concluídas</Text>
            <View style={styles.bar}>
              <View style={styles.fill} />
            </View>
          </View>
          <Text style={styles.percent}>0%</Text>
        </View>
      ))}

      <View style={styles.summary}>
        <Text style={styles.sectionTitle}>Resumo geral</Text>
        <Text style={styles.detail}>Aulas concluídas: 0</Text>
        <Text style={styles.detail}>Exercícios concluídos: 0</Text>
        <Text style={styles.detail}>Avaliações realizadas: 0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC",
    padding: 20
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172554",
    marginTop: 20
  },
  subtitle: {
    color: "#64748B",
    marginTop: 8,
    marginBottom: 22
  },
  mainCard: {
    backgroundColor: "#2563EB",
    padding: 25,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 25
  },
  xp: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold"
  },
  cardText: {
    color: "#DBEAFE",
    marginTop: 5
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 14
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 15,
    marginBottom: 12
  },
  flag: {
    fontSize: 28,
    marginRight: 13
  },
  info: {
    flex: 1
  },
  language: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172554"
  },
  detail: {
    color: "#64748B",
    marginTop: 5,
    marginBottom: 7
  },
  bar: {
    height: 7,
    backgroundColor: "#E2E8F0",
    borderRadius: 10
  },
  fill: {
    width: "0%",
    height: 7,
    backgroundColor: "#2563EB",
    borderRadius: 10
  },
  percent: {
    color: "#2563EB",
    fontWeight: "bold",
    marginLeft: 10
  },
  summary: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 15,
    marginTop: 12,
    marginBottom: 30
  }
});
