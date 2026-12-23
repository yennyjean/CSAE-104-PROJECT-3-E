const fs = require("fs");
const path = require("path");

// Always use the notices.json next to this file, wherever the command is run from.
const FILE = path.join(__dirname, "notices.json");

function readNotices() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

function writeNotices(notices) {
  fs.writeFileSync(FILE, JSON.stringify(notices, null, 2));
}

const [command, title, message] = process.argv.slice(2);

if (command === "list") {
  const notices = readNotices();
  if (notices.length === 0) {
    console.log("No notices yet.");
  } else {
    notices.forEach((n) => console.log(`${n.id}. ${n.title}: ${n.message}`));
  }
} else if (command === "add") {
  if (!title || !message) {
    console.log('Usage: node cli.js add "Title" "Message"');
  } else {
    const notices = readNotices();
    const nextId = notices.length ? notices[notices.length - 1].id + 1 : 1;
    notices.push({ id: nextId, title, message });
    writeNotices(notices);
    console.log(`Added notice ${nextId}.`);
  }
} else {
  console.log('Commands: list | add "Title" "Message"');
}