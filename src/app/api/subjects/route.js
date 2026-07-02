import { NextResponse } from 'next/server';
import { getSubjects, updateSubject, getLogs } from '@/lib/data';
import { calculateSubjectProgress } from '@/lib/calculations';

export async function GET() {
  try {
    const subjects = getSubjects();
    const logs = getLogs();

    const enriched = subjects.map(s => {
      const subjectProgress = calculateSubjectProgress(s, logs);
      const subjectLogs = logs.filter(l => l.subjectSlug === s.slug);

      // Compute chapter-level progress from logs
      const chapters = (s.chapters || []).map(ch => {
        const chapterHours = subjectLogs.reduce((sum, log) => {
          if (log.chapterIds && log.chapterIds.includes(ch.id)) {
            const chaptersInLog = log.chapterIds.length;
            return sum + (log.hoursLogged / chaptersInLog);
          }
          return sum;
        }, 0);

        const completedHours = Math.round(chapterHours * 10) / 10;
        const allocated = ch.allocatedHours || 1;
        const percentage = Math.min(100, Math.round((completedHours / allocated) * 100));

        return { ...ch, completedHours, percentage };
      });

      // Count completed chapters
      const completedChapters = chapters.filter(ch => ch.percentage >= 100).length;

      return { ...s, ...subjectProgress, chapters, completedChapters };
    });

    return NextResponse.json(enriched);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { slug, updates } = await request.json();
    if (!slug) return NextResponse.json({ error: 'slug is required' }, { status: 400 });
    const updated = updateSubject(slug, updates);
    if (!updated) return NextResponse.json({ error: 'Subject not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
