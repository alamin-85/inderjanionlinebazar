
import { DarkTheme, DefaultTheme, ThemeProvider, Slot } from "expo-router";
import { useColorScheme } from "react-native";

export default function TabsLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider
      value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <Slot />
    </ThemeProvider>
  );
}
