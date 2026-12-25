
import React, { useState } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar
} from "react-native";

import BottomNavigation from "./components/BottomNavigation";
import HomeScreen from "./screens/HomeScreen";
import CoursesScreen from "./screens/CoursesScreen";
import LessonsScreen from "./screens/LessonsScreen";
import ProgressScreen from "./screens/ProgressScreen";
import ProfileScreen from "./screens/ProfileScreen";
import TeacherScreen from "./screens/TeacherScreen";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const renderScreen = () => {
    switch (activeTab) {
      case "home":
        return <HomeScreen onNavigate={setActiveTab} />;
      case "courses":
        return <CoursesScreen />;
      case "lessons":
        return <LessonsScreen />;
      case "progress":
        return <ProgressScreen />;
      case "profile":
        return <ProfileScreen />;
      case "teacher":
        return <TeacherScreen />;
      default:
        return <HomeScreen onNavigate={setActiveTab} />;
    }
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
  }
});
