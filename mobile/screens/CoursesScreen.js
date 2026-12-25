
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet
} from "react-native";

const courses = [
  { id: "english", name: "Inglês", native: "English", flag: "🇬🇧" },
  { id: "french", name: "Francês", native: "Français", flag: "🇫🇷" },
  { id: "mandarin", name: "Mandarim", native: "中文", flag: "🇨🇳" },
  { id: "spanish", name: "Espanhol", native: "Español", flag: "🇪🇸" }
];

const levels = [
  "Iniciante (A1–A2)",
  "Intermédio (B1–B2)",
  "Avançado (C1–C2)"
];

export default function CoursesScreen() {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Escolhe os teus cursos</Text>
      <Text style={styles.subtitle}>
        Aprende uma nova língua ao teu ritmo.
      </Text>

      {courses.map((course) => (
        <TouchableOpacity
          key={course.id}
          style={[
            styles.card,
            selectedCourse?.id === course.id && styles.selected
          ]}
          onPress={() => {
            setSelectedCourse(course);
            setSelectedLevel(null);
          }}
        >
          <Text style={styles.flag}>{course.flag}</Text>
          <View style={styles.courseInfo}>
            <Text style={styles.courseName}>{course.name}</Text>
            <Text style={styles.native}>{course.native}</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      ))}

      {selectedCourse && (
        <View style={styles.levelSection}>
          <Text style={styles.levelTitle}>
            Níveis de {selectedCourse.name}
          </Text>

          {levels.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.levelCard,
                selectedLevel === level && styles.levelSelected
              ]}
              onPress={() => setSelectedLevel(level)}
            >
              <Text style={styles.levelText}>{level}</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}

          {selectedLevel && (
            <Text style={styles.message}>
              Selecionaste {selectedCourse.name} — {selectedLevel}.
              As aulas serão adicionadas na próxima etapa.
            </Text>
          )}
        </View>
      )}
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
    fontSize: 15,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 22
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 13,
    borderWidth: 2,
    borderColor: "#FFFFFF"
  },
  selected: {
    borderColor: "#2563EB"
  },
  flag: {
    fontSize: 32,
    marginRight: 15
  },
  courseInfo: {
    flex: 1
  },
  courseName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172554"
  },
  native: {
    color: "#64748B",
    marginTop: 4
  },
  arrow: {
    fontSize: 27,
    color: "#2563EB"
  },
  levelSection: {
    marginTop: 20,
    marginBottom: 30
  },
  levelTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 12
  },
  levelCard: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 13,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  levelSelected: {
    borderWidth: 2,
    borderColor: "#2563EB"
  },
  levelText: {
    color: "#172554",
    fontSize: 15,
    fontWeight: "600"
  },
  message: {
    color: "#2563EB",
    marginTop: 12,
    fontSize: 14
  }
});
