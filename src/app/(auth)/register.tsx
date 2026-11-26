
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

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      Alert.alert("Missing Information", "সবগুলো তথ্য পূরণ করুন।");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert("Invalid Email", "সঠিক ইমেইল ঠিকানা লিখুন।");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Weak Password", "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "দুটি পাসওয়ার্ড মিলছে না।");
      return;
    }

    try {
      setLoading(true);

      const { error } = await authClient.signUp.email({
        name: cleanName,
        email: cleanEmail,
        password,
      });

      if (error) {
        Alert.alert("Registration Failed", error.message);
        return;
      }

      Alert.alert(
        "Registration Successful!",
        "আপনার অ্যাকাউন্ট তৈরি হয়েছে।",
        [
          {
            text: "Continue",
            onPress: () => router.replace("/"),
          },
        ]
      );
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
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subtitle}>
            Join us and start shopping
          </Text>
          <Text style={styles.subtitleBn}>
            নতুন অ্যাকাউন্ট তৈরি করুন
          </Text>

          <Text style={styles.label}>Full Name | পুরো নাম</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor="#94A3B8"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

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
              placeholder="Minimum 8 characters"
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

          <Text style={styles.label}>Confirm Password | আবার লিখুন</Text>
          <TextInput
            style={styles.input}
            placeholder="Confirm your password"
            placeholderTextColor="#94A3B8"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />

          <Pressable
            style={[styles.primaryButton, loading && styles.disabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                Create Account | নিবন্ধন করুন
              </Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account?
            </Text>
            <Pressable onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.link}> Login</Text>
            </Pressable>
          </View>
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
    marginBottom: 22,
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
    marginBottom: 15,
    fontSize: 12,
  },
  label: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    height: 49,
    borderWidth: 1,
    borderColor: "#DDE5E0",
    borderRadius: 11,
    paddingHorizontal: 14,
    color: "#172B24",
    backgroundColor: "#FAFDFB",
  },
  passwordBox: {
    height: 49,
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
    marginTop: 24,
  },
  disabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 22,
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
  bottomText: {
    color: "#087F5B",
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 22,
  },
});
