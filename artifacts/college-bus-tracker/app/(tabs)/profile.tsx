import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const isDriver = user?.role === "driver";

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          if (Platform.OS !== "web") await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const handleChangeBus = () => {
    router.push("/setup-bus");
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isDriver ? Colors.warning : Colors.primary },
          ]}
        >
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0)?.toUpperCase() ?? "?"}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name ?? "Unknown"}</Text>
        <Text style={styles.email}>{user?.email ?? user?.phone ?? "—"}</Text>
        <View
          style={[
            styles.roleBadge,
            { backgroundColor: isDriver ? Colors.warning + "20" : Colors.primary + "20" },
          ]}
        >
          <MaterialCommunityIcons
            name={isDriver ? "truck" : "school"}
            size={14}
            color={isDriver ? Colors.warning : Colors.primary}
          />
          <Text
            style={[
              styles.roleText,
              { color: isDriver ? Colors.warning : Colors.primary },
            ]}
          >
            {isDriver ? "Bus Driver" : "Student"}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Bus Information</Text>
        <TouchableOpacity style={styles.row} onPress={handleChangeBus} activeOpacity={0.7}>
          <View style={styles.rowLeft}>
            <View style={[styles.rowIcon, { backgroundColor: Colors.busGreen + "20" }]}>
              <MaterialCommunityIcons name="bus" size={18} color={Colors.busGreen} />
            </View>
            <View>
              <Text style={styles.rowTitle}>My Bus</Text>
              <Text style={styles.rowSub}>{user?.busNumber ?? "Not set"}</Text>
            </View>
          </View>
          <View style={styles.rowRight}>
            <Feather name="edit-2" size={16} color={Colors.textSecondary} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={[styles.rowIcon, { backgroundColor: Colors.primary + "20" }]}>
              <Feather name="mail" size={18} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Email</Text>
              <Text style={styles.rowSub}>{user?.email ?? "Not set"}</Text>
            </View>
          </View>
        </View>
        <View style={[styles.row, { borderBottomWidth: 0 }]}>
          <View style={styles.rowLeft}>
            <View style={[styles.rowIcon, { backgroundColor: Colors.primary + "20" }]}>
              <Feather name="phone" size={18} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.rowTitle}>Mobile</Text>
              <Text style={styles.rowSub}>{user?.phone ?? "Not set"}</Text>
            </View>
          </View>
        </View>
      </View>

      {isDriver && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Driver Features</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIcon, { backgroundColor: Colors.success + "20" }]}>
                <MaterialCommunityIcons name="map-marker-radius" size={18} color={Colors.success} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Live Location Sharing</Text>
                <Text style={styles.rowSub}>Shared with college admin</Text>
              </View>
            </View>
            <View style={[styles.activePill, { backgroundColor: Colors.success + "20" }]}>
              <Text style={[styles.activePillText, { color: Colors.success }]}>ON</Text>
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Feather name="log-out" size={18} color={Colors.danger} />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Campus Ride v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: 16,
    gap: 16,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  name: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
    textTransform: "capitalize",
  },
  email: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 4,
  },
  roleText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  rowTitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.textPrimary,
  },
  rowSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginTop: 1,
  },
  rowRight: {
    padding: 4,
  },
  activePill: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activePillText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.danger + "12",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.danger + "30",
  },
  logoutText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.danger,
  },
  version: {
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    opacity: 0.6,
    marginTop: 4,
  },
});
