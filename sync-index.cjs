// 在添加或更新案例后运行 node sync-index.cjs。网页本身不需要 Node。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
process.chdir(__dirname);
const source = ['catalog.js','library.js'].map(path=>fs.readFileSync(path,'utf8')).join('\n');
const {items, markdown} = vm.runInNewContext(source+'\n({items: motionItems, markdown: asMarkdown(motionItems,true)})');
const ids = new Set();
for (const item of items) {
  assert(!ids.has(item.id), '编号重复 '+item.id);
  ids.add(item.id);
  for (const field of ['title','en','scene','observed','place','triggers','prompt']) {
    assert(item[field]?.trim(), item.id+' 缺少 '+field);
  }
  for (const ext of ['.jpg','.mp4']) assert(fs.statSync(item.path+ext).size > 0, item.id+ext);
}
fs.writeFileSync('动效索引.md', markdown);
console.log('已核对 '+items.length+' 个案例的编号和文件，已更新动效索引。');
