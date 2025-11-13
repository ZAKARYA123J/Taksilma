import SplashScreenComponent from "@/components/splashscreen";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import "react-native-reanimated";

export const unstable_settings = {
  anchor: "(tabs)",
};

SplashScreen.hideAsync()
export default function RootLayout() {
  const [ready,setReady]=useState(false)
  const colorScheme = useColorScheme();
if(!ready){
  return <SplashScreenComponent onFinish={()=>setReady(true)}/>
}
  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
        <Stack.Screen
          name="cartscreen"
        />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
