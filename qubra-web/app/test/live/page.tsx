import { LiveTestScreen } from "@/components/User/Test/LiveTestScreen";
import { Suspense } from "react";

export default function LiveTestPage() {
  return (
    <Suspense fallback={<div>Loading test...</div>}>
      <LiveTestScreen />
    </Suspense>
  );
}
