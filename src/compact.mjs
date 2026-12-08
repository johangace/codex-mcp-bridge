// Presentation only. Never change delivery, permission decisions or stored history.
function clip(s, limit) {
  if (s.length <= limit) return s;
  const tail = Math.floor((limit - 60) / 2);
  return s.slice(0, tail) + "\n[… shortened, use full=true for detail …]\n" + s.slice(-tail);
}

export function compactText(s) {
  const text = s.trim();
  if (text.startsWith("<task-notification>") && text.endsWith("</task-notification>") &&
      text.indexOf("</task-notification>") === text.length - "</task-notification>".length) {
    const field = name => text.match(new RegExp("<" + name + ">([\\s\\S]*?)</" + name + ">"))?.[1]?.trim();
    const status = field("status");
    const summary = field("summary");
    if (summary && ["completed","failed","stopped"].includes(status)) {
      const result = field("result");
      return clip("[task " + status + "] " + summary + (result ? "\n" + result : ""), 1200);
    }
  }
  return clip(s, 2400);
}

export function recent(messages, full) {
  const lines = messages.map(({role,text}) => "[" + role + "] " + (full ? text : compactText(text)));
  if (full) return lines.join("\n\n");
  const kept = [];
  let size = 0;
  for (const line of lines.reverse()) {
    if (size + line.length + 2 > 5900) break;
    kept.unshift(line);
    size += line.length + 2;
  }
  if (kept.length < lines.length) kept.unshift("[Earlier messages omitted. Use full=true.]");
  return kept.join("\n\n");
}

export function desktopRead(response, full) {
  if (full) return JSON.stringify(response, null, 2);
  const json = JSON.stringify(response, (_, value) =>
    typeof value === "string" && (value.length > 2400 || value.trimStart().startsWith("<task-notification>")) ? compactText(value) : value);
  if (json.length <= 6000) return json;
  // Keep a parseable envelope and current state even on very large tool turns.
  const {id,status} = response.thread;
  return JSON.stringify({thread:{id,status}, shortened:true, preview:clip(json, 4800)});
}
