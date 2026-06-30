import { Suspense } from "react";
import SubscriptionsContent from "./subscriptions-content";

export default function Subscriptions() {
  return (
    <Suspense fallback={<div>Loading subscriptions...</div>}>
      <SubscriptionsContent />
    </Suspense>
  );
}
