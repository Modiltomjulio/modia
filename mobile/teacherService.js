
import { sendMessage } from "./api";
import {
  getStudentId,
  getStudentLevel
} from "./student";

export async function talkToTeacher(message) {
  const studentId = await getStudentId();
  const level = (await getStudentLevel()) || "beginner";

  return await sendMessage(message, studentId, level);
}
