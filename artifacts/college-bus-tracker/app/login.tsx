import Colors from "@/constants/colors";
import { useAuth, UserRole } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login } = useAuth();
  const [role, setRole] = useState<UserRole>("student");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleRoleSwitch = (newRole: UserRole) => {
    setRole(newRole);
    setEmailOrPhone("");
    setError("");
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    setError("");
    if (!emailOrPhone.trim() || !password.trim()) {
      setError("Please fill in all fields");
      shake();
      return;
    }
    setIsLoading(true);
    try {
      await login({ emailOrPhone: emailOrPhone.trim(), password, role });
      router.replace("/");
    } catch (e: any) {
      setError(e.message ?? "Login failed. Please try again.");
      shake();
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  const isStudent = role === "student";
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad + 32, paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.topSection}>
          <View style={styles.logoMark}>
            <MaterialCommunityIcons name="bus-school" size={32} color={Colors.dark} />
          </View>
          <Text style={styles.appName}>Campus Ride</Text>
          <Text style={styles.tagline}>Track your college bus live</Text>
        </View>

        {/* Role toggle */}
        <View style={styles.roleRow}>
          <TouchableOpacity
            style={[styles.roleTab, isStudent && styles.roleTabActive]}
            onPress={() => handleRoleSwitch("student")}
            activeOpacity={0.75}
          >
            <Feather name="book-open" size={15} color={isStudent ? Colors.dark : Colors.textSecondary} />
            <Text style={[styles.roleTabText, isStudent && styles.roleTabTextActive]}>Student</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleTab, !isStudent && styles.roleTabActive]}
            onPress={() => handleRoleSwitch("driver")}
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="steering" size={16} color={!isStudent ? Colors.dark : Colors.textSecondary} />
            <Text style={[styles.roleTabText, !isStudent && styles.roleTabTextActive]}>Driver</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <Animated.View style={[styles.form, { transform: [{ translateX: shakeAnim }] }]}>
          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>{isStudent ? "Email or Mobile" : "Mobile or Email"}</Text>
            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                placeholder={isStudent ? "college@email.edu or 9876543210" : "9876543210 or email"}
                placeholderTextColor={Colors.textSecondary}
                value={emailOrPhone}
                onChangeText={(t) => { setEmailOrPhone(t); setError(""); }}
                keyboardType={!isStudent ? "phone-pad" : "email-address"}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputBox}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Enter password"
                placeholderTextColor={Colors.textSecondary}
                value={password}
                onChangeText={(t) => { setPassword(t); setError(""); }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {!!error && (
            <View style={styles.errorBox}>
              <Feather name="alert-circle" size={13} color={Colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.signInBtn, isLoading && { opacity: 0.75 }]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.dark} />
            ) : (
              <Text style={styles.signInText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {isStudent && (
            <View style={styles.hint}>
              <Text style={styles.hintText}>
                Use your college email or 10-digit mobile number
              </Text>
            </View>
          )}
        </Animated.View>

        <Text style={styles.demoNote}>Demo: any email/phone + any password</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  topSection: {
    alignItems: "center",
    marginBottom: 36,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  appName: {
    fontSize: 26,
    fontWeight: "700",
    color: Colors.dark,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    overflow: "hidden",
    marginBottom: 28,
    backgroundColor: Colors.surfaceAlt,
  },
  roleTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
  },
  roleTabActive: {
    backgroundColor: Colors.primary,
  },
  roleTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  roleTabTextActive: {
    color: Colors.dark,
  },
  form: {
    gap: 16,
  },
  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    height: 52,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.dark,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF2F2",
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    fontSize: 13,
    color: Colors.danger,
    flex: 1,
  },
  signInBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  signInText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.dark,
    letterSpacing: 0.2,
  },
  hint: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  hintText: {
    fontSize: 12,
    color: Colors.primaryDark,
    textAlign: "center",
  },
  demoNote: {
    textAlign: "center",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 28,
    opacity: 0.6,
  },
});
