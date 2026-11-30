import { Redirect } from "expo-router";

// Start at welcome; the sign-in gate in _layout.tsx moves signed-in people on to the diary or onboarding.
export default function Index() {
  return <Redirect href="/welcome" />;
}
