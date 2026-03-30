import BusMap from "@/components/BusMap";
import DriverPanel from "@/components/DriverPanel";
import NearbyBusAlert from "@/components/NearbyBusAlert";
import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useBus } from "@/context/BusContext";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const PANEL_HEIGHT = 300;

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { allBuses, myBus, nearbyDistance, isTracking } = useBus();
  const isDriver = user?.role === "driver";
  const [panelOpen, setPanelOpen] = useState(true);

  const activeBuses = allBuses.filter((b) => b.isActive);
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>
            {isDriver ? "Driver Dashboard" : "Bus Tracker"}
          </Text>
          <Text style={styles.headerSub}>
            {isDriver
              ? isTracking
                ? "Live • Sharing location"
                : "Tap to start your route"
              : `${activeBuses.length} buses active`}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {!isDriver && nearbyDistance !== null && (
            <View
              style={[
                styles.distBadge,
                {
                  backgroundColor:
                    nearbyDistance <= 5
                      ? Colors.success
                      : Colors.busYellow,
                },
              ]}
            >
              <Text style={styles.distBadgeText}>{nearbyDistance.toFixed(1)}km</Text>
            </View>
          )}
          {isDriver && isTracking && (
            <View style={[styles.distBadge, { backgroundColor: Colors.success }]}>
              <View style={styles.liveDot} />
              <Text style={styles.distBadgeText}>LIVE</Text>
            </View>
          )}
          <TouchableOpacity style={styles.busChip} activeOpacity={0.7}>
            <MaterialCommunityIcons name="bus" size={14} color={Colors.primary} />
            <Text style={styles.busChipText}>{user?.busNumber}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mapContainer}>
        <BusMap />
      </View>

      {!isDriver && <NearbyBusAlert />}

      {isDriver ? (
        <View style={[styles.driverSheet, { paddingBottom: bottomInset + 80 }]}>
          <View style={styles.sheetHandle} />
          <DriverPanel />
        </View>
      ) : (
        <View style={[styles.studentSheet, { paddingBottom: bottomInset + 80 }]}>
          <View style={styles.sheetHandle} />
          <StudentBusInfo myBus={myBus} activeBuses={activeBuses} myBusNumber={user?.busNumber} />
        </View>
      )}
    </View>
  );
}

function StudentBusInfo({
  myBus,
  activeBuses,
  myBusNumber,
}: {
  myBus: any;
  activeBuses: any[];
  myBusNumber?: string;
}) {
  if (!myBus) {
    return (
      <View style={styles.nobus}>
        <MaterialCommunityIcons name="bus-alert" size={28} color={Colors.textSecondary} />
        <Text style={styles.nobusText}>Your bus is not active right now</Text>
        {activeBuses.length > 0 && (
          <Text style={styles.nobusAlt}>
            Nearby bus: {activeBuses[0].busNumber}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={styles.busInfoCard}>
      <View style={styles.busInfoRow}>
        <View style={styles.busIconWrap}>
          <MaterialCommunityIcons name="bus" size={26} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.busInfoNum}>{myBus.busNumber}</Text>
          <Text style={styles.busInfoDriver}>{myBus.driverName ?? "Driver on route"}</Text>
        </View>
        <View style={styles.busPill}>
          <View style={styles.activeDot} />
          <Text style={styles.busPillText}>Active</Text>
        </View>
      </View>
      <View style={styles.statsRow}>
        <StatChip icon="map-marker" label="Latitude" value={myBus.latitude.toFixed(4)} />
        <StatChip icon="map-marker-radius" label="Longitude" value={myBus.longitude.toFixed(4)} />
        <StatChip icon="clock-outline" label="Updated" value="Just now" />
      </View>
    </View>
  );
}

function StatChip({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.statChip}>
      <MaterialCommunityIcons name={icon as any} size={16} color={Colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
    paddingBottom: 10,
    backgroundColor: Colors.surface + "EE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerLeft: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  distBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#fff",
  },
  distBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  busChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primary + "15",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.primary + "30",
  },
  busChipText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: Colors.primary,
  },
  mapContainer: {
    flex: 1,
  },
  driverSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
  },
  studentSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: "center",
    marginBottom: 14,
  },
  nobus: {
    alignItems: "center",
    padding: 16,
    gap: 8,
  },
  nobusText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.textSecondary,
    textAlign: "center",
  },
  nobusAlt: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.busYellow,
  },
  busInfoCard: {
    gap: 12,
  },
  busInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  busIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.busGreen,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.busGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  busInfoNum: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
  },
  busInfoDriver: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  busPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.success + "20",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.success,
  },
  busPillText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.success,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statChip: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
