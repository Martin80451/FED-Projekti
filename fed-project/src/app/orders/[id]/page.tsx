import { Suspense } from "react";
import LoadingIndicator from "@/components/LoadingIndicator";
import OrderDetail from "@/components/OrderDetail";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function OrderDetailContent({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;

  return <OrderDetail orderId={id} />;
}

export default function OrderDetailPage(props: OrderDetailPageProps) {
  return (
    <Suspense fallback={<LoadingIndicator label="Loading order" />}>
      <OrderDetailContent params={props.params} />
    </Suspense>
  );
}