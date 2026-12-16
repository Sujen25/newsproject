import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { articlesTable, categoriesTable } from "./schema";

type SeedStory = { title: string; excerpt: string; hoursAgo: number };

const storiesByCategory: Record<string, SeedStory[]> = {
  World: [
    { title: "Global leaders gather to chart a new climate agreement", excerpt: "Negotiators from over 100 countries open talks aimed at binding emissions targets.", hoursAgo: 2 },
    { title: "Ceasefire talks resume as regional mediators step in", excerpt: "Diplomats report cautious progress after a week of stalled negotiations.", hoursAgo: 3 },
    { title: "Flood relief efforts expand across three river basins", excerpt: "Aid agencies are racing to deliver clean water and shelter to displaced families.", hoursAgo: 6 },
    { title: "Historic trade pact signed between Pacific nations", excerpt: "The deal removes tariffs on thousands of goods over the next decade.", hoursAgo: 8 },
    { title: "UN warns of growing food insecurity in drought-hit regions", excerpt: "Officials call for urgent funding as harvests fall well below average.", hoursAgo: 12 },
  ],
  Politics: [
    { title: "Parliament passes landmark digital privacy bill", excerpt: "The legislation sets strict limits on how companies collect and share personal data.", hoursAgo: 1 },
    { title: "Opposition unveils its plan for housing affordability", excerpt: "The proposal focuses on zoning reform and incentives for first-time buyers.", hoursAgo: 4 },
    { title: "Budget debate heats up over infrastructure spending", excerpt: "Lawmakers disagree on how to balance new projects with rising public debt.", hoursAgo: 5 },
    { title: "Voter turnout hits record high in local elections", excerpt: "Analysts credit early voting options and a busy ballot of local issues.", hoursAgo: 10 },
    { title: "Cabinet reshuffle brings new faces to key ministries", excerpt: "The changes are seen as a reset ahead of next year's campaign season.", hoursAgo: 14 },
  ],
  Business: [
    { title: "Markets rally as inflation cools for third straight month", excerpt: "Analysts see room for rate cuts heading into the new year.", hoursAgo: 5 },
    { title: "Retail giant reports strongest holiday quarter in a decade", excerpt: "Online orders and strong in-store traffic lifted revenue above forecasts.", hoursAgo: 6 },
    { title: "Startup funding rebounds as investors return to early-stage deals", excerpt: "Venture capital activity rose for the second consecutive quarter.", hoursAgo: 9 },
    { title: "Automakers accelerate shift to electric vehicle production", excerpt: "Several plants are being retooled to meet growing consumer demand.", hoursAgo: 11 },
    { title: "Global shipping costs ease as supply chains stabilize", excerpt: "Freight rates have dropped to their lowest level in two years.", hoursAgo: 15 },
  ],
  Technology: [
    { title: "The next wave of on-device AI is arriving in everyday apps", excerpt: "Smaller models are moving from the cloud to phones and laptops.", hoursAgo: 4 },
    { title: "New chip design promises a big leap in battery life", excerpt: "Engineers say the architecture cuts idle power use by nearly half.", hoursAgo: 7 },
    { title: "Cybersecurity firms warn of a surge in phishing attacks", excerpt: "Attackers are using AI-written messages that are harder to spot.", hoursAgo: 8 },
    { title: "Open-source community releases major update to popular framework", excerpt: "The release focuses on speed, simpler tooling, and better accessibility.", hoursAgo: 13 },
    { title: "Satellite internet expands coverage to remote villages", excerpt: "Thousands of households are getting reliable broadband for the first time.", hoursAgo: 18 },
  ],
  Science: [
    { title: "Astronomers detect unusual signal from a distant galaxy", excerpt: "The finding could reshape models of early star formation.", hoursAgo: 7 },
    { title: "Researchers develop a faster, cheaper test for common infections", excerpt: "The paper-based test delivers results in under fifteen minutes.", hoursAgo: 9 },
    { title: "Deep-sea expedition discovers dozens of unknown species", excerpt: "Scientists documented new creatures living near hydrothermal vents.", hoursAgo: 12 },
    { title: "Breakthrough in solar cell efficiency announced", excerpt: "A new layered material converts more sunlight into usable power.", hoursAgo: 16 },
    { title: "Ancient settlement uncovered beneath a modern city", excerpt: "Archaeologists believe the site is more than four thousand years old.", hoursAgo: 20 },
  ],
  Sports: [
    { title: "Underdogs complete stunning comeback in championship final", excerpt: "A late goal sealed one of the biggest upsets in years.", hoursAgo: 9 },
    { title: "Veteran sprinter breaks national record at age 34", excerpt: "She shaved two hundredths of a second off the previous best.", hoursAgo: 10 },
    { title: "Rookie quarterback leads team to fifth straight win", excerpt: "A pair of fourth-quarter touchdowns kept the playoff hopes alive.", hoursAgo: 14 },
    { title: "City confirmed as host of the next international games", excerpt: "Organizers promise a compact, sustainable event using existing venues.", hoursAgo: 17 },
    { title: "Tennis star returns from injury with a straight-sets victory", excerpt: "The former champion looked sharp in her first match in six months.", hoursAgo: 21 },
  ],
  Culture: [
    { title: "Independent cinemas see a surprising box office revival", excerpt: "Audiences return for smaller, story-driven films.", hoursAgo: 11 },
    { title: "Museum opens major retrospective on modern photography", excerpt: "The exhibition features more than 200 works from over 60 artists.", hoursAgo: 13 },
    { title: "Debut novel tops bestseller lists for a third week", excerpt: "Critics praise its sharp prose and unconventional structure.", hoursAgo: 19 },
    { title: "Music festival announces lineup with a focus on emerging artists", excerpt: "Organizers say half of the performers are playing their first major festival.", hoursAgo: 22 },
    { title: "Traditional crafts find new audiences through online marketplaces", excerpt: "Artisans report growing orders from buyers around the world.", hoursAgo: 30 },
  ],
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildContent(title: string, excerpt: string, category: string) {
  return [
    excerpt,
    `${title}. The development has drawn attention across the ${category.toLowerCase()} community, with observers noting that the coming days will be decisive.`,
    "Officials and experts say more details are expected to emerge as the situation develops. This is placeholder content for demonstration purposes.",
  ].join("\n\n");
}

async function main() {
  for (const [categoryName, stories] of Object.entries(storiesByCategory)) {
    const categorySlug = slugify(categoryName);
    await db
      .insert(categoriesTable)
      .values({ name: categoryName, slug: categorySlug })
      .onConflictDoNothing();

    const [category] = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, categorySlug));

    await db
      .insert(articlesTable)
      .values(
        stories.map((s, index) => ({
          title: s.title,
          slug: slugify(s.title),
          summary: s.excerpt,
          content: buildContent(s.title, s.excerpt, categoryName),
          status: "published" as const,
          isFeatured: index === 0,
          authorId: "seed",
          categoryId: category.id,
          publishedAt: new Date(Date.now() - s.hoursAgo * 60 * 60 * 1000),
        })),
      )
      .onConflictDoNothing();
  }
  console.log("Seeded categories and articles.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
