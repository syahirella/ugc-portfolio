import Reveal from "./Reveal";

export default function SectionHeading({
  id,
  index,
  label,
  heading,
  intro,
  headingField,
  introField,
}: {
  id?: string;
  index: string;
  label: string;
  heading?: string | null;
  intro?: string | null;
  headingField?: string;
  introField?: string;
}) {
  return (
    <Reveal className="mb-10 grid gap-5 sm:mb-14 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <p className="eyebrow mb-4 flex items-center gap-3">
          <span className="text-accent">{index}</span>
          <span className="h-px w-8 bg-line" aria-hidden />
          {label}
        </p>
        {heading && (
          <h2 id={id} data-tina-field={headingField} className="font-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
            {heading}
          </h2>
        )}
      </div>
      {intro && (
        <p data-tina-field={introField} className="max-w-md text-base leading-relaxed text-muted md:col-span-5 md:justify-self-end">
          {intro}
        </p>
      )}
    </Reveal>
  );
}
