
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar
} from "react-native";

import BottomNavigation from "./components/BottomNavigation";
import HomeScreen from "./screens/HomeScreen";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const renderScreen = () => {
    if (activeTab === "home") {
      return <HomeScreen onNavigate={setActiveTab} />;
    }

    const pages = {
      courses: ["Os teus cursos", "Escolhe um dos quatro idiomas."],
      lessons: ["As tuas aulas", "As tuas lições aparecerão aqui."],
      progress: ["O teu progresso", "Acompanha a tua evolução."],
      profile: ["O teu perfil", "As tuas informações pessoais."]
    };

    const page = pages[activeTab];

    return (
      <View style={styles.placeholder}>
        <Text style={styles.title}>{page[0]}</Text>
        <Text style={styles.description}>{page[1]}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        {renderScreen()}
      </View>

      <BottomNavigation
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC"
  },
  content: {
    flex: 1
  },
  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 12
  },
  description: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center"
  }
});

