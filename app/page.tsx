import Link from "next/link";
import { FileUp, BarChart3, FileText, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Market Intelligence Reports
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload your Esri Tapestry segmentation data and generate
            AI-powered reports with actionable insights tailored to your
            marketing goals.
          </p>
        </div>

        <div className="flex justify-center mb-12">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <FileUp className="w-5 h-5" />
            Upload Data
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <FeatureCard
            icon={<FileUp className="w-6 h-6" />}
            title="Easy Upload"
            description="Upload Excel or CSV files with your Tapestry segment data. Map columns with our intuitive interface."
          />
          <FeatureCard
            icon={<BarChart3 className="w-6 h-6" />}
            title="Visual Analytics"
            description="See your market composition with clear charts and segment breakdowns."
          />
          <FeatureCard
            icon={<Sparkles className="w-6 h-6" />}
            title="AI Insights"
            description="Get actionable recommendations tailored to your specific marketing goals."
          />
          <FeatureCard
            icon={<FileText className="w-6 h-6" />}
            title="PDF Reports"
            description="Generate polished PDF reports ready for presentations and stakeholder sharing."
          />
        </div>

        <div className="bg-muted rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Report Types</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <ReportTypeCard
              title="One-Page"
              description="Executive summary with key stats and top insights"
            />
            <ReportTypeCard
              title="Quick Summary"
              description="Overview plus top 5 segment analysis"
            />
            <ReportTypeCard
              title="Detailed"
              description="Complete analysis of all segments with appendix"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="text-primary mb-3">{icon}</div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function ReportTypeCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="bg-background border border-border rounded-lg p-4">
      <h3 className="font-medium text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
