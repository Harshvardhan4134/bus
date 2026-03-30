import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type UserRole = "student" | "driver";

export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: UserRole;
  busNumber?: string;
  collegeId?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: {
    emailOrPhone: string;
    password: string;
    role: UserRole;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  setBusNumber: (busNumber: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "@college_bus_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(
    async (credentials: {
      emailOrPhone: string;
      password: string;
      role: UserRole;
    }) => {
      const isEmail = credentials.emailOrPhone.includes("@");

      if (
        credentials.role === "student" &&
        !isEmail &&
        !/^\d{10}$/.test(credentials.emailOrPhone)
      ) {
        throw new Error(
          "Students must log in with college email or 10-digit mobile number"
        );
      }

      if (
        credentials.role === "student" &&
        isEmail &&
        !credentials.emailOrPhone.endsWith(".edu") &&
        !credentials.emailOrPhone.includes("college") &&
        !credentials.emailOrPhone.includes("university") &&
        !credentials.emailOrPhone.includes("ac.in") &&
        !credentials.emailOrPhone.includes("edu")
      ) {
        const emailParts = credentials.emailOrPhone.split("@");
        if (
          emailParts.length < 2 ||
          !emailParts[1].includes(".")
        ) {
          throw new Error("Please use your college email address");
        }
      }

      const generatedId = Date.now().toString() + Math.random().toString(36).substr(2, 9);

      const newUser: User = {
        id: generatedId,
        name: isEmail
          ? credentials.emailOrPhone.split("@")[0].replace(/[._]/g, " ")
          : `User ${credentials.emailOrPhone.slice(-4)}`,
        email: isEmail ? credentials.emailOrPhone : undefined,
        phone: !isEmail ? credentials.emailOrPhone : undefined,
        role: credentials.role,
        busNumber: undefined,
        collegeId: isEmail ? credentials.emailOrPhone.split("@")[1] : undefined,
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
    },
    []
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateUser = useCallback(
    async (updates: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...updates };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setUser(updated);
    },
    [user]
  );

  const setBusNumber = useCallback(
    async (busNumber: string) => {
      await updateUser({ busNumber });
    },
    [updateUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
        setBusNumber,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
