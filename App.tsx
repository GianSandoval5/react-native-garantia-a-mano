import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { MobileLabWarrantyRepository } from "./src/features/warranties/data/mobilelabRepository";
import { WarrantyApp } from "./src/features/warranties/presentation/WarrantyApp";
import { WarrantyCaseStore } from "./src/features/warranties/presentation/store";

const endpoint =
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:4566"
    : "http://127.0.0.1:4566");

const store = new WarrantyCaseStore(new MobileLabWarrantyRepository(endpoint));

export default function App() {
  return (
    <SafeAreaProvider>
      <WarrantyApp store={store} endpoint={endpoint} />
    </SafeAreaProvider>
  );
}
