import Colors from "@/constants/colors";
import { BusLocation, useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import React, { useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Circle, Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";

const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#f8f8f8" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#f0f0f0" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#d4e9f7" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#f0eeeb" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5f0e8" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
];

export default function BusMap() {
  const { user } = useAuth();
  const { allBuses, myBus, myLocation, isTracking } = useBus();
  const mapRef = useRef<MapView>(null);
  const myBusNumber = user?.busNumber;
  const activeBuses = allBuses.filter((b) => b.isActive);

  const initialRegion = myBus
    ? { latitude: myBus.latitude, longitude: myBus.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }
    : myLocation
    ? { latitude: myLocation.coords.latitude, longitude: myLocation.coords.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }
    : { latitude: 28.6139, longitude: 77.209, latitudeDelta: 0.04, longitudeDelta: 0.04 };

  const centerOnMyBus = () => {
    if (!mapRef.current) return;
    const lat = myBus?.latitude ?? myLocation?.coords.latitude;
    const lng = myBus?.longitude ?? myLocation?.coords.longitude;
    if (lat && lng) {
      mapRef.current.animateToRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        customMapStyle={MAP_STYLE}
        showsUserLocation={user?.role === "student"}
        showsMyLocationButton={false}
        showsCompass={false}
        showsTraffic={false}
        showsBuildings={false}
      >
        {/* Route line connecting all active buses */}
        {activeBuses.length > 1 && (
          <Polyline
            coordinates={activeBuses.map((b) => ({ latitude: b.latitude, longitude: b.longitude }))}
            strokeColor={Colors.primary}
            strokeWidth={3}
            lineDashPattern={[8, 4]}
          />
        )}

        {activeBuses.map((bus) => {
          const isMyBus = bus.busNumber === myBusNumber;
          return (
            <React.Fragment key={bus.busNumber}>
              {/* 5km radius circle for my bus */}
              {isMyBus && (
                <Circle
                  center={{ latitude: bus.latitude, longitude: bus.longitude }}
                  radius={5000}
                  fillColor={Colors.primary + "18"}
                  strokeColor={Colors.primary + "50"}
                  strokeWidth={1.5}
                />
              )}
              <Marker
                coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
                title={bus.busNumber}
                description={bus.driverName ?? ""}
                tracksViewChanges={false}
              >
                <BusPin isMyBus={isMyBus} busNumber={bus.busNumber} />
              </Marker>
            </React.Fragment>
          );
        })}

        {/* Driver location dot */}
        {myLocation && user?.role === "driver" && isTracking && (
          <Marker
            coordinate={{ latitude: myLocation.coords.latitude, longitude: myLocation.coords.longitude }}
            title="You"
            tracksViewChanges={false}
          >
            <View style={styles.driverPin}>
              <Feather name="navigation" size={14} color="#fff" />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Recenter button */}
      <TouchableOpacity style={styles.recenterBtn} onPress={centerOnMyBus} activeOpacity={0.8}>
        <Feather name="crosshair" size={18} color={Colors.dark} />
      </TouchableOpacity>

      {/* Legend */}
      <View style={styles.legend}>
        <LegendRow color={Colors.primary} label="Your bus" />
        <LegendRow color={Colors.borderMid} label="Other buses" />
      </View>
    </View>
  );
}

function BusPin({ isMyBus, busNumber }: { isMyBus: boolean; busNumber: string }) {
  return (
    <View style={styles.pinWrap}>
      <View style={[styles.pin, { backgroundColor: isMyBus ? Colors.primary : "#fff", borderColor: isMyBus ? Colors.primaryDark : Colors.borderMid }]}>
        <MaterialCommunityIcons name="bus" size={18} color={isMyBus ? Colors.dark : Colors.textSecondary} />
      </View>
      <View style={[styles.pinLabel, { backgroundColor: isMyBus ? Colors.dark : Colors.textSecondary }]}>
        <Text style={styles.pinLabelText}>{busNumber}</Text>
      </View>
      <View style={[styles.pinTail, { borderTopColor: isMyBus ? Colors.dark : Colors.textSecondary }]} />
    </View>
  );
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  pinWrap: { alignItems: "center" },
  pin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2.5,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 5,
  },
  pinLabel: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 2,
  },
  pinLabelText: { fontSize: 10, fontWeight: "700", color: "#fff" },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: 1,
  },
  driverPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.busGreen,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: Colors.busGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  recenterBtn: {
    position: "absolute",
    right: 14,
    bottom: 100,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  legend: {
    position: "absolute",
    left: 14,
    bottom: 100,
    backgroundColor: Colors.background + "F5",
    borderRadius: 12,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, color: Colors.textSecondary, fontWeight: "500" },
});
