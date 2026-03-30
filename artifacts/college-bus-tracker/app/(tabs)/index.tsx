import BusMap from "@/components/BusMap";
import DriverPanel from "@/components/DriverPanel";
import NearbyBusAlert from "@/components/NearbyBusAlert";
import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useBus } from "@/context/BusContext";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { allBuses, myBus, nearbyDistance, isTracking } = useBus();
  const isDriver = user?.role === "driver";
  const activeBuses = allBuses.filter((b) => b.isActive);
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.root}>
      {/* Floating Header */}
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <View>
          <Text style={styles.headerTitle}>{isDriver ? "Driver View" : "Live Tracking"}</Text>
          <Text style={styles.headerSub}>
            {isDriver
              ? isTracking ? "Sharing location" : "Start your trip"
              : `${activeBuses.length} bus${activeBuses.length !== 1 ? "es" : ""} active`}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {!isDriver && nearbyDistance !== null && (
            <View style={[styles.distBadge, { backgroundColor: nearbyDistance <= 5 ? Colors.busGreen : Colors.primary }]}>
              <Text style={styles.distBadgeText}>{nearbyDistance.toFixed(1)} km</Text>
            </View>
          )}
          {isDriver && isTracking && (
            <View style={[styles.distBadge, { backgroundColor: Colors.busGreen }]}>
              <View style={styles.liveDot} />
              <Text style={styles.distBadgeText}>LIVE</Text>
            </View>
          )}
          <View style={styles.busBadge}>
            <MaterialCommunityIcons name="bus" size={13} color={Colors.dark} />
            <Text style={styles.busBadgeText}>{user?.busNumber}</Text>
          </View>
        </View>
      </View>

      {/* Full screen map */}
      <View style={styles.mapArea}>
        <BusMap />
      </View>

      {/* Proximity alert */}
      {!isDriver && <NearbyBusAlert />}

      {/* Bottom sheet */}
      {isDriver ? (
        <View style={[styles.sheet, { paddingBottom: bottomInset + 80 }]}>
          <View style={styles.handle} />
          <DriverPanel />
        </View>
      ) : (
        <View style={[styles.sheet, { paddingBottom: bottomInset + 80 }]}>
          <View style={styles.handle} />
          <StudentInfo myBus={myBus} activeBuses={activeBuses} myBusNumber={user?.busNumber} />
        </View>
      )}
    </View>
  );
}

function StudentInfo({ myBus, activeBuses, myBusNumber }: { myBus: any; activeBuses: any[]; myBusNumber?: string }) {
  if (!myBus) {
    return (
      <View style={styles.noBusRow}>
        <View style={styles.noBusIcon}>
          <MaterialCommunityIcons name="bus-alert" size={22} color={Colors.textSecondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.noBusTitle}>Your bus isn't active</Text>
          {activeBuses.length > 0 && (
            <Text style={styles.noBusSub}>Nearest: {activeBuses[0].busNumber}</Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View>
      {/* My bus card */}
      <View style={styles.busCard}>
        <View style={styles.busCardLeft}>
          <View style={styles.busIconCircle}>
            <MaterialCommunityIcons name="bus" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.busCardNum}>{myBus.busNumber}</Text>
            <Text style={styles.busCardDriver}>{myBus.driverName ?? "Driver on route"}</Text>
          </View>
        </View>
        <View style={styles.activePill}>
          <View style={styles.activeDot} />
          <Text style={styles.activePillText}>Active</Text>
        </View>
      </View>
      {/* Stats */}
      <View style={styles.statsRow}>
        <StatBox icon="map-marker-outline" label="Lat" value={myBus.latitude.toFixed(4)} />
        <StatBox icon="map-marker-radius-outline" label="Lng" value={myBus.longitude.toFixed(4)} />
        <StatBox icon="clock-outline" label="Updated" value="Now" />
      </View>
    </View>
  );
}

function StatBox({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <MaterialCommunityIcons name={icon as any} size={16} color={Colors.primaryDark} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: Colors.dark },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  distBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  distBadgeText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  busBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  busBadgeText: { fontSize: 11, fontWeight: "700", color: Colors.dark },
  mapArea: { flex: 1 },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.borderMid, alignSelf: "center", marginBottom: 14 },
  noBusRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  noBusIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surfaceAlt, justifyContent: "center", alignItems: "center" },
  noBusTitle: { fontSize: 14, fontWeight: "600", color: Colors.dark },
  noBusSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  busCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  busCardLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  busIconCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center" },
  busCardNum: { fontSize: 17, fontWeight: "700", color: Colors.dark },
  busCardDriver: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  activePill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#E8F5E9", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  activeDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.busGreen },
  activePillText: { fontSize: 11, fontWeight: "600", color: Colors.busGreen },
  statsRow: { flexDirection: "row", gap: 10 },
  statBox: { flex: 1, backgroundColor: Colors.surfaceAlt, borderRadius: 12, padding: 12, alignItems: "center", gap: 4, borderWidth: 1, borderColor: Colors.border },
  statValue: { fontSize: 12, fontWeight: "700", color: Colors.dark },
  statLabel: { fontSize: 9, color: Colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
});
