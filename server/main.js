const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, '../client')));
app.listen(8001, () => console.log('http://localhost:8001'));

// 列表接口：返回 content 文件夹下所有文件名
app.get('/api/content', async (req, res) => {
  const root = path.join(__dirname, 'content');
  try {
    const entries = await fs.readdir(root, { withFileTypes: true });
    const categories = entries.filter(e => e.isDirectory()).map(e => e.name);

    const result = {};
    for (const category of categories) {
      const dir = path.join(root, category);
      const names = await fs.readdir(dir);
      const jsonFiles = names.filter(n => n.endsWith('.json'));

      let title = category;
      const contents = await Promise.all(
        jsonFiles.map(async (name) => {
          const raw = await fs.readFile(path.join(dir, name), 'utf-8');
          if (name == 'category.json') {
            title = JSON.parse(raw)['title'];
            return null;
          } else {
            try {
              return JSON.parse(raw);
            } catch {
              console.warn(`跳过无效 JSON: ${category}/${name}`);
              return null;
            }
          }
        })
      );

      result[category] = {
        'title': title,
        'app': contents.filter(c => c !== null)
      }
    }
    
    // console.log(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
