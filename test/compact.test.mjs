import test from "node:test";
import assert from "node:assert/strict";
import { compactText, recent, desktopRead } from "../src/compact.mjs";
const task = "<task-notification><task-id>abc</task-id><output-file>/tmp/private</output-file><status>failed</status><summary>Build failed</summary><result>missing dependency</result></task-notification>";
test("summarizes standalone notifications with their result and preserves mixed messages", () => {
  assert.equal(compactText(task), "[task failed] Build failed\nmissing dependency");
  assert.equal(compactText(task+" user request"), task+" user request");
  assert.equal(compactText(task.replace("failed","waiting")), task.replace("failed","waiting"));
  assert.equal(recent([{role:"user",text:task}],true), "[user] "+task);
});
test("bounds reads and preserves newest message and full opt-in", () => {
  const messages = Array.from({length:20},(_,i)=>({role:"user",text:"x".repeat(4000)+i}));
  assert.ok(recent(messages).length < 6000);
  assert.ok(recent(messages).endsWith("19"));
  const response = {thread:{id:"123",status:"active"},turns:messages};
  assert.equal(JSON.parse(desktopRead(response)).thread.status,"active");
  assert.deepEqual(JSON.parse(desktopRead(response,true)), response);
});
