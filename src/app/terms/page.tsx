import InformationPage from "@/components/shared/information-page";

const sections = [
  {
    title: "Use of the platform",
    text: "EcoLoop is designed to facilitate responsible waste collection and recycling. Users should provide accurate account and collection information."
  },
  {
    title: "Collection requests",
    text: "Pickup requests are subject to approval, service area availability and operator scheduling."
  },
  {
    title: "Collection charges",
    text: "Estimated charges may differ from final charges. Final collection fees are calculated using actual collected weight and applicable category rates."
  },
  {
    title: "Payments",
    text: "Payments must be completed through the supported payment process."
  },
  {
    title: "Accepted materials",
    text: "Customers should only submit materials supported by the available waste categories."
  },
  {
    title: "AI guidance",
    text: "EcoAI provides general recycling information. Its responses may be incomplete and should not replace applicable safety requirements."
  }
];

export default function TermsPage() {
  return (
    <InformationPage
      title="Terms & Conditions"
      description="Guidelines for using the EcoLoop platform."
    >
      <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Draft terms for the EcoLoop demonstration platform.
      </p>

      {sections.map(section => (
        <article key={section.title} className="border-b pb-7">
          <h2 className="text-2xl font-semibold text-green-950">
            {section.title}
          </h2>
          <p className="mt-4 leading-8">{section.text}</p>
        </article>
      ))}
    </InformationPage>
  );
}
