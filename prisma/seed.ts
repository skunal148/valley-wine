import { PrismaClient } from "@prisma/client";
import products from "../src/content/products.json" assert { type: "json" };

const prisma = new PrismaClient();

interface ProductFixture {
  slug: string;
  name: string;
  category: string;
  subcategory?: string;
  region?: string;
  vintage?: number;
  volumeMl: number;
  priceCents: number;
  story: string;
  notes: string[];
  heroPhoto: string;
  detailPhotos: string[];
  featured: boolean;
  available: boolean;
  sortIndex: number;
  tastingNose?: string;
  tastingPalate?: string;
  tastingFinish?: string;
}

async function main() {
  for (const product of products as ProductFixture[]) {
    const { notes, detailPhotos, tastingNose, tastingPalate, tastingFinish, ...rest } = product;
    const data = {
      ...rest,
      notes: JSON.stringify(notes),
      detailPhotos: JSON.stringify(detailPhotos),
      tastingNose: tastingNose ?? null,
      tastingPalate: tastingPalate ?? null,
      tastingFinish: tastingFinish ?? null,
    };
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: data,
      create: data,
    });
  }
  console.log(`Seeded ${products.length} products.`);

  const ownerEmail = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  if (ownerEmail) {
    await prisma.adminUser.upsert({
      where: { email: ownerEmail },
      update: { role: "OWNER" },
      create: { email: ownerEmail, role: "OWNER", name: "Store Owner" },
    });
    console.log(`Seeded admin: ${ownerEmail}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
