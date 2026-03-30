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
import { MaterialCommunityIcons } from "@expo/vector-icons";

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
    if (!value) { setError("Please enter or select your bus number"); return; }
    if (!/^[A-Z0-9\-]{2,10}$/.test(value)) { setError("Invalid format — e.g. BUS-01"); return; }
    setIsLoading(true);
    try {
      if (Platform.OS !== "web") await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await setBusNumber(value);
      router.replace("/");
    } catch { setError("Failed to save. Try again."); }
    finally { setIsLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 32, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSection}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons name="bus-marker" size={34} color={Colors.dark} />
          </View>
          <Text style={styles.title}>Your Bus</Text>
          <Text style={styles.subtitle}>
            {isDriver ? "Set your bus number to share location with admin" : "Set your bus number to see it on the map"}
          </Text>
          <View style={styles.onceBadge}>
            <Text style={styles.onceText}>One-time setup</Text>
          </View>
        </View>

        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Bus Number</Text>
          <View style={[styles.inputBox, !!error && styles.inputError]}>
            <MaterialCommunityIcons name="bus" size={18} color={Colors.textSecondary} style={{ marginRight: 8 }} />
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
          {!!error && <Text style={styles.errorText}>{error}</Text>}
        </View>

        <Text style={styles.orLabel}>Or pick one</Text>

        <View style={styles.busGrid}>
          {COMMON_BUSES.map((b) => (
            <TouchableOpacity
              key={b}
              style={[styles.busChip, busNumber === b && styles.busChipActive]}
              onPress={() => { setBusInput(b); setError(""); if (Platform.OS !== "web") Haptics.selectionAsync(); }}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="bus" size={13} color={busNumber === b ? Colors.dark : Colors.textSecondary} />
              <Text style={[styles.busChipText, busNumber === b && styles.busChipTextActive]}>{b}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.confirmBtn, isLoading && { opacity: 0.75 }]}
          onPress={() => handleConfirm()}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? <ActivityIndicator color={Colors.dark} /> : <Text style={styles.confirmText}>Confirm</Text>}
        </TouchableOpacity>

        {isDriver && (
          <View style={styles.note}>
            <MaterialCommunityIcons name="shield-check-outline" size={15} color={Colors.textSecondary} />
            <Text style={styles.noteText}>Your location is shared with admin only when you start a trip</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  topSection: { alignItems: "center", marginBottom: 32 },
  iconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "700", color: Colors.dark, marginBottom: 6 },
  subtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: "center", lineHeight: 20, paddingHorizontal: 16 },
  onceBadge: { backgroundColor: Colors.primaryLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, marginTop: 12 },
  onceText: { fontSize: 12, fontWeight: "600", color: Colors.primaryDark },
  fieldWrap: { marginBottom: 8 },
  fieldLabel: { fontSize: 12, fontWeight: "600", color: Colors.textSecondary, letterSpacing: 0.4, textTransform: "uppercase", marginBottom: 8 },
  inputBox: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.surfaceAlt, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: 14, height: 52 },
  inputError: { borderColor: Colors.danger },
  input: { flex: 1, fontSize: 16, fontWeight: "600", color: Colors.dark, letterSpacing: 1 },
  errorText: { fontSize: 12, color: Colors.danger, marginTop: 4 },
  orLabel: { fontSize: 12, color: Colors.textSecondary, textAlign: "center", marginVertical: 16 },
  busGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  busChip: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: Colors.surfaceAlt, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1.5, borderColor: Colors.border },
  busChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  busChipText: { fontSize: 13, fontWeight: "600", color: Colors.textSecondary },
  busChipTextActive: { color: Colors.dark },
  confirmBtn: { backgroundColor: Colors.primary, borderRadius: 14, height: 54, alignItems: "center", justifyContent: "center" },
  confirmText: { fontSize: 16, fontWeight: "700", color: Colors.dark },
  note: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 16, paddingHorizontal: 4 },
  noteText: { fontSize: 12, color: Colors.textSecondary, flex: 1, lineHeight: 18 },
});
