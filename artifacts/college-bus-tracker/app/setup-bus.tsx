import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

const COMMON_BUSES = ["BUS-01", "BUS-02", "BUS-03", "BUS-04", "BUS-05", "BUS-06"];

export default function SetupBusScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, setBusNumber } = useAuth();
  const [busNumber, setBusInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isDriver = user?.role === "driver";
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleConfirm = async (bus?: string) => {
    const value = (bus ?? busNumber).trim().toUpperCase();
    if (!value) {
      setError("Please enter or select your bus number");
      return;
    }
    if (!/^[A-Z0-9\-]{2,10}$/.test(value)) {
      setError("Invalid bus number format (e.g. BUS-01)");
      return;
    }
    setIsLoading(true);
    try {
      if (Platform.OS !== "web") await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await setBusNumber(value);
      router.replace("/");
    } catch {
      setError("Failed to save. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 24, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons name="bus-marker" size={40} color="#fff" />
          </View>
          <Text style={styles.title}>Set Your Bus</Text>
          <Text style={styles.subtitle}>
            {isDriver
              ? "Enter your bus number to start sharing your location"
              : "Enter your bus number to track it on the map"}
          </Text>
          <View style={styles.onceTag}>
            <Feather name="check-circle" size={13} color={Colors.success} />
            <Text style={styles.onceText}>This is a one-time setup</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Bus Number</Text>
          <View style={[styles.inputWrap, error ? styles.inputError : null]}>
            <MaterialCommunityIcons name="bus" size={20} color={Colors.primary} style={{ marginRight: 10 }} />
            <TextInput
              style={styles.input}
              placeholder="e.g. BUS-01"
              placeholderTextColor={Colors.textSecondary}
              value={busNumber}
              onChangeText={(t) => { setBusInput(t); setError(""); }}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={10}
            />
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={styles.orLabel}>— Quick select —</Text>
          <View style={styles.busGrid}>
            {COMMON_BUSES.map((b) => (
              <TouchableOpacity
                key={b}
                style={[
                  styles.busChip,
                  busNumber === b && styles.busChipActive,
                ]}
                onPress={() => {
                  setBusInput(b);
                  setError("");
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                }}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name="bus"
                  size={14}
                  color={busNumber === b ? "#fff" : Colors.primary}
                />
                <Text style={[styles.busChipText, busNumber === b && styles.busChipTextActive]}>
                  {b}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.confirmBtn, isLoading && { opacity: 0.7 }]}
            onPress={() => handleConfirm()}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.confirmBtnText}>Confirm Bus Number</Text>
                <Feather name="arrow-right" size={18} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </View>

        {isDriver && (
          <View style={styles.driverNote}>
            <MaterialCommunityIcons name="shield-check" size={18} color={Colors.primary} />
            <Text style={styles.driverNoteText}>
              As a driver, your location will be shared with admin when you start tracking
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 28,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  onceTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.success + "20",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  onceText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.success,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    height: 52,
    marginBottom: 4,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.danger,
    marginBottom: 8,
    marginLeft: 2,
  },
  orLabel: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginVertical: 16,
  },
  busGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  busChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.primary + "15",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: Colors.primary + "40",
  },
  busChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  busChipText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.primary,
  },
  busChipTextActive: {
    color: "#fff",
  },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  confirmBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  driverNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: Colors.primary + "12",
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  driverNoteText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.primary,
    flex: 1,
    lineHeight: 19,
  },
});
