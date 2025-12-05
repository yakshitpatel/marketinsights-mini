import { NextRequest, NextResponse } from "next/server";
import { getStoreInsights } from "@/lib/ai/insights";
import { renderReport, generatePdfFromHtml, wrapHtmlForPdf } from "@/lib/reports";
import { uploadPdf } from "@/lib/blob/client";
import { getSegmentInfo } from "@/lib/ai/tapestry-knowledge";
import type { MappedStoreData } from "@/lib/upload";
import type { ReportType, ReportData, StoreWithSegments } from "@/lib/reports";
import type { InsightGenerationParams, StoreSegmentData } from "@/lib/ai/types";

interface GenerateRequest {
  store: MappedStoreData;
  reportType: ReportType;
  goal: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { store, reportType, goal } = body;

    if (!store || !reportType || !goal) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const segmentData: StoreSegmentData[] = store.segments.map((seg) => {
      const tapestryInfo = getSegmentInfo(seg.code);
      return {
        segmentCode: seg.code,
        segmentName: seg.name || tapestryInfo?.name || seg.code,
        share: seg.share,
        indexVsUs: seg.indexVsUs,
        population: seg.population,
        households: seg.households,
        shortDescription: tapestryInfo?.shortDescription,
        lifemodeGroup: tapestryInfo?.lifemodeGroup,
        tags: tapestryInfo?.traits,
      };
    });

    const insightParams: InsightGenerationParams = {
      storeName: store.storeName,
      storeLocation: [store.city, store.state].filter(Boolean).join(", "),
      segments: segmentData,
      goal,
      reportType,
    };

    const insights = await getStoreInsights(insightParams);

    const storeWithSegments: StoreWithSegments = {
      store: {
        id: store.storeIdentifier,
        name: store.storeName,
        clientStoreId: store.storeIdentifier,
        code: null,
        city: store.city ?? null,
        state: store.state ?? null,
        country: null,
        zipcode: store.zipcode ?? null,
        uploadBatchId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      segments: store.segments.map((seg, index) => {
        const tapestryInfo = getSegmentInfo(seg.code);
        return {
          segment: {
            id: seg.code,
            code: seg.code,
            name: seg.name || tapestryInfo?.name || seg.code,
            lifemodeGroup: tapestryInfo?.lifemodeGroup ?? null,
            urbanizationGroup: tapestryInfo?.urbanizationGroup ?? null,
            shortDescription: tapestryInfo?.shortDescription ?? null,
            fullDescription: null,
            demographics: tapestryInfo?.demographics ?? null,
            tags: tapestryInfo?.traits ?? null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          share: seg.share,
          indexVsUs: seg.indexVsUs,
          population: seg.population,
          households: seg.households,
          rank: seg.rank ?? index + 1,
        };
      }),
    };

    const reportData: ReportData = {
      config: {
        type: reportType,
        goal,
      },
      store: storeWithSegments,
      insights,
      generatedAt: new Date(),
    };

    const htmlContent = renderReport(reportData);
    const fullHtml = wrapHtmlForPdf(
      htmlContent,
      `${store.storeName} - Market Analysis Report`
    );

    const pdfBuffer = await generatePdfFromHtml(fullHtml);

    const uploadResult = await uploadPdf(pdfBuffer, store.storeName, reportType);

    return NextResponse.json({
      success: true,
      pdfUrl: uploadResult.url,
      insights,
    });
  } catch (error) {
    console.error("Report generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate report",
      },
      { status: 500 }
    );
  }
}
