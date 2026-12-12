# 表情工坊

纯静态、本地运行的表情包工具，免注册、不上传照片。

## 线上地址

- 手机 / Pad：<https://feifeigongzhu123.github.io/emoji-studio/>
- 仓库：<https://github.com/feifeigongzhu123/emoji-studio>

## 三个工具

1. **一句话定制**：输入一句话，按关键词匹配生成 4/10/20/40 张贴纸，支持多巴胺/Y2K/手帐风格。
2. **Emoji 捏脸**：10 种脸型、肤色、眼睛、嘴巴、眉毛、腮红/眼泪/眼镜/猫耳等，导出透明 PNG。
3. **表情包制作**：照片生成 8 个表情，支持换发型/发色/背景、2 秒 GIF、脸部固定。

## 本地运行

```bash
python -m http.server 8123 --bind 0.0.0.0
```

打开 `http://127.0.0.1:8123/`，手机同 WiFi 访问 `http://本机IP:8123/`。

## 部署到 GitHub Pages

参考「英词通」的做法：

```bash
set GITHUB_TOKEN=ghp_你的token
python deploy_github.py --repo emoji-studio --pages
```

token 只放在环境变量里，不会写入文件。脚本会创建公开仓库、上传文件并尝试开启 Pages。成功后访问：

```text
https://你的用户名.github.io/emoji-studio/
```

也可以手动：新建仓库 → 上传本目录文件（保持根目录）→ Settings → Pages → main / (root)。

## 第三方

- 人脸关键点：MediaPipe Face Landmarker（Apache-2.0）
- GIF 编码：gifenc（MIT）
- 部分 emoji 图形来自 Twemoji（CC-BY 4.0）
