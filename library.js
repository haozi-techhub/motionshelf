// 共用的检索数据和提示词生成逻辑。classic script 使本地双击 index.html 也能打开。
function clockText(seconds) {
  const t = Math.floor(seconds);
  return [Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, '0')).join(':');
}
const motionItems = Object.entries(catalog).flatMap(([source, rows]) =>
  rows.map(([file, title, en, triggers, at, scene, observed, spec, tags]) => {
    const src = sources[source];
    const id = source + '-' + file;
    const place = typeof at === 'number' ? clockText(at) : at;
    const path = 'clips/' + source + '/' + file;
    const prompt = '请在当前网页中实现「' + title + '」（' + en + '），沿用现有组件、内容和视觉风格。' + spec +
      '用户开启减少动态效果（prefers-reduced-motion）时，直接显示可操作的稳定状态。';
    const search = [id, title, en, triggers, scene, observed, spec, tags, src.name, src.platform, place].join(' ');
    return {id, source, file, src, path, place, title, en, triggers, scene, observed, prompt, search};
  })
);

function asMarkdown(items, localPaths = false) {
  const lines = ['# 网页动效库', '', items.length + ' 个案例。短片均为静音，时间指向原视频中的演示位置。提示词是复现建议，可根据项目调整。', ''];
  for (const [key, src] of Object.entries(sources)) {
    const group = items.filter(item => item.source === key);
    if (!group.length) continue;
    lines.push('## ' + src.name + ' · ' + group.length, '', '[' + src.title + '](' + src.url + ')', '', src.note, '');
    for (const item of group) {
      const video = item.path + '.mp4';
      const reference = localPaths ? video : new URL(video, document.baseURI).href;
      lines.push('### ' + item.title + ' · ' + item.en, '',
        [item.scene, item.triggers, item.place, '[查看短片](' + reference + ')'].join(' · '), '',
        item.observed, '', '**Agent 提示词**', '', item.prompt, '');
    }
  }
  return lines.join('\n');
}
