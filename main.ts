// Out-of-Office One-Liner Showdown — entry program.
//
// Writes the auto-reply to /output/entry.txt. The line does the two
// jobs an away message owes its reader: it says when its author is
// back, and it lowers the temperature of anything marked urgent by
// promising a nicer version of its author on Monday. Warm, dry, and
// short enough to read on a phone without scrolling.
// Rest is also a deliverable; it just ships on Monday.

import { mkdir as ensureFolder, writeFile as putBytes } from "node:fs/promises";
import { dirname as folderOf } from "node:path";

interface AwayNote {
  reply: string;
  destination: string;
  shortestAllowed: number;
  longestAllowed: number;
}

const awayNote: AwayNote = {
  reply:
    "I'm away until Monday. If it's urgent, it'll still be urgent then — and I'll be much nicer about it.",
  destination: "/output/entry.txt",
  shortestAllowed: 1,
  longestAllowed: 120,
};

function validate(candidate: string, floor: number, ceiling: number): string[] {
  const complaints: string[] = [];
  if (candidate.trim().length === 0) {
    complaints.push("the auto-reply is blank, which helps nobody waiting");
  }
  if (candidate.length < floor) {
    complaints.push(`entry runs ${candidate.length} characters, under the ${floor} allowed`);
  }
  if (candidate.length > ceiling) {
    complaints.push(`entry runs ${candidate.length} characters, over the ${ceiling} allowed`);
  }
  if (/[\r\n]/.test(candidate)) {
    complaints.push("the auto-reply must stay on one line");
  }
  return complaints;
}

async function publish(text: string, destination: string): Promise<void> {
  await ensureFolder(folderOf(destination), { recursive: true });
  await putBytes(destination, text, "utf8");
}

async function main(): Promise<void> {
  const complaints = validate(awayNote.reply, awayNote.shortestAllowed, awayNote.longestAllowed);
  if (complaints.length > 0) {
    for (const complaint of complaints) {
      console.error(`refusing to set the auto-reply: ${complaint}`);
    }
    process.exitCode = 1;
    return;
  }
  await publish(awayNote.reply, awayNote.destination);
  console.log(`wrote ${awayNote.reply.length} characters to ${awayNote.destination}`);
}

main();
