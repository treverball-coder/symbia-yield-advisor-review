import { AssumptionTracePanel } from "@/components/assumptions/AssumptionTracePanel";

type Trace = Parameters<typeof AssumptionTracePanel>[0]["trace"];

export function AssumptionTraceDrawer({ trace }: { trace: Trace }) {
  return <AssumptionTracePanel trace={trace} />;
}
