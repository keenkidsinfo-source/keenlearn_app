import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { classrooms, schools } from '@/lib/db/schema'

/** schools.slug of a classroom (e.g. 'mattos'), or null when it has no school. */
export async function schoolSlugOfClassroom(classroomId: string | null | undefined): Promise<string | null> {
  if (!classroomId) return null
  const [row] = await db
    .select({ slug: schools.slug })
    .from(classrooms)
    .innerJoin(schools, eq(classrooms.schoolId, schools.id))
    .where(eq(classrooms.id, classroomId))
    .limit(1)
  return row?.slug ?? null
}
