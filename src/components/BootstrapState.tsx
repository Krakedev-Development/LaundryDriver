import { Text, View } from "react-native";
import { Button, colors, ui } from "./ui";
import { WasherMark } from "../design-system/motion/WasherMark";

export function BootstrapState({
  error = null,
  reset,
  retry,
}: {
  error?: string | null;
  reset?(): void;
  retry?(): void;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        gap: 16,
      }}
    >
      {error ? (
        <>
          <Text style={ui.error}>{error}</Text>
          {retry ? <Button label="Reintentar carga" onPress={retry} /> : null}
          {reset ? (
            <Button
              label="Restablecer datos locales"
              secondary
              onPress={reset}
            />
          ) : null}
        </>
      ) : (
        <>
          <WasherMark size={96} washing />
          <Text style={ui.muted}>Cargando Laundry...</Text>
        </>
      )}
    </View>
  );
}
