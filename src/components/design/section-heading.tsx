type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left"
}: Props) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-3xl text-center"
          : "max-w-3xl"
      }
    >
      <p className="pro-eyebrow text-[#28724d]">
        {eyebrow}
      </p>

      <h2 className="pro-heading mt-4 text-[#10221b]">
        {title}
      </h2>

      {description && (
        <p className="pro-description mt-5">
          {description}
        </p>
      )}
    </div>
  );
}
