import Colors from "@/constants/colors";
import { BusLocation, useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function BusMap() {
  const { user } = useAuth();
  const { allBuses } = useBus();
  const myBusNumber = user?.busNumber;
  const activeBuses = allBuses.filter((b) => b.isActive);

  return (
    <View style={styles.webFallback}>
      <View style={styles.webMapMock}>
        <MaterialCommunityIcons name="map-search" size={40} color={Colors.primary + "60"} />
        <Text style={styles.webMapText}>Map view available on mobile</Text>
        <Text style={styles.webMapSub}>Scan the QR code to open in Expo Go</Text>
      </View>
      <View style={styles.busListWeb}>
        <Text style={styles.busListTitle}>Active Buses</Text>
        {activeBuses.map((bus) => {
          const isMyBus = bus.busNumber === myBusNumber;
          return (
            <View
              key={bus.busNumber}
              style={[styles.busListItem, { borderLeftColor: isMyBus ? Colors.busGreen : Colors.busYellow, backgroundColor: isMyBus ? Colors.busGreen + "12" : Colors.busYellow + "12" }]}
            >
              <MaterialCommunityIcons name="bus" size={20} color={isMyBus ? Colors.busGreen : Colors.busYellow} />
              <View style={{ flex: 1 }}>
                <Text style={styles.busListNum}>{bus.busNumber}{isMyBus ? " ⭐ (Your Bus)" : ""}</Text>
                <Text style={styles.busListDriver}>{bus.driverName ?? "No driver info"}</Text>
                <Text style={styles.busListCoords}>{bus.latitude.toFixed(4)}, {bus.longitude.toFixed(4)}</Text>
              </View>
              <View style={[styles.activeDot, { backgroundColor: Colors.busGreen }]} />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webFallback: { flex: 1, backgroundColor: Colors.background },
  webMapMock: { height: 180, backgroundColor: Colors.primary + "0A", borderBottomWidth: 1, borderBottomColor: Colors.border, justifyContent: "center", alignItems: "center", gap: 8 },
  webMapText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.textPrimary },
  webMapSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.textSecondary },
  busListWeb: { padding: 16, gap: 10 },
  busListTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.textSecondary, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 4 },
  busListItem: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: Colors.surface, borderRadius: 14, padding: 14, borderLeftWidth: 4 },
  busListNum: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.textPrimary },
  busListDriver: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.textSecondary, marginTop: 2 },
  busListCoords: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.textSecondary, marginTop: 2, opacity: 0.7 },
  activeDot: { width: 8, height: 8, borderRadius: 4 },
});
