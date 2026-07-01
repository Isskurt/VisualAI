import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

export default function HomeScreen() {
  const router = useRouter();
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log("LOAD ERROR:", error);
      Alert.alert("Load Error", error.message);
      return;
    }

    setTasks((data as Task[]) || []);
  }

  async function handleAddTask() {
    if (task.trim() === "") {
      Alert.alert("Validation", "Please enter a task.");
      return;
    }

    const { error } = await supabase
      .from("tasks")
      .insert([
        {
          title: task,
          completed: false,
        },
      ]);

    if (error) {
      console.log("INSERT ERROR:", error);
      Alert.alert("Insert Error", error.message);
      return;
    }

    setTask("");
    loadTasks();
  }

  async function toggleTask(
    id: string,
    completed: boolean
  ) {
    const { error } = await supabase
      .from("tasks")
      .update({
        completed: !completed,
      })
      .eq("id", id);

    if (error) {
      console.log("UPDATE ERROR:", error);
      Alert.alert("Update Error", error.message);
      return;
    }

    loadTasks();
  }

  async function deleteTask(id: string) {
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id);

    if (error) {
      console.log("DELETE ERROR:", error);
      Alert.alert("Delete Error", error.message);
      return;
    }

    loadTasks();
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: 40,
      }}
    >
      <View style={headerStyles.header}>
        <View style={headerStyles.headerRow}>
          <View>
            <Text style={headerStyles.title}>
              TaskFlow
            </Text>

            <Text style={styles.counter}>
              Tasks Count: {tasks.length}
            </Text>
          </View>

          <TouchableOpacity
            style={headerStyles.cameraButton}
            onPress={() => router.push("/camera")}
          >
            <MaterialIcons
              name="camera-alt"
              size={22}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter Task"
          value={task}
          onChangeText={setTask}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddTask}
        >
          <MaterialIcons
            name="add"
            size={22}
            color="#fff"
          />
        </TouchableOpacity>
      </View>

      {tasks.map((item) => (
        <View
          key={item.id}
          style={styles.taskRow}
        >
          <TouchableOpacity
            onPress={() =>
              toggleTask(
                item.id,
                item.completed
              )
            }
          >
            <MaterialIcons
              name={
                item.completed
                  ? "check-box"
                  : "check-box-outline-blank"
              }
              size={22}
              color={
                item.completed
                  ? "#2E5BBA"
                  : "#5A6472"
              }
            />
          </TouchableOpacity>

          <Text
            style={[
              styles.taskText,
              item.completed &&
                styles.completedTask,
            ]}
          >
            {item.title}
          </Text>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() =>
              deleteTask(item.id)
            }
          >
            <MaterialIcons
              name="delete"
              size={22}
              color="#E53935"
            />
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const headerStyles = StyleSheet.create({
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1F2A44",
  },

  cameraButton: {
    backgroundColor: "#2E5BBA",
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },

  counter: {
    marginTop: 5,
    color: "#666",
    fontSize: 14,
  },

  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },

  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
  },

  addButton: {
    backgroundColor: "#2E5BBA",
    borderRadius: 8,
    width: 55,
    justifyContent: "center",
    alignItems: "center",
  },

  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  taskText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },

  completedTask: {
    textDecorationLine: "line-through",
    color: "#888",
  },

  deleteButton: {
    padding: 6,
  },
});