import { prisma } from "../src/lib/prisma.js";

async function main() {
  await prisma.posts.deleteMany();
  await prisma.destinations.deleteMany();

  await prisma.destinations.create({
    data: {
      name: "Chocolate Hills",
      location: "Carmen, Bohol",
      posts: {
        create: [
          { title: "Best time to visit", content: "Go in the dry season, March to May, when the hills turn brown like chocolate." },
          { title: "Viewing deck tips", content: "Arrive early in the morning to avoid crowds and heat. Wear comfortable shoes for the stairs." },
        ],
      },
    },
  });

  await prisma.destinations.create({
    data: {
      name: "Panglao Island",
      location: "Panglao, Bohol",
      posts: {
        create: [
          { title: "Beach hopping guide", content: "Alona Beach is lively; Dumaluan Beach is quieter and good for a relaxed swim." },
          { title: "Island hopping and diving", content: "Balicasag Island is known for snorkeling and diving with clear water and turtles." },
        ],
      },
    },
  });

  await prisma.destinations.create({
    data: {
      name: "Loboc River",
      location: "Loboc, Bohol",
      posts: {
        create: [
          { title: "River cruise lunch", content: "A floating buffet lunch with live music is a popular way to enjoy the river." },
        ],
      },
    },
  });

  console.log("Seed done:", await prisma.destinations.count(), "destinations,", await prisma.posts.count(), "posts");
}

main().finally(() => prisma.$disconnect());