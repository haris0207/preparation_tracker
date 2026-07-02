import { NextResponse } from 'next/server';
import { getLogs, addLog, deleteLog } from '@/lib/data';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = {};
    if (searchParams.get('subjectSlug')) filters.subjectSlug = searchParams.get('subjectSlug');
    if (searchParams.get('startDate')) filters.startDate = searchParams.get('startDate');
    if (searchParams.get('endDate')) filters.endDate = searchParams.get('endDate');
    if (searchParams.get('today') === 'true') {
      const today = new Date().toISOString().split('T')[0];
      filters.startDate = today;
      filters.endDate = today;
    }
    return NextResponse.json(getLogs(filters));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { subjectSlug, hoursLogged, chapterIds, topicsCovered, weakAreas, notes, date } = body;
    if (!subjectSlug || !hoursLogged) {
      return NextResponse.json({ error: 'subjectSlug and hoursLogged are required' }, { status: 400 });
    }
    const logEntry = {
      subjectSlug,
      hoursLogged: Number(hoursLogged),
      chapterIds: chapterIds || [],
      topicsCovered: topicsCovered || [],
      weakAreas: weakAreas || [],
      notes: notes || '',
      date: date || new Date().toISOString().split('T')[0],
    };
    const newLog = addLog(logEntry);
    return NextResponse.json(newLog, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
    const deleted = deleteLog(id);
    if (!deleted) return NextResponse.json({ error: 'Log not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
