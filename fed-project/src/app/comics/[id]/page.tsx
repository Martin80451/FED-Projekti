import { Suspense } from "react";
import { notFound } from "next/navigation";
import LoadingIndicator from "@/components/LoadingIndicator";
import ComicDetail from "../../../components/ComicDetail";

type ComicDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function ComicDetailContent({
  params,
}: ComicDetailPageProps) {
  const { id } = await params;
  const bookId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(bookId)) {
    notFound();
  }

  return <ComicDetail bookId={bookId} />;
}

export default function ComicDetailPage(props: ComicDetailPageProps) {
  return (
    <Suspense fallback={<LoadingIndicator label="Loading comic" />}>
      <ComicDetailContent params={props.params} />
    </Suspense>
  );
}
