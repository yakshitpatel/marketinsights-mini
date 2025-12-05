import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { stores, storeSegments, segments } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeId = searchParams.get("id");

    if (storeId) {
      const store = await db.query.stores.findFirst({
        where: eq(stores.id, storeId),
      });

      if (!store) {
        return NextResponse.json(
          { error: "Store not found" },
          { status: 404 }
        );
      }

      const storeSegs = await db
        .select({
          id: storeSegments.id,
          share: storeSegments.share,
          indexVsUs: storeSegments.indexVsUs,
          population: storeSegments.population,
          households: storeSegments.households,
          rank: storeSegments.rank,
          segment: {
            id: segments.id,
            code: segments.code,
            name: segments.name,
            lifemodeGroup: segments.lifemodeGroup,
            shortDescription: segments.shortDescription,
            tags: segments.tags,
          },
        })
        .from(storeSegments)
        .innerJoin(segments, eq(storeSegments.segmentId, segments.id))
        .where(eq(storeSegments.storeId, storeId))
        .orderBy(desc(storeSegments.share));

      return NextResponse.json({
        store,
        segments: storeSegs,
      });
    }

    const allStores = await db
      .select({
        id: stores.id,
        name: stores.name,
        city: stores.city,
        state: stores.state,
        createdAt: stores.createdAt,
      })
      .from(stores)
      .orderBy(desc(stores.createdAt));

    return NextResponse.json({ stores: allStores });
  } catch (error) {
    console.error("Stores fetch error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch stores",
      },
      { status: 500 }
    );
  }
}
