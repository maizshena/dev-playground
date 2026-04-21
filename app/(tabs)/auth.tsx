import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, View } from "react-native";
import {
    Button,
    Card,
    SegmentedButtons,
    Text,
    TextInput,
} from "react-native-paper";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("register");

  const router = useRouter();

  async function handleSubmit() {
    if (email === null || password === null) {
      Alert.alert("Error", "Email and Password cannot be empty");

      return;
    }

    if (mode === "register") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);

        return;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        Alert.alert("Error", error.message);
      }
    }

    router.replace("/screens/budget"); // automatically direct to budget screen after login or register
  }

  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      <Card>
        <Card.Content>
          <Text variant="headlineSmall">Authentication</Text>
          <Text variant="bodyMedium">Login or create a new account</Text>

          <SegmentedButtons
            value={mode}
            onValueChange={(v) => {
              setMode(v);
            }}
            buttons={[
              {
                value: "login",
                label: "Login",
              },
              {
                value: "register",
                label: "Register",
              },
            ]}
            style={{ marginBottom: 16 }}
          />
          <TextInput
            label="Email"
            placeholder="Input email"
            keyboardType="email-address"
            style={{ marginBottom: 16 }}
            onChangeText={(text) => setEmail(text)}
            value={email}
          />
          <TextInput
            label="Password"
            placeholder="Input Password"
            secureTextEntry
            style={{ marginBottom: 16 }}
            onChangeText={(text) => setPassword(text)}
            value={password}
          />

          <Button
            mode="contained"
            onPress={() => {
              handleSubmit();
            }}
          >
            {" "}
            Submit{" "}
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}
