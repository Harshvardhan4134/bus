import Colors from "@/constants/colors";
import { useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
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

export default function NearbyBusAlert() {
  const { user } = useAuth();
  const { nearbyDistance, myBus, allBuses } = useBus();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-80)).current;

  const isNearby = nearbyDistance !== null && nearbyDistance <= 5;
  const isMissed = nearbyDistance !== null && nearbyDistance > 5 && user?.role === "student";

  const nearestOtherBus =
    isMissed && myBus
      ? allBuses
          .filter((b) => b.busNumber !== user?.busNumber && b.isActive)
          .sort((a, b) => {
            if (!myBus) return 0;
            const distA = Math.hypot(a.latitude - myBus.latitude, a.longitude - myBus.longitude);
            const distB = Math.hypot(b.latitude - myBus.latitude, b.longitude - myBus.longitude);
            return distA - distB;
          })[0]
      : null;

  useEffect(() => {
    if (isNearby) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 80 }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -80, duration: 250, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [isNearby]);

  if (!isNearby && !nearestOtherBus) return null;

  if (isNearby) {
    return (
      <Animated.View
        style={[
          styles.alertBanner,
          styles.nearbyBanner,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.alertIcon}>
          <MaterialCommunityIcons name="bus-alert" size={22} color="#fff" />
        </View>
        <View style={styles.alertText}>
          <Text style={styles.alertTitle}>Bus is Nearby!</Text>
          <Text style={styles.alertSub}>
            {user?.busNumber} is {nearbyDistance?.toFixed(1)} km away — get ready!
          </Text>
        </View>
        <View style={styles.distancePill}>
          <Text style={styles.distanceText}>{nearbyDistance?.toFixed(1)}km</Text>
        </View>
      </Animated.View>
    );
  }

  if (nearestOtherBus) {
    return (
      <View style={[styles.alertBanner, styles.missedBanner]}>
        <View style={[styles.alertIcon, { backgroundColor: Colors.busYellow }]}>
          <MaterialCommunityIcons name="bus-stop" size={22} color="#fff" />
        </View>
        <View style={styles.alertText}>
          <Text style={[styles.alertTitle, { color: Colors.textPrimary }]}>Missed your bus?</Text>
          <Text style={[styles.alertSub, { color: Colors.textSecondary }]}>
            Nearest bus: {nearestOtherBus.busNumber}
          </Text>
        </View>
        <View style={[styles.distancePill, { backgroundColor: Colors.busYellow + "25" }]}>
          <Text style={[styles.distanceText, { color: Colors.busYellow }]}>NEAR</Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  nearbyBanner: {
    backgroundColor: Colors.success,
    shadowColor: Colors.success,
  },
  missedBanner: {
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    borderWidth: 1.5,
    borderColor: Colors.busYellow + "50",
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertText: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  alertSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  distancePill: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  distanceText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
