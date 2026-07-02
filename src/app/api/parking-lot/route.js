import { NextResponse } from 'next/server';
import { getParkingLotItems, addParkingLotItem, updateParkingLotItem, deleteParkingLotItem } from '@/lib/data';

export async function GET() {
  try {
    const items = getParkingLotItems();
    return NextResponse.json(items);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { question } = await request.json();
    if (!question) return NextResponse.json({ error: 'question is required' }, { status: 400 });
    const newItem = addParkingLotItem({ question });
    return NextResponse.json(newItem, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, updates } = await request.json();
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
    const updated = updateParkingLotItem(id, updates);
    if (!updated) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
    const deleted = deleteParkingLotItem(id);
    if (!deleted) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
