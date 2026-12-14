import { notFound } from "next/navigation";
import ComicDetail from "../../../components/ComicDetail";

export const instant = false;

type ComicDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ComicDetailPage({
  params,
}: ComicDetailPageProps) {
  const { id } = await params;
  const bookId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(bookId)) {
    notFound();
  }

  return <ComicDetail bookId={bookId} />;
}
