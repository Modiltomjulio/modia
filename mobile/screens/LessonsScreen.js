import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet
} from "react-native";

const units = [
  {
    title: "Unidade 1 — Primeiros passos",
    lessons: ["Saudações", "Apresentações", "Vocabulário básico"]
  },
  {
    title: "Unidade 2 — Construir frases",
    lessons: ["Pronomes pessoais", "Verbo ser e estar", "Frases simples"]
  },
  {
    title: "Unidade 3 — Comunicação",
    lessons: ["Fazer perguntas", "Respostas curtas", "Pequenas conversas"]
  }
];

export default function LessonsScreen() {
  const [selectedLesson, setSelectedLesson] = useState(null);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>As tuas aulas</Text>
      <Text style={styles.subtitle}>
        Aprende passo a passo com Teacher.
      </Text>

      {units.map((unit, index) => (
        <View key={index} style={styles.unit}>
          <Text style={styles.unitTitle}>{unit.title}</Text>

          {unit.lessons.map((lesson, lessonIndex) => (
            <TouchableOpacity
              key={lessonIndex}
              style={styles.lesson}
              onPress={() => setSelectedLesson(lesson)}
            >
              <Text style={styles.lessonText}>{lesson}</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {selectedLesson && (
        <View style={styles.selected}>
          <Text style={styles.selectedTitle}>
            {selectedLesson}
          </Text>
          <Text style={styles.subtitle}>
            Esta aula será desenvolvida com explicações e exercícios.
          </Text>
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
    marginBottom: 20
  },
  unit: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 15,
    marginBottom: 15
  },
  unitTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 12
  },
  lesson: {
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  lessonText: {
    color: "#334155",
    fontSize: 15
  },
  arrow: {
    color: "#2563EB",
    fontSize: 22
  },
  selected: {
    backgroundColor: "#DBEAFE",
    padding: 18,
    borderRadius: 14,
    marginBottom: 30
  },
  selectedTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172554"
  }
});
