import Colors from "@/constants/colors";
import { useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function BusMap() {
  const { user } = useAuth();
  const { allBuses } = useBus();
  const myBusNumber = user?.busNumber;
  const activeBuses = allBuses.filter((b) => b.isActive);

  return (
    <View style={styles.container}>
      {/* Map placeholder for web */}
      <View style={styles.mapPlaceholder}>
        <View style={styles.routeLine} />
        <View style={styles.routeDot1} />
        <View style={styles.routeDot2} />
        <MaterialCommunityIcons name="map-search-outline" size={36} color={Colors.primaryDark} style={{ zIndex: 2 }} />
        <Text style={styles.placeholderLabel}>Live Map</Text>
        <Text style={styles.placeholderSub}>Open in Expo Go for full Google Maps</Text>
      </View>

      {/* Bus list */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {activeBuses.length === 0 && (
          <View style={styles.emptyRow}>
            <Text style={styles.emptyText}>No buses currently active</Text>
          </View>
        )}
        {activeBuses.map((bus) => {
          const isMyBus = bus.busNumber === myBusNumber;
          return (
            <View key={bus.busNumber} style={[styles.row, isMyBus && styles.rowActive]}>
              <View style={[styles.iconCircle, { backgroundColor: isMyBus ? Colors.primary : Colors.surfaceAlt, borderColor: isMyBus ? Colors.primaryDark : Colors.border }]}>
                <MaterialCommunityIcons name="bus" size={18} color={isMyBus ? Colors.dark : Colors.textSecondary} />
              </View>
              <View style={styles.rowInfo}>
                <Text style={styles.rowBusNum}>{bus.busNumber}</Text>
                <Text style={styles.rowCoords}>{bus.latitude.toFixed(4)}, {bus.longitude.toFixed(4)}</Text>
              </View>
              {isMyBus && (
                <View style={styles.myBusTag}>
                  <Text style={styles.myBusTagText}>Your bus</Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  mapPlaceholder: {
    height: 220,
    backgroundColor: "#F7F7F7",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    position: "relative",
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  routeLine: {
    position: "absolute",
    top: "42%",
    left: "10%",
    right: "12%",
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    opacity: 0.7,
  },
  routeDot1: {
    position: "absolute",
    top: "38%",
    left: "22%",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: "#fff",
  },
  routeDot2: {
    position: "absolute",
    top: "38%",
    right: "18%",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primaryDark,
    borderWidth: 2,
    borderColor: "#fff",
  },
  placeholderLabel: { fontSize: 16, fontWeight: "700", color: Colors.dark, zIndex: 2 },
  placeholderSub: { fontSize: 12, color: Colors.textSecondary, zIndex: 2 },
  list: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  emptyRow: { padding: 24, alignItems: "center" },
  emptyText: { fontSize: 14, color: Colors.textSecondary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowActive: {},
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  rowInfo: { flex: 1 },
  rowBusNum: { fontSize: 15, fontWeight: "700", color: Colors.dark },
  rowCoords: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  myBusTag: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  myBusTagText: { fontSize: 10, fontWeight: "700", color: Colors.dark },
});
