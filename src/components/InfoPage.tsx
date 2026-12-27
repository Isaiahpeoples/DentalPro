import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";

const InfoPage = ({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <section className="relative z-10 px-6 pt-28 pb-20 flex-1">
        <div className="max-w-3xl mx-auto border border-border rounded-3xl p-8 md:p-10 bg-card/80">
          <p className="text-sm font-medium text-primary mb-3">{eyebrow}</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
            {title}
          </h1>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            {children}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default InfoPage;
