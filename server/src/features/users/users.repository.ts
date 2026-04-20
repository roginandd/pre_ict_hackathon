import { firestore } from "../../app/config/firebase.js";
import { mapUserSnapshot } from "./users.mapper.js";
import type { CreateUserInput, GoogleProfileInput, User, UpdateMyProfileInput } from "./users.types.js";

export class UsersRepository {
  private readonly collection = firestore.collection("users");

  async findByGoogleId(googleId: string): Promise<User | null> {
    const snapshot = await this.collection.where("googleId", "==", googleId).limit(1).get();
    const firstDoc = snapshot.docs.at(0);
    if (!firstDoc) {
      return null;
    }

    return mapUserSnapshot(firstDoc);
  }

  async findById(id: string): Promise<User | null> {
    const doc = await this.collection.doc(id).get();
    return mapUserSnapshot(doc);
  }

  async create(input: CreateUserInput): Promise<User> {
    const now = new Date().toISOString();
    const docRef = this.collection.doc();
    const data: Omit<User, "id"> = {
      googleId: input.googleId,
      email: input.email,
      displayName: input.displayName,
      avatarUrl: input.avatarUrl,
      createdAt: now,
      updatedAt: now
    };

    await docRef.set(data);
    return {
      id: docRef.id,
      ...data
    };
  }

  async updateMyProfile(id: string, input: UpdateMyProfileInput): Promise<User | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated: Omit<User, "id"> = {
      ...existing,
      displayName: input.displayName ?? existing.displayName,
      avatarUrl: input.avatarUrl ?? existing.avatarUrl,
      updatedAt: new Date().toISOString()
    };

    await this.collection.doc(id).set(updated, { merge: true });

    return {
      id,
      ...updated
    };
  }

  async upsertFromGoogleProfile(profile: GoogleProfileInput): Promise<User> {
    const existing = await this.findByGoogleId(profile.googleId);

    if (!existing) {
      return this.create({
        googleId: profile.googleId,
        email: profile.email,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl
      });
    }

    const updated: Omit<User, "id"> = {
      ...existing,
      email: profile.email,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      updatedAt: new Date().toISOString()
    };

    await this.collection.doc(existing.id).set(updated, { merge: true });

    return {
      id: existing.id,
      ...updated
    };
  }
}
