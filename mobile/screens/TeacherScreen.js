
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from "react-native";

import { talkToTeacher } from "../teacherService";

export default function TeacherScreen() {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Olá! Sou o Teacher. Vamos aprender inglês juntos! Como posso ajudar?"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    const message = input.trim();

    if (!message || loading) return;

    setInput("");
    setMessages(previous => [
      ...previous,
      {
        id: Date.now().toString(),
        role: "user",
        text: message
      }
    ]);

    setLoading(true);

    try {
      const result = await talkToTeacher(message);

      setMessages(previous => [
        ...previous,
        {
          id: Date.now().toString() + "_reply",
          role: "assistant",
          text: result.reply
        }
      ]);
    } catch (error) {
      setMessages(previous => [
        ...previous,
        {
          id: Date.now().toString() + "_error",
          role: "assistant",
          text: "Não foi possível contactar o Teacher. Tenta novamente."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Teacher</Text>
        <Text style={styles.subtitle}>Professor de inglês · Mod(IA)</Text>
      </View>

      <FlatList
        style={styles.chat}
        data={messages}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messageList}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              item.role === "user"
                ? styles.userMessage
                : styles.teacherMessage
            ]}
          >
            <Text style={styles.messageText}>
              {item.text}
            </Text>
          </View>
        )}
      />

      {loading && (
        <ActivityIndicator
          color="#3156D3"
          style={styles.loading}
        />
      )}

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Escreve uma mensagem..."
          multiline
        />

        <Pressable
          style={styles.sendButton}
          onPress={handleSend}
          disabled={loading || !input.trim()}
        >
          <Text style={styles.sendText}>Enviar</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC"
  },
  header: {
    padding: 20,
    backgroundColor: "#FFFFFF"
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#172554"
  },
  subtitle: {
    color: "#64748B",
    marginTop: 5
  },
  chat: {
    flex: 1
  },
  messageList: {
    padding: 15
  },
  message: {
    padding: 13,
    borderRadius: 15,
    marginBottom: 12,
    maxWidth: "85%"
  },
  userMessage: {
    backgroundColor: "#3156D3",
    alignSelf: "flex-end"
  },
  teacherMessage: {
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start"
  },
  messageText: {
    color: "#172554",
    fontSize: 15
  },
  loading: {
    margin: 10
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#FFFFFF"
  },
  input: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 12,
    maxHeight: 100
  },
  sendButton: {
    backgroundColor: "#3156D3",
    padding: 14,
    borderRadius: 12,
    marginLeft: 8
  },
  sendText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  }
});
