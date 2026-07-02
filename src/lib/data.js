import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dataDir = path.join(process.cwd(), 'data');

function readData(filename) {
  const filePath = path.join(dataDir, filename);
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function writeData(filename, data) {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// --- Subjects ---
export function getSubjects() {
  return readData('subjects.json');
}

export function getSubjectBySlug(slug) {
  const subjects = getSubjects();
  return subjects.find(s => s.slug === slug) || null;
}

export function updateSubject(slug, updates) {
  const subjects = getSubjects();
  const idx = subjects.findIndex(s => s.slug === slug);
  if (idx === -1) return null;
  subjects[idx] = { ...subjects[idx], ...updates, slug: subjects[idx].slug, id: subjects[idx].id };
  writeData('subjects.json', subjects);
  return subjects[idx];
}

// --- Logs ---
export function getLogs(filters = {}) {
  let logs = readData('logs.json');
  if (filters.subjectSlug) {
    logs = logs.filter(l => l.subjectSlug === filters.subjectSlug);
  }
  if (filters.startDate) {
    logs = logs.filter(l => l.date >= filters.startDate);
  }
  if (filters.endDate) {
    logs = logs.filter(l => l.date <= filters.endDate);
  }
  return logs.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt?.localeCompare(a.createdAt));
}

export function getLogsByDateRange(startDate, endDate) {
  return getLogs({ startDate, endDate });
}

export function addLog(logEntry) {
  const logs = readData('logs.json');
  const newLog = {
    id: crypto.randomUUID(),
    ...logEntry,
    createdAt: new Date().toISOString(),
  };
  logs.push(newLog);
  writeData('logs.json', logs);
  return newLog;
}

export function deleteLog(logId) {
  const logs = readData('logs.json');
  const filtered = logs.filter(l => l.id !== logId);
  if (filtered.length === logs.length) return false;
  writeData('logs.json', filtered);
  return true;
}

// --- Parking Lot ---
export function getParkingLotItems() {
  return readData('parking-lot.json');
}

export function addParkingLotItem(item) {
  const items = readData('parking-lot.json');
  const newItem = {
    id: crypto.randomUUID(),
    question: item.question,
    status: 'unexplored',
    dateAdded: new Date().toISOString().split('T')[0],
    exploredDate: null,
    notes: '',
  };
  items.push(newItem);
  writeData('parking-lot.json', items);
  return newItem;
}

export function updateParkingLotItem(id, updates) {
  const items = readData('parking-lot.json');
  const idx = items.findIndex(i => i.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates };
  writeData('parking-lot.json', items);
  return items[idx];
}

export function deleteParkingLotItem(id) {
  const items = readData('parking-lot.json');
  const filtered = items.filter(i => i.id !== id);
  if (filtered.length === items.length) return false;
  writeData('parking-lot.json', filtered);
  return true;
}
