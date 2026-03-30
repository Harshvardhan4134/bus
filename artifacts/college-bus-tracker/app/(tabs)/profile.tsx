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

  const handleLogout = async () => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm("Are you sure you want to log out?");
      if (!confirmed) return;
      await logout();
      router.replace("/login");
    } else {
      Alert.alert("Log Out", "Are you sure you want to log out?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            await logout();
            router.replace("/login");
          },
        },
      ]);
    }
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
      {/* Profile card */}
      <View style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: Colors.primary }]}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0)?.toUpperCase() ?? "?"}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name ?? "Campus Rider"}</Text>
        <Text style={styles.email}>{user?.email ?? user?.phone ?? "—"}</Text>
        <View style={styles.roleBadge}>
          <MaterialCommunityIcons
            name={isDriver ? "steering" : "school"}
            size={13}
            color={Colors.dark}
          />
          <Text style={styles.roleText}>
            {isDriver ? "Bus Driver" : "Student"}
          </Text>
        </View>
      </View>

      {/* Bus */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Bus</Text>
        <TouchableOpacity style={styles.row} onPress={() => router.push("/setup-bus")} activeOpacity={0.7}>
          <View style={styles.rowLeft}>
            <View style={[styles.rowIcon, { backgroundColor: Colors.primaryLight }]}>
              <MaterialCommunityIcons name="bus" size={18} color={Colors.primaryDark} />
            </View>
            <View>
              <Text style={styles.rowTitle}>My Bus Number</Text>
              <Text style={styles.rowSub}>{user?.busNumber ?? "Not set"}</Text>
            </View>
          </View>
          <Feather name="edit-2" size={15} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Account */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <InfoRow icon="mail" label="Email" value={user?.email ?? "Not set"} />
        <InfoRow icon="phone" label="Mobile" value={user?.phone ?? "Not set"} last />
      </View>

      {/* Driver features */}
      {isDriver && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Driver</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.rowIcon, { backgroundColor: "#E8F5E9" }]}>
                <MaterialCommunityIcons name="map-marker-radius" size={18} color={Colors.busGreen} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Live Location Sharing</Text>
                <Text style={styles.rowSub}>Shared with college admin</Text>
              </View>
            </View>
            <View style={styles.onPill}>
              <Text style={styles.onPillText}>ON</Text>
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Feather name="log-out" size={16} color={Colors.danger} />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Campus Ride v1.0.0</Text>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, last }: { icon: string; label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <View style={styles.rowLeft}>
        <View style={[styles.rowIcon, { backgroundColor: Colors.primaryLight }]}>
          <Feather name={icon as any} size={16} color={Colors.primaryDark} />
        </View>
        <View>
          <Text style={styles.rowTitle}>{label}</Text>
          <Text style={styles.rowSub}>{value}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surfaceAlt },
  scroll: { paddingHorizontal: 16, gap: 16 },
  profileCard: {
    backgroundColor: Colors.background,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  avatarText: { fontSize: 34, fontWeight: "700", color: Colors.dark },
  name: { fontSize: 20, fontWeight: "700", color: Colors.dark },
  email: { fontSize: 13, color: Colors.textSecondary },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  roleText: { fontSize: 12, fontWeight: "600", color: Colors.dark },
  section: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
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
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  rowIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  rowTitle: { fontSize: 14, fontWeight: "500", color: Colors.dark },
  rowSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  onPill: { backgroundColor: "#E8F5E9", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  onPillText: { fontSize: 11, fontWeight: "700", color: Colors.busGreen },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.danger + "40",
  },
  logoutText: { fontSize: 15, fontWeight: "600", color: Colors.danger },
  version: { textAlign: "center", fontSize: 11, color: Colors.textSecondary, opacity: 0.5 },
});
