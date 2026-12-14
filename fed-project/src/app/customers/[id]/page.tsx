import CustomerDetail from "@/components/CustomerDetail";

export const instant = false;

type CustomerDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { id } = await params;

  return <CustomerDetail userId={id} />;
}
