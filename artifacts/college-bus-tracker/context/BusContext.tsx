import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
// expo-location polyfilled for web via the expo polyfill
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Alert, Platform } from "react-native";
import { useAuth } from "./AuthContext";

export interface BusLocation {
  busNumber: string;
  latitude: number;
  longitude: number;
  driverName?: string;
  isActive: boolean;
  lastUpdated: number;
  role?: string;
}

interface BusContextType {
  myLocation: Location.LocationObject | null;
  allBuses: BusLocation[];
  myBus: BusLocation | null;
  isTracking: boolean;
  nearbyAlert: boolean;
  nearbyDistance: number | null;
  startTracking: () => Promise<void>;
  stopTracking: () => void;
  locationPermission: boolean;
}

const BusContext = createContext<BusContextType | null>(null);
const BUSES_STORAGE_KEY = "@college_bus_locations";
const ALERT_DISTANCE_KM = 5;

function getDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const DEMO_BUSES: BusLocation[] = [
  {
    busNumber: "BUS-01",
    latitude: 28.6139,
    longitude: 77.2090,
    driverName: "Rajesh Kumar",
    isActive: true,
    lastUpdated: Date.now(),
  },
  {
    busNumber: "BUS-02",
    latitude: 28.6229,
    longitude: 77.2082,
    driverName: "Priya Singh",
    isActive: true,
    lastUpdated: Date.now(),
  },
  {
    busNumber: "BUS-03",
    latitude: 28.6150,
    longitude: 77.2170,
    driverName: "Amit Sharma",
    isActive: false,
    lastUpdated: Date.now() - 600000,
  },
];

export function BusProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [myLocation, setMyLocation] = useState<Location.LocationObject | null>(null);
  const [allBuses, setAllBuses] = useState<BusLocation[]>(DEMO_BUSES);
  const [isTracking, setIsTracking] = useState(false);
  const [nearbyAlert, setNearbyAlert] = useState(false);
  const [nearbyDistance, setNearbyDistance] = useState<number | null>(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const alertShown = useRef(false);
  const simulationInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const myBus =
    user?.busNumber
      ? allBuses.find((b) => b.busNumber === user.busNumber) ?? null
      : null;

  useEffect(() => {
    requestPermission();
    loadBuses();
    startSimulation();
    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, []);

  const requestPermission = async () => {
    try {
      if (Platform.OS === "web") {
        setLocationPermission(true);
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === "granted");
      if (status === "granted") {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setMyLocation(loc);
      }
    } catch {}
  };

  const loadBuses = async () => {
    try {
      const stored = await AsyncStorage.getItem(BUSES_STORAGE_KEY);
      if (stored) {
        const buses: BusLocation[] = JSON.parse(stored);
        const now = Date.now();
        const fresh = buses.filter((b) => now - b.lastUpdated < 300000);
        setAllBuses((prev) => {
          const map = new Map(prev.map((b) => [b.busNumber, b]));
          fresh.forEach((b) => map.set(b.busNumber, b));
          return Array.from(map.values());
        });
      }
    } catch {}
  };

  const startSimulation = () => {
    simulationInterval.current = setInterval(() => {
      setAllBuses((prev) =>
        prev.map((bus) =>
          bus.isActive
            ? {
                ...bus,
                latitude: bus.latitude + (Math.random() - 0.5) * 0.002,
                longitude: bus.longitude + (Math.random() - 0.5) * 0.002,
                lastUpdated: Date.now(),
              }
            : bus
        )
      );
    }, 5000);
  };

  useEffect(() => {
    if (!myLocation || !myBus || user?.role !== "student") return;
    const dist = getDistanceKm(
      myLocation.coords.latitude,
      myLocation.coords.longitude,
      myBus.latitude,
      myBus.longitude
    );
    setNearbyDistance(dist);
    if (dist <= ALERT_DISTANCE_KM && !alertShown.current) {
      alertShown.current = true;
      setNearbyAlert(true);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        "🚌 Bus is Nearby!",
        `Your bus ${user.busNumber} is ${dist.toFixed(1)} km away. Get ready!`,
        [{ text: "Got it!", onPress: () => setNearbyAlert(false) }]
      );
    } else if (dist > ALERT_DISTANCE_KM) {
      alertShown.current = false;
    }
  }, [myLocation, myBus, user]);

  const startTracking = useCallback(async () => {
    if (!user || user.role !== "driver") return;
    if (Platform.OS === "web") {
      setIsTracking(true);
      const myBusData: BusLocation = {
        busNumber: user.busNumber ?? "BUS-00",
        latitude: 28.6139 + (Math.random() - 0.5) * 0.05,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.05,
        driverName: user.name,
        isActive: true,
        lastUpdated: Date.now(),
        role: "driver",
      };
      setAllBuses((prev) => {
        const map = new Map(prev.map((b) => [b.busNumber, b]));
        map.set(myBusData.busNumber, myBusData);
        return Array.from(map.values());
      });
      await AsyncStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify([myBusData]));
      return;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Location permission is required to share your bus location.");
      return;
    }

    setIsTracking(true);
    locationSub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 50 },
      async (loc) => {
        setMyLocation(loc);
        const busData: BusLocation = {
          busNumber: user.busNumber ?? "BUS-00",
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          driverName: user.name,
          isActive: true,
          lastUpdated: Date.now(),
          role: "driver",
        };
        setAllBuses((prev) => {
          const map = new Map(prev.map((b) => [b.busNumber, b]));
          map.set(busData.busNumber, busData);
          return Array.from(map.values());
        });
        try {
          await AsyncStorage.setItem(BUSES_STORAGE_KEY, JSON.stringify([busData]));
        } catch {}
      }
    );
  }, [user]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
    if (locationSub.current) {
      locationSub.current.remove();
      locationSub.current = null;
    }
    if (user?.busNumber) {
      setAllBuses((prev) =>
        prev.map((b) =>
          b.busNumber === user.busNumber ? { ...b, isActive: false } : b
        )
      );
    }
  }, [user]);

  return (
    <BusContext.Provider
      value={{
        myLocation,
        allBuses,
        myBus,
        isTracking,
        nearbyAlert,
        nearbyDistance,
        startTracking,
        stopTracking,
        locationPermission,
      }}
    >
      {children}
    </BusContext.Provider>
  );
}

export function useBus() {
  const ctx = useContext(BusContext);
  if (!ctx) throw new Error("useBus must be used inside BusProvider");
  return ctx;
}
