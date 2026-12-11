export async function onRequestGet(context) {
  const { env } = context;
  const bucket = env.CONTENT_BUCKET;

  try {
    // 1. 列出所有content下的对象
    const listed = await bucket.list({ prefix: 'content/' });
    const objects = listed.objects;

    // 2. 从 key 中解析分类：分类名/文件名.json
    const categoryMap = {};
    for (const obj of objects) {
      const parts = obj.key.split('/');
      // parts: ['content' ,'分类名', '文件名.json']
      if (parts.length < 3 || !parts[2].endsWith('.json')) continue;

      const category = parts[1];
      if (!categoryMap[category]) {
        categoryMap[category] = [];
      }
      categoryMap[category].push(obj.key);
    }

    // 3. 逐个读取 JSON 内容，构建结果
    const result = {};
    for (const [category, keys] of Object.entries(categoryMap)) {
      let title = category;
      const contents = [];

      for (const key of keys) {
        const obj = await bucket.get(key);
        if (!obj) continue;
        const raw = await obj.text();

        // 判断是否为 category.json
        if (key.endsWith('category.json')) {
          try {
            title = JSON.parse(raw)['title'] || title;
          } catch { /* 忽略无效 JSON */ }
        } else {
          try {
            contents.push(JSON.parse(raw));
          } catch {
            console.warn(`跳过无效 JSON: ${key}`);
          }
        }
      }

      result[category] = { title, app: contents };
    }

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}