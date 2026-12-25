
import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet
} from "react-native";

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>O teu perfil</Text>
      <Text style={styles.subtitle}>
        Gerencia a tua conta na Mod(IA) Academy.
      </Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>M</Text>
        </View>
        <Text style={styles.name}>Estudante</Text>
        <Text style={styles.email}>A tua conta Mod(IA)</Text>
      </View>

      <Text style={styles.sectionTitle}>A minha conta</Text>

      {[
        "Dados pessoais",
        "Os meus cursos",
        "Histórico de aprendizagem",
        "Estado da inscrição",
        "Ajuda e suporte",
        "Termos e privacidade"
      ].map((item) => (
        <View key={item} style={styles.option}>
          <Text style={styles.optionText}>{item}</Text>
          <Text style={styles.arrow}>›</Text>
        </View>
      ))}

      <Text style={styles.footer}>Mod(IA) Academy</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F5F7FC"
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
  profileCard: {
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 25
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center"
  },
  avatarText: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#2563EB"
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#172554",
    marginTop: 12
  },
  email: {
    color: "#64748B",
    marginTop: 5
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 12
  },
  option: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 13,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  optionText: {
    color: "#334155",
    fontSize: 15
  },
  arrow: {
    color: "#2563EB",
    fontSize: 22
  },
  footer: {
    textAlign: "center",
    color: "#94A3B8",
    marginTop: 25,
    marginBottom: 30
  }
});
