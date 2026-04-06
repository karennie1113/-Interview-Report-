# 学生面试报告生成器

基于 Claude AI 的留学机构内部工具，顾问输入面试记录，自动生成专业报告。

## 项目结构

```
interview-report-app/
├── api/
│   └── generate.js      ← 后端：调用 Claude API（API Key 保存在这里）
├── public/
│   └── index.html       ← 前端：用户界面
├── vercel.json          ← Vercel 部署配置
└── README.md
```

---

## 部署步骤（约 5 分钟）

### 第一步：上传到 GitHub

1. 打开 [github.com](https://github.com)，注册/登录账号
2. 点击右上角 **+** → **New repository**
3. 填写名称（如 `interview-report`），点击 **Create repository**
4. 按页面提示，把这个文件夹上传上去（拖拽或用 GitHub Desktop）

### 第二步：部署到 Vercel

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录
2. 点击 **Add New Project** → 选择刚才创建的 GitHub 仓库
3. 点击 **Deploy**（先不要填任何东西，直接部署）
4. 等待约 1 分钟，Vercel 会给你一个网址（如 `interview-report.vercel.app`）

### 第三步：填入 API Key（关键！）

1. 在 Vercel 项目页面，点击 **Settings** → **Environment Variables**
2. 添加一条：
   - **Name**：`ANTHROPIC_API_KEY`
   - **Value**：你的 `sk-ant-api03-...` Key
3. 点击 **Save**
4. 回到 **Deployments** 页面，点击 **Redeploy**

完成！你的网站就上线了，把链接发给同事即可使用。

---

## 更新内容

修改文件后，重新推送到 GitHub，Vercel 会自动重新部署（约 30 秒）。

---

## 常见问题

**Q：同事打开网站，报错"服务器未配置 API Key"？**
A：检查 Vercel 的 Environment Variables 是否正确填写，填写后必须 Redeploy。

**Q：生成报告很慢？**
A：Claude 生成 3000 字报告约需 30–60 秒，属正常。页面会实时流式显示内容。

**Q：费用怎么算？**
A：每份报告约消耗 $0.01–0.03，$10 可生成约 300–1000 份。

**Q：怎么换成自己的域名？**
A：在 Vercel → Settings → Domains 里添加自定义域名，按提示配置 DNS 即可。
