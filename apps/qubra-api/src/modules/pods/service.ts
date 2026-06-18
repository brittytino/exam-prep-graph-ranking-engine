import { db } from "@/src/common/db";
import { generateId } from "@/src/common/utils";

export async function createPod(userId: string, name: string, examId?: string) {
  return await db.studyPod.create({
    data: {
      name,
      examId,
      members: {
        create: {
          userId,
          role: "ADMIN",
        },
      },
      activities: {
        create: {
          userId,
          type: "JOINED",
          data: { role: "ADMIN" },
        },
      },
    },
  });
}

export async function joinPod(userId: string, inviteCode: string) {
  const pod = await db.studyPod.findUnique({
    where: { inviteCode },
    include: { _count: { select: { members: true } } },
  });

  if (!pod) throw new Error("Invalid invite code");
  if (pod._count.members >= pod.maxMembers) throw new Error("Pod is full");

  const existingMember = await db.studyPodMember.findUnique({
    where: { podId_userId: { podId: pod.id, userId } },
  });

  if (existingMember) throw new Error("Already a member of this pod");

  await db.studyPodMember.create({
    data: {
      podId: pod.id,
      userId,
      role: "MEMBER",
    },
  });

  await db.studyPodActivity.create({
    data: {
      podId: pod.id,
      userId,
      type: "JOINED",
      data: { role: "MEMBER" },
    },
  });

  return pod;
}

export async function getPodsForUser(userId: string) {
  return await db.studyPod.findMany({
    where: {
      members: { some: { userId } },
    },
    include: {
      _count: { select: { members: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPodFeed(podId: string) {
  return await db.studyPodActivity.findMany({
    where: { podId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          profilePictureUrl: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getPodMembers(podId: string) {
  return await db.studyPodMember.findMany({
    where: { podId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          profilePictureUrl: true,
        },
      },
    },
    orderBy: { joinedAt: "asc" },
  });
}
