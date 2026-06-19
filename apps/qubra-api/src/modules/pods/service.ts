import prisma from "@/src/common/prisma";

export async function createPod(userId: string, name: string, examId?: string) {
  const data: any = {
    name,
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
  };
  if (examId) data.examId = examId;

  return await prisma.studyPod.create({
    data,
  });
}

export async function joinPod(userId: string, inviteCode: string) {
  const pod = await prisma.studyPod.findUnique({
    where: { inviteCode },
    include: { _count: { select: { members: true } } },
  });

  if (!pod) throw new Error("Invalid invite code");
  if (pod._count.members >= pod.maxMembers) throw new Error("Pod is full");

  const existingMember = await prisma.studyPodMember.findUnique({
    where: { podId_userId: { podId: pod.id, userId } },
  });

  if (existingMember) throw new Error("Already a member of this pod");

  await prisma.studyPodMember.create({
    data: {
      podId: pod.id,
      userId,
      role: "MEMBER",
    },
  });

  await prisma.studyPodActivity.create({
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
  return await prisma.studyPod.findMany({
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
  return await prisma.studyPodActivity.findMany({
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
  return await prisma.studyPodMember.findMany({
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
