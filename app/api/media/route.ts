import { getMedia } from "@/lib/queries/media";
import { parseMediaSearchParams } from "@/lib/utils/mediaFilters";

const MEDIA_PAGE_SIZE = 12;

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const params = Object.fromEntries(searchParams.entries());
  const filters = parseMediaSearchParams(params);
  const result = await getMedia({ ...filters, pageSize: MEDIA_PAGE_SIZE });

  return Response.json({
    ...result,
    page: filters.page,
  });
}
