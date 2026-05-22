import { LiveTestScreen } from "@/components/User/Test/LiveTestScreen";

export default async function LiveTestPage(props: { params: Promise<{ sessionId: string }> }) {
  const params = await props.params;
  return <LiveTestScreen sessionId={params.sessionId} />;
}
