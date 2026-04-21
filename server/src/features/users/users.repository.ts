import { firestore } from "../../app/config/firebase.js";
import { mapUserSnapshot } from "./users.mapper.js";
import type {
  CreateUserInput,
  GoogleProfileInput,
  UpsertApplicantProfileInput,
  User,
  UpdateMyProfileInput
} from "./users.types.js";

const stripUndefinedDeep = <T>(value: T): T => {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as T;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entryValue]) => entryValue !== undefined)
        .map(([key, entryValue]) => [key, stripUndefinedDeep(entryValue)])
    ) as T;
  }

  return value;
};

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
      needsOnboarding: input.needsOnboarding ?? true,
      createdAt: now,
      updatedAt: now
    };

    if (input.avatarUrl !== undefined) {
      data.avatarUrl = input.avatarUrl;
    }

    if (input.applicantProfile !== undefined) {
      data.applicantProfile = input.applicantProfile;
    }

    await docRef.set(stripUndefinedDeep(data));
    return {
      id: docRef.id,
      ...data
    };
  }

  async upsertStaticUser(input: CreateUserInput & { id: string }): Promise<User> {
    const now = new Date().toISOString();
    const existing = await this.findById(input.id);
    const data: Omit<User, "id"> = {
      ...(existing ?? {}),
      googleId: input.googleId,
      email: input.email,
      displayName: input.displayName,
      needsOnboarding: input.needsOnboarding ?? existing?.needsOnboarding ?? true,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    };

    if (input.avatarUrl !== undefined) {
      data.avatarUrl = input.avatarUrl;
    }

    if (input.applicantProfile !== undefined) {
      data.applicantProfile = input.applicantProfile;
    }

    await this.collection.doc(input.id).set(stripUndefinedDeep(data), { merge: true });

    return {
      id: input.id,
      ...data
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const snapshot = await this.collection.where("email", "==", email).limit(1).get();
    const firstDoc = snapshot.docs.at(0);
    if (!firstDoc) {
      return null;
    }

    return mapUserSnapshot(firstDoc);
  }

  async updateMyProfile(id: string, input: UpdateMyProfileInput): Promise<User | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated: Omit<User, "id"> = {
      ...existing,
      displayName: input.displayName ?? existing.displayName,
      updatedAt: new Date().toISOString()
    };

    const nextAvatarUrl = input.avatarUrl ?? existing.avatarUrl;
    if (nextAvatarUrl !== undefined) {
      updated.avatarUrl = nextAvatarUrl;
    }

    await this.collection.doc(id).set(stripUndefinedDeep(updated), { merge: true });

    return {
      id,
      ...updated
    };
  }

  async updateApplicantProfile(id: string, applicantProfile: UpsertApplicantProfileInput): Promise<User | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    const updated: Omit<User, "id"> = {
      ...existing,
      applicantProfile,
      needsOnboarding: false,
      updatedAt: new Date().toISOString()
    };

    await this.collection.doc(id).set(stripUndefinedDeep(updated), { merge: true });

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
      needsOnboarding: existing.needsOnboarding ?? true,
      updatedAt: new Date().toISOString()
    };

    if (profile.avatarUrl !== undefined) {
      updated.avatarUrl = profile.avatarUrl;
    }

    await this.collection.doc(existing.id).set(stripUndefinedDeep(updated), { merge: true });

    return {
      id: existing.id,
      ...updated
    };
  }
}
