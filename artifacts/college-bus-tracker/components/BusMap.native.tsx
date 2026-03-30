import Colors from "@/constants/colors";
import { BusLocation, useBus } from "@/context/BusContext";
import { useAuth } from "@/context/AuthContext";
import React, { useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { MaterialCommunityIcons, Feather } from "@expo/vector-icons";

export default function BusMap() {
  const { user } = useAuth();
  const { allBuses, myBus, myLocation, isTracking } = useBus();
  const mapRef = useRef<MapView>(null);
  const myBusNumber = user?.busNumber;
  const activeBuses = allBuses.filter((b) => b.isActive);

  const initialRegion = myBus
    ? { latitude: myBus.latitude, longitude: myBus.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : myLocation
    ? { latitude: myLocation.coords.latitude, longitude: myLocation.coords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : { latitude: 28.6139, longitude: 77.209, latitudeDelta: 0.05, longitudeDelta: 0.05 };

  const centerOnMyBus = () => {
    if (!mapRef.current) return;
    const target = myBus ?? (myLocation ? { latitude: myLocation.coords.latitude, longitude: myLocation.coords.longitude } : null);
    if (target) {
      mapRef.current.animateToRegion({ latitude: (target as any).latitude, longitude: (target as any).longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={initialRegion}
        showsUserLocation={user?.role === "student"}
        showsMyLocationButton={false}
        showsCompass
      >
        {activeBuses.map((bus) => {
          const isMyBus = bus.busNumber === myBusNumber;
          return (
            <React.Fragment key={bus.busNumber}>
              <Marker coordinate={{ latitude: bus.latitude, longitude: bus.longitude }} title={bus.busNumber} description={bus.driverName ?? ""}>
                <View style={[styles.busMarker, { backgroundColor: isMyBus ? Colors.busGreen : Colors.busYellow }]}>
                  <MaterialCommunityIcons name="bus" size={18} color="#fff" />
                  <Text style={styles.markerText}>{bus.busNumber}</Text>
                </View>
              </Marker>
              {isMyBus && (
                <Circle
                  center={{ latitude: bus.latitude, longitude: bus.longitude }}
                  radius={5000}
                  fillColor={Colors.busGreen + "20"}
                  strokeColor={Colors.busGreen + "60"}
                  strokeWidth={1.5}
                />
              )}
            </React.Fragment>
          );
        })}
        {myLocation && user?.role === "driver" && isTracking && (
          <Marker coordinate={{ latitude: myLocation.coords.latitude, longitude: myLocation.coords.longitude }} title="Your Location">
            <View style={styles.driverDot}>
              <Feather name="navigation" size={16} color="#fff" />
            </View>
          </Marker>
        )}
      </MapView>

      <TouchableOpacity style={styles.centerBtn} onPress={centerOnMyBus} activeOpacity={0.8}>
        <Feather name="crosshair" size={20} color={Colors.primary} />
      </TouchableOpacity>

      <View style={styles.legend}>
        <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: Colors.busGreen }]} /><Text style={styles.legendText}>Your bus</Text></View>
        <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: Colors.busYellow }]} /><Text style={styles.legendText}>Other buses</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  busMarker: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 10, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 5 },
  markerText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  driverDot: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: "#fff" },
  centerBtn: { position: "absolute", right: 14, bottom: 90, width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface, justifyContent: "center", alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  legend: { position: "absolute", left: 14, bottom: 90, backgroundColor: Colors.surface + "EE", borderRadius: 12, padding: 10, gap: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontSize: 11, fontFamily: "Inter_500Medium", color: Colors.textPrimary },
});
