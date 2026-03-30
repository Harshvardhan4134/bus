import Colors from "@/constants/colors";
import { useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";

export default function DriverPanel() {
  const { user } = useAuth();
  const { isTracking, startTracking, stopTracking, myLocation } = useBus();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isTracking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.12, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0, duration: 1200, useNativeDriver: false }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      glowAnim.stopAnimation();
      pulseAnim.setValue(1);
      glowAnim.setValue(0);
    }
  }, [isTracking]);

  const handleToggle = async () => {
    if (Platform.OS !== "web") await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isTracking) {
      stopTracking();
    } else {
      await startTracking();
    }
  };

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.success + "40", Colors.success + "90"],
  });

  return (
    <View style={styles.container}>
      <View style={styles.statusBar}>
        <View style={styles.statusLeft}>
          <View style={[styles.statusDot, { backgroundColor: isTracking ? Colors.success : Colors.textSecondary }]} />
          <Text style={styles.statusText}>{isTracking ? "Live — Sharing Location" : "Offline"}</Text>
        </View>
        <Text style={styles.busTag}>{user?.busNumber ?? "—"}</Text>
      </View>

      <View style={styles.mainArea}>
        <Animated.View
          style={[
            styles.glowRing,
            isTracking && { backgroundColor: glowColor as any },
          ]}
        >
          <Animated.View style={[styles.btnWrap, { transform: [{ scale: pulseAnim }] }]}>
            <TouchableOpacity
              style={[
                styles.trackBtn,
                { backgroundColor: isTracking ? Colors.danger : Colors.success },
              ]}
              onPress={handleToggle}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name={isTracking ? "stop-circle" : "play-circle"}
                size={36}
                color="#fff"
              />
              <Text style={styles.trackBtnText}>
                {isTracking ? "Stop Trip" : "Start Trip"}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        <Text style={styles.trackHint}>
          {isTracking
            ? "Your location is being shared with college admin"
            : "Tap to begin sharing your bus location"}
        </Text>
      </View>

      {isTracking && myLocation && Platform.OS !== "web" && (
        <View style={styles.coordsCard}>
          <Feather name="map-pin" size={14} color={Colors.primary} />
          <Text style={styles.coordsText}>
            {myLocation.coords.latitude.toFixed(5)}, {myLocation.coords.longitude.toFixed(5)}
          </Text>
          <View style={styles.accuracyPill}>
            <Text style={styles.accuracyText}>±{myLocation.coords.accuracy?.toFixed(0)}m</Text>
          </View>
        </View>
      )}

      <View style={styles.infoRow}>
        <InfoCard
          icon="shield-check"
          label="Admin View"
          value="Enabled"
          color={Colors.primary}
        />
        <InfoCard
          icon="signal"
          label="Status"
          value={isTracking ? "Active" : "Idle"}
          color={isTracking ? Colors.success : Colors.textSecondary}
        />
        <InfoCard
          icon="bus-clock"
          label="Route"
          value={user?.busNumber ?? "—"}
          color={Colors.busYellow}
        />
      </View>
    </View>
  );
}

function InfoCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.infoCard}>
      <MaterialCommunityIcons name={icon as any} size={20} color={color} />
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 20,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textPrimary,
  },
  busTag: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: Colors.primary,
    backgroundColor: Colors.primary + "15",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    letterSpacing: 1,
  },
  mainArea: {
    alignItems: "center",
    gap: 12,
  },
  glowRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: "center",
    alignItems: "center",
  },
  btnWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  trackBtn: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  trackBtnText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.5,
  },
  trackHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textAlign: "center",
  },
  coordsCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 10,
  },
  coordsText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.textPrimary,
    flex: 1,
  },
  accuracyPill: {
    backgroundColor: Colors.primary + "20",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  accuracyText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.primary,
  },
  infoRow: {
    flexDirection: "row",
    gap: 10,
  },
  infoCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  infoValue: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
  },
  infoLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
