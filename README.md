# WordTrail · 英语词汇练习

**[在线试答一题 ↗](https://english.zhongmengdong.tech/)**　·　[English](README.en.md)　·　[下载与更新](https://github.com/supermeipork/WordTrail/releases)　·　[分享海报](docs/press/README.md)

看到 *abundant* 能选出中文意思，合上书，还能把它拼出来吗？

WordTrail 是为四级、六级、雅思和托福备考做的英语练习册。打开就能答题，无需注册。选错的单词会进入错词本，下次可以换成听音、拼写或例句填空再练。

<a href="https://english.zhongmengdong.tech/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/live/night.png">
    <img src="previews/live/desktop.png" alt="WordTrail 四级词汇练习。单词 abundant、音标、四个中文选项和一幅石榴版画。点击打开在线练习。" width="100%">
  </picture>
</a>

## 用一道题试试

1. 在 **单词练习** 里点扬声器听一遍，选出中文释义。键盘也可以按 A 到 D。
2. 答完看例句，点 **单词详情** 查看搭配和复习时间。想留到最后再看，点书签。
3. 打开 **生词本 → 错词本**，开始重练。点题型切换到 **单词拼写**，根据中文和读音写出英文。

<p align="center">
  <a href="previews/live/phone.png"><img src="previews/live/phone.png" width="38%" alt="手机端的四个中文选项"></a>
  &nbsp;&nbsp;
  <a href="previews/live/retry.webp"><picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="previews/live/retry.webp">
    <img src="previews/live/correction.png" width="38%" alt="答错 abundant 后，到错词本里换成拼写题重练">
  </picture></a>
</p>

<p align="center">
  <a href="https://github.com/supermeipork/WordTrail/releases/download/v1.0.0/WordTrail-demo.mp4">下载 31 秒有声演示</a> · <a href="https://english.zhongmengdong.tech/">试答一题 ↗</a>
</p>

## 可以怎么练

| 练习方式 | 练习内容 |
| --- | --- |
| 英选中、中选英 | 看英文选释义，再反过来看中文找单词 |
| 听音辨义、单词拼写 | 隐藏英文，听发音辨认词义，或自己拼出单词 |
| 例句填空、混合练习 | 结合双语语境选词，或交替使用不同题型 |

**间隔复习**　答错后 10 分钟进入待复习。独立答对后，复习间隔逐步延长到 1、3、7、14、30 和 60 天。提前重复答对不会跳过下一次复习。按计划独立答对 3 次记为已掌握。

**自己的词单**　在词库里搜英文或中文，或在生词本里粘贴一组英文单词。保存前能看到哪些词已收录、哪些词已经收藏。学习统计按本地日期计算，同一天重复练习只计一个单词。

## 词库

共 **10,313 个不同的单词**，每个词都有中文释义、音标和合成美式发音。2,989 个词配有双语例句，其中 263 个有专门编写的例句和搭配。各词库有重叠，供备考练习使用，不代表官方考试范围。

| 词库 | 单词 | 配有双语例句 |
| --- | ---: | ---: |
| CET-4 四级 | 3,804 | 1,930 |
| CET-6 六级 | 5,340 | 2,042 |
| IELTS 雅思 | 4,932 | 1,822 |
| TOEFL 托福 | 6,874 | 1,593 |

## 离线与进度

首次联网完成缓存后，可以离线答题、查词和复习。发音按需缓存，离线时可重听已缓存的录音。界面支持中英文、日间与夜间外观，以及隐藏导航和插画的专注模式。

**进度保存在当前浏览器。** 换设备或清理网站数据前，请先到 **学习设置 → 导出备份** 下载 JSON 文件，再在新设备用 **恢复备份** 导入。

## 本地运行

使用 Node.js 22.12 或更新版本。仓库已包含词库、发音、字体和版画，运行网页无需 API 密钥。

```sh
git clone https://github.com/supermeipork/WordTrail.git
cd WordTrail
npm ci
npm run dev
```

技术栈为 React、TypeScript 和 Vite。运行 `npm test` 测试学习逻辑，`npm run check:audio` 验证发音文件，`npm run build` 生成可部署的 `dist/`。

[开发与部署](docs/DEVELOPMENT.md) · [界面设计](DESIGN.md) · [25 幅版画与生成提示](data/plates/README.md) · [词典与发音来源](public/data-licenses.txt) · [例句署名](https://english.zhongmengdong.tech/sentences) · [第三方许可](THIRD_PARTY_NOTICES.txt)

发现释义或发音有误？[提交反馈](https://github.com/supermeipork/WordTrail/issues/new)，请附上单词、题型和建议的改法。
