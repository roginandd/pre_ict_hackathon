import { firestore } from "../app/config/firebase.js";

const COLLECTION_NAME = "persistence_checks";
const DOCUMENT_ID = "pre ict hackathon";

const run = async () => {
  const docRef = firestore.collection(COLLECTION_NAME).doc(DOCUMENT_ID);

  await docRef.set(
    {
      name: DOCUMENT_ID,
      source: "persistence-seeder",
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );

  console.log(`Seeded document: ${COLLECTION_NAME}/${DOCUMENT_ID}`);
};

run()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Persistence seeder failed:", error);
    process.exit(1);
  });
