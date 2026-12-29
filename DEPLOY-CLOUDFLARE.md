# Cloudflare Pages 部署

## Git 集成部署（推荐）
1. 登录 Cloudflare Dashboard，进入 **Workers & Pages → Create → Pages → Connect to Git**。
2. 选择 GitHub 仓库 `zsw939559161-lang/lx-design`。
3. Production branch：`main`。
4. Framework preset：`Vue`（或 `Vite`）。
5. Build command：`npm run build`。
6. Build output directory：`dist`。
7. 保存并部署。之后每次推送到 `main` 会自动构建部署。

`wrangler.toml` 已声明 Pages 输出目录。当前仓库是公开仓库，因此网站源码和提交的资源均公开；不要在仓库中放访问令牌、密钥或私人业务数据。

## 本地验证
```bash
npm install
npm run build
```
