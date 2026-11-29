
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";

export default function LoginScreen() {
  const router = useRouter();
const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert("Missing Information", "ইমেইল ও পাসওয়ার্ড লিখুন।");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert("Invalid Email", "সঠিক ইমেইল ঠিকানা লিখুন।");
      return;
    }

    try {
      setLoading(true);

      const { error } = await authClient.signIn.email({
        email: cleanEmail,
        password,
      });

      if (error) {
        Alert.alert("Login Failed", error.message);
        return;
      }

      Alert.alert("Welcome Back!", "আপনি সফলভাবে Login করেছেন।", [
        {
          text: "Continue",
          onPress: () => router.replace("/"),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Connection Error",
        error instanceof Error
          ? error.message
          : "সার্ভারের সঙ্গে সংযোগ করা যায়নি।"
      );
    } finally {
      setLoading(false);
    }
  }


async function handleGoogleLogin() {
  try {
    setGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      Alert.alert("Google Login Failed", error.message);
      return;
    }

    // On Android, the Expo browser returns after authentication.
    // On Web, Google OAuth redirects through the browser.
    router.replace("/");
  } catch (error) {
    Alert.alert(
      "Google Login Error",
      error instanceof Error
        ? error.message
        : "Google দিয়ে Login করা যায়নি।"
    );
  } finally {
    setGoogleLoading(false);
  }
}


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoBox}>
          <Text style={styles.logo}>🛍️</Text>
        </View>

        <Text style={styles.brand}>INDERJANI</Text>
        <Text style={styles.brandBn}>ইন্দারজানি অনলাইন বাজার</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome Back!</Text>
          <Text style={styles.subtitle}>
            Login to continue shopping
          </Text>
          <Text style={styles.subtitleBn}>
            আপনার অ্যাকাউন্টে প্রবেশ করুন
          </Text>

          <Text style={styles.label}>Email Address | ইমেইল</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password | পাসওয়ার্ড</Text>
          <View style={styles.passwordBox}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showPassword}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.primaryButton, loading && styles.disabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                Login | লগইন
              </Text>
            )}
          </Pressable>

          <Pressable
  style={[
    styles.googleButton,
    googleLoading && styles.disabled,
  ]}
  onPress={handleGoogleLogin}
  disabled={loading || googleLoading}
>
  {googleLoading ? (
    <ActivityIndicator color="#334155" />
  ) : (
    <Text style={styles.googleButtonText}>
      🌐 Continue with Google
    </Text>
  )}
</Pressable>

<Text style={styles.orText}>OR</Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?
            </Text>
            <Pressable onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.link}> Register Now</Text>
            </Pressable>
          </View>

          <Text style={styles.footerBn}>
            নতুন অ্যাকাউন্ট খুলতে Register করুন।
          </Text>
        </View>

        <Text style={styles.bottomText}>
          Shop Smart. Save More.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0FDF4",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22,
  },
  logoBox: {
    alignSelf: "center",
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#087F5B",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    fontSize: 38,
  },
  brand: {
    textAlign: "center",
    color: "#087F5B",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 12,
    letterSpacing: 2,
  },
  brandBn: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 25,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#DCFCE7",
  },
  heading: {
    fontSize: 25,
    fontWeight: "900",
    color: "#172B24",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 8,
    fontSize: 13,
  },
  subtitleBn: {
    textAlign: "center",
    color: "#087F5B",
    marginTop: 5,
    marginBottom: 25,
    fontSize: 12,
  },
  label: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 51,
    borderWidth: 1,
    borderColor: "#DDE5E0",
    borderRadius: 11,
    paddingHorizontal: 14,
    color: "#172B24",
    backgroundColor: "#FAFDFB",
  },
  passwordBox: {
    height: 51,
    borderWidth: 1,
    borderColor: "#DDE5E0",
    borderRadius: 11,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFDFB",
  },
  passwordInput: {
    flex: 1,
    color: "#172B24",
  },
  showPassword: {
    color: "#087F5B",
    fontWeight: "800",
    padding: 5,
  },
  primaryButton: {
    height: 52,
    backgroundColor: "#087F5B",
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },
  disabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 23,
  },
  footerText: {
    color: "#64748B",
    fontSize: 12,
  },
  link: {
    color: "#087F5B",
    fontSize: 12,
    fontWeight: "900",
  },
  footerBn: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 9,
  },
  bottomText: {
    color: "#087F5B",
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 25,
  },
  googleButton: {
  height: 52,
  backgroundColor: "#FFFFFF",
  borderRadius: 11,
  borderWidth: 1,
  borderColor: "#CBD5E1",
  justifyContent: "center",
  alignItems: "center",
  marginTop: 14,
},

googleButtonText: {
  color: "#334155",
  fontSize: 14,
  fontWeight: "800",
},

orText: {
  textAlign: "center",
  color: "#94A3B8",
  fontSize: 12,
  fontWeight: "800",
  marginTop: 18,
},
});
