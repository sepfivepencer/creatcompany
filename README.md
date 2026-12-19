# 创业兴衰录

一个纯静态的网页 app（HTML + CSS + JavaScript，不需要服务器、数据库或建置步骤），包含：

- **模拟创业**：选择行业、创始人背景与创始团队，每一季做一个决定，经历融资、扩张、危机，直到上市、被收购或倒闭；结束时产生“公司解剖报告”。
- **公司故事**：33 家真实公司从创立至今的时间轴与教训（Apple、Amazon、台积电、Nokia、Theranos、WeWork、FTX 等）。
- **致命错误**：17 种会毁掉公司的错误，附危险信号、预防方法与真实案例。
- **创业全流程**：从构想到出场的 9 个阶段、融资阶梯、股权稀释与必懂名词。

## 文件结构

```
index.html          页面骨架
app.css             样式
js/sim.js           模拟引擎（不碰 DOM，可在 Node 测试）
js/ui.js            界面与路由（网址 #sim、#stories、#story-apple、#mx-cash、#journey）
data/companies-*.js 公司故事数据
data/mistakes.js    致命错误百科与统计
data/journey.js     创业流程、融资阶梯、名词
data/events-*.js    模拟器事件卡
```

添加一家公司：在任一 `data/companies-*.js` 的数组中加入一笔，格式照抄现有数据即可。

## 在本地预览

```bash
python3 -m http.server 8765
```

然后打开 http://localhost:8765 。（直接双击 index.html 用 file:// 打开时，部分浏览器会挡下本地脚本与 localStorage。）

## 部署到 GitHub Pages 并使用自己的网域

1. 在 GitHub 创建一个新的 repository，把这个数据夹的所有文件推上 `main` 分支。
2. 到 repository 的 **Settings → Pages**，Source 选 **Deploy from a branch**，Branch 选 `main`、数据夹选 `/ (root)`，按 Save。
3. 在同一页的 **Custom domain** 填入你的网域（例如 `startup.example.com`），按 Save。GitHub 会在 repo 根目录创建 `CNAME` 档。
4. 到你的网域注册商（DNS 管理）添加记录：
   - **子网域**（例如 `startup.example.com`、`www.example.com`）：添加 `CNAME` 记录，指向 `你的GitHub账号.github.io`
   - **根网域**（例如 `example.com`）：添加 4 笔 `A` 记录，指向
     `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
     （可再加 `AAAA`：`2606:50c0:8000::153`、`2606:50c0:8001::153`、`2606:50c0:8002::153`、`2606:50c0:8003::153`）
5. DNS 生效后（几分钟到 24 小时），回到 Settings → Pages 勾选 **Enforce HTTPS**。

建议同时在 GitHub 账号的 **Settings → Pages** 验证你的网域，避免网域被他人的 repository 冒用。

更新内容后，若想让浏览器立刻加载新版文件，可把 `index.html` 中的 `?v=6` 改成新的数字。

## 设计与字体

界面采用 Google Material 3 风格。标题字体是站酷庆科黄油体，英文与数字用 Nunito，图标用 Material Symbols Rounded；这三者的字体文件都放在 `fonts/`，由本站直接提供，在打不开 Google 的地区也能正常显示。正文中文优先用思源黑体（来自 Google Fonts），载入失败时改用系统中文字体。字体授权：站酷庆科黄油体、Nunito 为 SIL OFL，Material Symbols 为 Apache 2.0。

## 数据说明

公司历史整理自公开报道、财报与法院记录，金额与日期为约数；模拟器的事件为虚构情境，数值模型为教学简化。内容仅供学习，不构成投资建议。
