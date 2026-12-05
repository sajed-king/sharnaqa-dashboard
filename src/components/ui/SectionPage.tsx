import { Card } from "./Card";
import { PageHeader } from "./PageHeader";

type SectionPageProps = {
  title: string;
};

export default function SectionPage({ title }: SectionPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} />

      <Card className="p-6">
        <p className="text-body text-muted">
          محتوى صفحة {title}
        </p>
      </Card>
    </div>
  );
}
