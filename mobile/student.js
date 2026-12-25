
import AsyncStorage from "@react-native-async-storage/async-storage";

const STUDENT_ID_KEY = "modia_student_id";
const STUDENT_LEVEL_KEY = "modia_student_level";

export async function getStudentId() {
  let studentId = await AsyncStorage.getItem(STUDENT_ID_KEY);

  if (!studentId) {
    studentId =
      "modia_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 10);

    await AsyncStorage.setItem(STUDENT_ID_KEY, studentId);
  }

  return studentId;
}

export async function saveStudentLevel(level) {
  await AsyncStorage.setItem(STUDENT_LEVEL_KEY, level);
}

export async function getStudentLevel() {
  return await AsyncStorage.getItem(STUDENT_LEVEL_KEY);
}

