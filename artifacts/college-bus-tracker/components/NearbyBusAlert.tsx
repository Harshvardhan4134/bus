import Colors from "@/constants/colors";
import { useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function NearbyBusAlert() {
  const { user } = useAuth();
  const { nearbyDistance, myBus, allBuses } = useBus();
  const slideAnim = useRef(new Animated.Value(80)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const isNearby = nearbyDistance !== null && nearbyDistance <= 5;

  const nearestOther = !isNearby && !!myBus
    ? allBuses.filter((b) => b.busNumber !== user?.busNumber && b.isActive).sort((a, b) => {
        if (!myBus) return 0;
        return Math.hypot(a.latitude - myBus.latitude, a.longitude - myBus.longitude)
          - Math.hypot(b.latitude - myBus.latitude, b.longitude - myBus.longitude);
      })[0]
    : null;

  useEffect(() => {
    if (isNearby) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 80, friction: 9 }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 80, duration: 250, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [isNearby]);

  if (!isNearby && !nearestOther) return null;

  if (isNearby) {
    return (
      <Animated.View
        style={[
          styles.banner,
          styles.nearbyBanner,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.alertDot}>
          <MaterialCommunityIcons name="bus-alert" size={20} color={Colors.dark} />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.bannerTitle}>Bus is nearby!</Text>
          <Text style={styles.bannerSub}>{user?.busNumber} is {nearbyDistance?.toFixed(1)} km away</Text>
        </View>
        <View style={styles.kmBadge}>
          <Text style={styles.kmText}>{nearbyDistance?.toFixed(1)} km</Text>
        </View>
      </Animated.View>
    );
  }

  if (nearestOther) {
    return (
      <View style={[styles.banner, styles.missedBanner]}>
        <View style={[styles.alertDot, { backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border }]}>
          <MaterialCommunityIcons name="bus-stop" size={18} color={Colors.textSecondary} />
        </View>
        <View style={styles.textWrap}>
          <Text style={[styles.bannerTitle, { color: Colors.dark }]}>Missed your bus?</Text>
          <Text style={styles.bannerSub}>Nearest: {nearestOther.busNumber}</Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  nearbyBanner: {
    backgroundColor: Colors.primary,
  },
  missedBanner: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  alertDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  textWrap: { flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: "700", color: Colors.dark },
  bannerSub: { fontSize: 12, color: Colors.dark, opacity: 0.7, marginTop: 2 },
  kmBadge: { backgroundColor: "rgba(255,255,255,0.35)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  kmText: { fontSize: 12, fontWeight: "700", color: Colors.dark },
});
