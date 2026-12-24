import InformationPage from "@/components/shared/information-page";

const sections = [
  {
    title: "Information we collect",
    text: "EcoLoop is designed to process account information, collection addresses, waste pickup details and payment references needed to provide its services."
  },
  {
    title: "How information is used",
    text: "Information is used to manage accounts, coordinate collection requests, process payments and support recycling operations."
  },
  {
    title: "Third-party services",
    text: "Authentication, image hosting, payment processing and AI features may involve third-party service providers."
  },
  {
    title: "Account information",
    text: "Customers can review available account information through their profile."
  },
  {
    title: "Contact",
    text: "Questions about privacy can be directed to EcoLoop through its contact page."
  }
];

export default function PrivacyPage() {
  return (
    <InformationPage
      title="Privacy Policy"
      description="Understanding how information is handled within EcoLoop."
    >
      <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Draft policy for the EcoLoop demonstration platform.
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
