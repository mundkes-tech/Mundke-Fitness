import Image from "next/image";
import { SlideOver } from "@/components/onepage/SlideOver";
import { EmptySection } from "@/components/shared/EmptySection";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { getProgrammes, type Programme } from "@/lib/data";
import { inPageLink } from "@/lib/hash";
import { getProgrammePhoto } from "@/lib/photos";
import { programmeDetailRows } from "@/lib/programme-details";
import { programmePanelId } from "@/lib/sections";
import { trialUrl } from "@/lib/trial";
import { ProgrammeRail } from "./ProgrammeRail";

const LINES = ["Pick your", "way to train"];

/**
 * #programmes: every programme from the database on one continuous horizontal
 * track (intro, cards, end panel; pinned and scroll-driven on desktop, a
 * swipe rail on phones, tablets and with reduced motion, see ProgrammeRail). "Details" opens the
 * programme's glass panel (#programme-<slug>) with "Good for", "Level" and
 * "What to expect"; a row with no data is left out. With no programmes the
 * section shows the quiet "not available" message.
 */
export async function ProgrammesSection() {
  const programmes = await getProgrammes();
  if (programmes.length === 0)
    return (
      <EmptySection
        id="programmes"
        label="Programmes"
        lines={LINES}
        variant="light"
      />
    );

  const items = programmes.map((programme) => ({
    slug: programme.slug,
    name: programme.name,
    summary: programme.summary,
    photo: getProgrammePhoto(programme.slug) ?? null,
  }));

  return (
    <>
      <Section
        variant="light"
        id="programmes"
        labelledBy="programmes-heading"
        className="programme-section wash-light justify-start py-0"
      >
        <ProgrammeRail
          items={items}
          intro={
            <SectionIntro
              id="programmes-heading"
              label={`Programmes, ${String(programmes.length).padStart(2, "0")}`}
              lines={LINES}
            >
              <p>
                Lift, run, stretch or join a class. Every programme starts from
                where you are today.
              </p>
              {/* Which hint shows follows the rail's mode (globals.css). */}
              <p className="rail-hint-pinned mt-3 text-sm">
                Keep scrolling to move along the rail.
              </p>
              <p className="rail-hint-native mt-3 text-sm">
                Swipe or scroll sideways for more.
              </p>
            </SectionIntro>
          }
        />
      </Section>
      {/* Panels sit outside the section: each is its own dialog with its own h2. */}
      {programmes.map((programme, index) => (
        <ProgrammePanel
          key={programme.id}
          programme={programme}
          index={index}
          total={programmes.length}
        />
      ))}
    </>
  );
}

function ProgrammePanel({
  programme,
  index,
  total,
}: {
  programme: Programme;
  index: number;
  total: number;
}) {
  const id = programmePanelId(programme.slug);
  const photo = getProgrammePhoto(programme.slug);
  const rows = programmeDetailRows(programme);

  return (
    <SlideOver id={id} returnTo="programmes" labelledBy={`${id}-title`}>
      {photo ? (
        <div className="relative aspect-[16/10] overflow-hidden rounded-tl-[18px]">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            placeholder="blur"
            blurDataURL={photo.blurDataURL}
            sizes="(min-width: 640px) 38rem, 100vw"
            loading="lazy"
            className="size-full object-cover"
            style={{ objectPosition: photo.position }}
          />
          <span
            aria-hidden="true"
            className="wash-saffron display tnum absolute bottom-0 left-0 rounded-tr-2xl px-4 pt-3 pb-2 text-4xl leading-none text-on-accent"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      ) : null}
      <div className="p-6 md:p-8">
        <p className="text-meta font-semibold text-fg-muted uppercase">
          Programme {String(index + 1).padStart(2, "0")} of{" "}
          {String(total).padStart(2, "0")}
        </p>
        <h2
          id={`${id}-title`}
          className="display mt-3 text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.9]"
        >
          {programme.name}
        </h2>
        <p className="text-lead mt-5">{programme.summary}</p>
        <p className="mt-3 text-fg-muted">{programme.description}</p>

        {rows.length > 0 ? (
          <dl className="mt-8 border-t border-rule">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[9rem_1fr] sm:gap-5"
              >
                <dt className="text-meta pt-1 font-semibold text-fg-muted uppercase">
                  {row.label}
                </dt>
                <dd>
                  {"items" in row ? (
                    <ul className="space-y-1">
                      {row.items.map((item) => (
                        <li key={item} className="flex gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 inline-block size-1.5 shrink-0 bg-accent"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    row.text
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <Button
          {...inPageLink(trialUrl({ programme: programme.slug }))}
          className="mt-8 rounded-full"
        >
          Book a free trial
          <span className="sr-only">: {programme.name}</span>
        </Button>
      </div>
    </SlideOver>
  );
}
