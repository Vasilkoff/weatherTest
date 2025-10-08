import { LoginScreen } from "@/components/auth/loginScreen";
import { RegisterScreen } from "@/components/auth/RegisterScreen";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

const WelcomeScreen = () => {
  const [isLogin, setIsLogin] = useState(true);

  const switchToRegister = () => {
    setIsLogin(false);
  };

  const switchToLogin = () => {
    setIsLogin(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {isLogin ? (
          <LoginScreen onSwitchToRegister={switchToRegister} />
        ) : (
          <RegisterScreen onSwitchToLogin={switchToLogin} />
        )}
      </View>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
  },
});
