import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { stores, segments, storeSegments, uploadBatches } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { MappedStoreData, ColumnMapping } from "@/lib/upload";
import { getSegmentInfo } from "@/lib/ai/tapestry-knowledge";

interface IngestRequest {
  stores: MappedStoreData[];
  columnMapping: ColumnMapping;
  originalFilename?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: IngestRequest = await request.json();
    const { stores: mappedStores, columnMapping, originalFilename } = body;

    if (!mappedStores || mappedStores.length === 0) {
      return NextResponse.json(
        { error: "No store data provided" },
        { status: 400 }
      );
    }

    const [batch] = await db
      .insert(uploadBatches)
      .values({
        originalFilename: originalFilename ?? "upload.csv",
        storeCount: mappedStores.length,
        columnMapping: columnMapping as unknown as Record<string, unknown>,
      })
      .returning();

    if (!batch) {
      throw new Error("Failed to create upload batch");
    }

    const createdStores: Array<{ id: string; name: string }> = [];

    for (const mappedStore of mappedStores) {
      const [store] = await db
        .insert(stores)
        .values({
          name: mappedStore.storeName,
          clientStoreId: mappedStore.storeIdentifier,
          city: mappedStore.city,
          state: mappedStore.state,
          zipcode: mappedStore.zipcode,
          uploadBatchId: batch.id,
        })
        .returning({ id: stores.id, name: stores.name });

      if (!store) {
        throw new Error(`Failed to create store: ${mappedStore.storeName}`);
      }

      createdStores.push(store);

      for (const seg of mappedStore.segments) {
        let segment = await db.query.segments.findFirst({
          where: eq(segments.code, seg.code),
        });

        if (!segment) {
          const tapestryInfo = getSegmentInfo(seg.code);
          const [newSegment] = await db
            .insert(segments)
            .values({
              code: seg.code,
              name: seg.name || tapestryInfo?.name || seg.code,
              lifemodeGroup: tapestryInfo?.lifemodeGroup,
              urbanizationGroup: tapestryInfo?.urbanizationGroup,
              shortDescription: tapestryInfo?.shortDescription,
              tags: tapestryInfo?.traits,
            })
            .returning();

          if (!newSegment) {
            throw new Error(`Failed to create segment: ${seg.code}`);
          }
          segment = newSegment;
        }

        await db.insert(storeSegments).values({
          storeId: store.id,
          segmentId: segment.id,
          share: String(seg.share),
          indexVsUs: seg.indexVsUs ? String(seg.indexVsUs) : null,
          population: seg.population,
          households: seg.households,
          medianIncome: seg.medianIncome ? String(seg.medianIncome) : null,
          rank: seg.rank,
        });
      }
    }

    return NextResponse.json({
      success: true,
      batchId: batch.id,
      storeCount: createdStores.length,
      stores: createdStores,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to ingest data",
      },
      { status: 500 }
    );
  }
}
