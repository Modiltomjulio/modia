
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet
} from "react-native";

const tabs = [
  { id: "home", label: "Início", icon: "⌂" },
  { id: "courses", label: "Cursos", icon: "▣" },
  { id: "lessons", label: "Aulas", icon: "▤" },
  { id: "teacher", label: "Teacher", icon: "✦" },
  { id: "progress", label: "Progresso", icon: "↗" },
  { id: "profile", label: "Perfil", icon: "●" }
];

export default function BottomNavigation({ activeTab, onChange }) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <Pressable
          key={tab.id}
          style={styles.tab}
          onPress={() => onChange(tab.id)}
        >
          <Text style={[
            styles.icon,
            activeTab === tab.id && styles.active
          ]}>
            {tab.icon}
          </Text>

          <Text style={[
            styles.label,
            activeTab === tab.id && styles.active
          ]}>
            {tab.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0"
  },
  tab: {
    alignItems: "center",
    flex: 1
  },
  icon: {
    fontSize: 21,
    color: "#94A3B8"
  },
  label: {
    fontSize: 9,
    color: "#64748B",
    marginTop: 5
  },
  active: {
    color: "#3156D3",
    fontWeight: "bold"
  }
});
