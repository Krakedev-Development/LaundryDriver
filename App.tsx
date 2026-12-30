import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useFonts } from "expo-font";
import { enforceLightAppearance } from "./src/design-system/appearance";
import { fontAssets, fonts } from "./src/design-system/fonts";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AppProvider } from "./src/store/AppProvider";
import { MotionProvider } from "./src/design-system/MotionProvider";
import { TransitionOverlay } from "./src/design-system/motion/TransitionOverlay";
import { AppNavigation } from "./src/navigation/AppNavigation";
import { BootstrapState } from "./src/components/BootstrapState";
enforceLightAppearance();

function applyDefaultFont() {
  const base = { fontFamily: fonts.body };
  const text = Text as typeof Text & {
    defaultProps?: { style?: unknown };
  };
  const input = TextInput as typeof TextInput & {
    defaultProps?: { style?: unknown };
  };
  text.defaultProps = text.defaultProps ?? {};
  text.defaultProps.style = [base, text.defaultProps.style];
  input.defaultProps = input.defaultProps ?? {};
  input.defaultProps.style = [base, input.defaultProps.style];
}

export default function App() {
  const [loaded] = useFonts(fontAssets);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    applyDefaultFont();
    setReady(true);
  }, [loaded]);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <BootstrapState />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <MotionProvider>
        <AppProvider>
          <View style={{ flex: 1, backgroundColor: "#F5F8FC" }}>
            <AppNavigation />
            <TransitionOverlay />
          </View>
        </AppProvider>
      </MotionProvider>
    </SafeAreaProvider>
  );
}
