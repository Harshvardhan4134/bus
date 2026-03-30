import Colors from "@/constants/colors";
import { useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";

export default function DriverPanel() {
  const { user } = useAuth();
  const { isTracking, startTracking, stopTracking, myLocation } = useBus();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isTracking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isTracking]);

  const handleToggle = async () => {
    if (Platform.OS !== "web") await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isTracking) stopTracking();
    else await startTracking();
  };

  return (
    <View>
      {/* Status row */}
      <View style={styles.statusRow}>
        <View style={styles.statusLeft}>
          <View style={[styles.dot, { backgroundColor: isTracking ? Colors.busGreen : Colors.borderMid }]} />
          <Text style={styles.statusText}>{isTracking ? "Broadcasting Location" : "Offline"}</Text>
        </View>
        <View style={styles.busBadge}>
          <Text style={styles.busBadgeText}>{user?.busNumber ?? "—"}</Text>
        </View>
      </View>

      {/* Central button */}
      <View style={styles.btnArea}>
        <Animated.View style={[styles.btnRing, isTracking && styles.btnRingActive, { transform: [{ scale: pulseAnim }] }]}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: isTracking ? Colors.danger : Colors.primary }]}
            onPress={handleToggle}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons
              name={isTracking ? "stop" : "play"}
              size={34}
              color={isTracking ? "#fff" : Colors.dark}
            />
            <Text style={[styles.btnLabel, { color: isTracking ? "#fff" : Colors.dark }]}>
              {isTracking ? "Stop Trip" : "Start Trip"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
        <Text style={styles.btnHint}>
          {isTracking ? "Location is live — admin can see you" : "Tap to start sharing your bus location"}
        </Text>
      </View>

      {/* Stat chips */}
      <View style={styles.chips}>
        <StatChip icon="shield-check-outline" label="Admin" value="Connected" />
        <StatChip icon="signal-variant" label="Status" value={isTracking ? "Active" : "Idle"} highlight={isTracking} />
        <StatChip icon="bus-clock" label="Route" value={user?.busNumber ?? "—"} />
      </View>

      {isTracking && myLocation && Platform.OS !== "web" && (
        <View style={styles.coordRow}>
          <Feather name="map-pin" size={13} color={Colors.textSecondary} />
          <Text style={styles.coordText}>
            {myLocation.coords.latitude.toFixed(5)}, {myLocation.coords.longitude.toFixed(5)}
          </Text>
          {myLocation.coords.accuracy != null && (
            <View style={styles.accuracyTag}>
              <Text style={styles.accuracyText}>±{myLocation.coords.accuracy.toFixed(0)}m</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function StatChip({ icon, label, value, highlight }: { icon: string; label: string; value: string; highlight?: boolean }) {
  return (
    <View style={[styles.chip, highlight && styles.chipHighlight]}>
      <MaterialCommunityIcons name={icon as any} size={16} color={highlight ? Colors.busGreen : Colors.textSecondary} />
      <Text style={styles.chipValue}>{value}</Text>
      <Text style={styles.chipLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  statusLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 4.5 },
  statusText: { fontSize: 14, fontWeight: "600", color: Colors.dark },
  busBadge: { backgroundColor: Colors.primaryLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: Colors.primary },
  busBadgeText: { fontSize: 12, fontWeight: "700", color: Colors.dark },
  btnArea: { alignItems: "center", gap: 10, marginBottom: 16 },
  btnRing: { width: 120, height: 120, borderRadius: 60, justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: Colors.border },
  btnRingActive: { borderColor: Colors.danger + "50" },
  btn: { width: 108, height: 108, borderRadius: 54, justifyContent: "center", alignItems: "center", gap: 4 },
  btnLabel: { fontSize: 12, fontWeight: "700" },
  btnHint: { fontSize: 12, color: Colors.textSecondary, textAlign: "center" },
  chips: { flexDirection: "row", gap: 8, marginBottom: 10 },
  chip: { flex: 1, backgroundColor: Colors.surfaceAlt, borderRadius: 12, padding: 10, alignItems: "center", gap: 3, borderWidth: 1, borderColor: Colors.border },
  chipHighlight: { backgroundColor: "#E8F5E9", borderColor: Colors.busGreen + "50" },
  chipValue: { fontSize: 12, fontWeight: "700", color: Colors.dark },
  chipLabel: { fontSize: 9, color: Colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.4 },
  coordRow: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.surfaceAlt, borderRadius: 10, padding: 10 },
  coordText: { fontSize: 11, color: Colors.dark, flex: 1 },
  accuracyTag: { backgroundColor: Colors.primaryLight, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  accuracyText: { fontSize: 10, fontWeight: "600", color: Colors.primaryDark },
});
