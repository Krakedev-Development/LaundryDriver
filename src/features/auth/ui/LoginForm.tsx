import { LoginAccessOptions } from "./LoginAccessOptions";
import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Page } from "../../../components/Page";
import { Button, Card, Field, useAction } from "../../../components/ui";
import { LoginBrand, loginColors, loginStyles } from "../../../components/LoginPresentation";
import { passwordHash } from "../../../services/passwordHash";
import { MotionSection } from "../../../design-system/MotionProvider";
import { tactile } from "../../../design-system/interaction";
export function LoginForm({
  onLogin,
  onRegister,
  onForgotPassword,
  notice,
}: {
  onLogin(email: string, hash: string, password: string): void | Promise<void>;
  onRegister?: () => void;
  // Sin esta función (p. ej. choferes, que gestiona el administrador) se muestra soporte.
  onForgotPassword?: () => void;
  notice?: ReactNode;
}) {
  const a = useAction();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  return (
    <Page backgroundColor={loginColors.background} contentContainerStyle={loginStyles.page}>
      <LoginBrand />
      <View style={loginStyles.content}>
        <MotionSection>
        <View style={loginStyles.panels}>
        <Card style={loginStyles.form}>
          <Field
            label="Correo electrónico"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
            testID="login_email_input"
            leadingIcon="mail-outline"
            labelAccessory={<Text style={loginStyles.required}>Requerido</Text>}
            style={loginStyles.input}
          />
          <Field
            label="Contraseña"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            value={password}
            onChangeText={setPassword}
            testID="login_password_input"
            leadingIcon="lock-closed-outline"
            style={loginStyles.input}
            labelAccessory={
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                style={({ pressed }) => [loginStyles.forgot, pressed && { opacity: 0.8 }]}
                testID="login_forgot_password"
                onPress={() => {
                  tactile("selection");
                  onForgotPassword
                    ? onForgotPassword()
                    : a.run(
                        () => {},
                        "Para recuperar el acceso, contacta a soporte@laundryfresh.com.",
                      );
                }}
              >
                <Text style={[loginStyles.forgotText, { color: loginColors.primary }]}>¿Olvidaste tu contraseña?</Text>
              </Pressable>
            }
          />
          {a.feedback}
          <Button
            label="Iniciar sesión"
            icon="arrow-forward"
            disabled={!email.trim() || !password}
            busy={a.busy}
            testID="login_submit_button"
            style={loginStyles.submit}
            onPress={() => {
              void a.asyncRun(async () => {
                const hash = await passwordHash(password);
                await onLogin(email, hash, password);
              });
            }}
          />
        </Card>
        {notice ? <View style={loginStyles.accessNotice}>{notice}</View> : null}
        <LoginAccessOptions onRegister={onRegister} />
        </View>
        </MotionSection>
      </View>
      <View style={loginStyles.footer}>
        <Text style={loginStyles.footerText}>CFL Laundry Clean & Fresh · Cuidado experto de tus prendas</Text>
      </View>
    </Page>
  );
}
