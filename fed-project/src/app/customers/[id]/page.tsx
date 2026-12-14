import { Suspense } from "react";
import LoadingIndicator from "@/components/LoadingIndicator";
import CustomerDetail from "@/components/CustomerDetail";

type CustomerDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function CustomerDetailContent({
  params,
}: CustomerDetailPageProps) {
  const { id } = await params;

  return <CustomerDetail userId={id} />;
}

export default function CustomerDetailPage(props: CustomerDetailPageProps) {
  return (
    <Suspense fallback={<LoadingIndicator label="Loading customer" />}>
      <CustomerDetailContent params={props.params} />
    </Suspense>
  );
}
