# Wok Translate — 实现规格说明书(React Native / Expo,给 AI 编码助手)

> **致 AI 助手:** 你将帮我用 **Expo(managed)+ TypeScript** 实现一个 React Native App,在 VS Code 中开发。请严格按本文档实现,**不要自行增加"非目标"清单(§1.3)里的功能**。按 §11 的阶段顺序逐步实现,每个阶段产出可运行的代码。涉及版本时,使用当前最新稳定版(Expo SDK、React Native、各依赖),除非本文档另有要求。所有代码注释用中文或中英双语。

---

## 1. 产品概述

### 1.1 一句话
一个**完全离线**的「中式 ⇄ 西式」厨房工具:① 单位/温度换算;② 把中式食材"翻译"成本地超市的英文名、告诉用户在哪买、没有时怎么替代。

### 1.2 目标用户
在新西兰/澳洲/英美做饭的华人(新移民、留学生、华人家庭)。**默认本地化以新西兰(NZ)为准**,AU/US/UK 为后续扩展。

### 1.3 非目标(v1 绝对不做 —— AI 请勿实现)
菜谱、账号/登录、拍照识别/OCR、云同步、收藏/分享、社区/评论、AI 问答、任何网络请求、后端、内购(v1 先不做,留接口位即可)。
**体积↔重量的隐式互转也不做**(原因见 §6.3)。

### 1.4 设计原则
- 下厨场景:手脏、看一眼就走 → 大字号、高对比、操作 ≤ 2 步、结果即时。
- **App 不发起任何网络请求**,无启动广告,无登录墙,冷启动秒开。
- 双语:跟随系统语言(中/英),设置里可手动切换;**食材详情页中英永远同屏对照**。

---

## 2. 技术栈与构建约束(硬性)

| 项 | 要求 |
|---|---|
| 框架 | **Expo (managed workflow)**,最新稳定 SDK |
| 语言 | **TypeScript**(strict) |
| 路由/导航 | **Expo Router**(文件路由),底部 Tab 用 `(tabs)` 布局 |
| 状态 | React hooks(`useState`/`useReducer`)+ 一个轻量 store(Context 或 Zustand)放设置;**不要用 Redux** |
| 数据 | 直接 `import` 打包在仓库里的静态 JSON(见 §5),用 TS 类型约束;**不读网络** |
| 设置持久化 | `@react-native-async-storage/async-storage` |
| 本地化 | `expo-localization` + `i18n-js` |
| 样式 | RN `StyleSheet`(或 NativeWind,二选一,别两套);Material 风格不强制 |
| 网络权限 | App 不发起任何请求;Expo 默认带 INTERNET 权限可保留,关键是代码里零网络调用 |
| **targetSdk / compileSdk** | **35(Android 15)** —— 用满足该要求的 Expo SDK 版本,出包前确认 |
| 产物 | 用 **EAS Build** 产出 **AAB**:`eas build -p android --profile production` |
| 单元测试 | 用 `jest-expo` 为 §6 换算逻辑写测试 |
| 依赖底线 | 不引入数据库、不引入全文检索库、不引入状态管理重型框架 |

---

## 3. 工程结构(Expo Router 文件路由)

```
/app
  _layout.tsx                 // 根布局(主题/i18n Provider)
  /(tabs)
    _layout.tsx               // 底部三 Tab
    index.tsx                 // 换算页 Convert
    ingredients.tsx           // 食材列表页
    settings.tsx              // 设置页
  /ingredient/[id].tsx        // 食材详情页
/src
  /data
    types.ts                  // TS 接口与类型
    units.json
    oven.json
    ingredients.json
    repository.ts             // 读取/查询/搜索封装
  /lib
    conversion.ts             // 纯函数换算(可单测)
    conversion.test.ts
    search.ts                 // 去声调/小写化等搜索辅助
  /components
    ResultCard.tsx UnitPicker.tsx SearchBar.tsx ...
  /i18n
    en.ts zh.ts index.ts
  /store
    settings.ts               // 语言/计量系统/主题(含 AsyncStorage 持久化)
/assets                       // 图标等
app.json (或 app.config.ts)
```

---

## 4. 数据模型(TypeScript)

```ts
// src/data/types.ts
export type UnitType = 'WEIGHT' | 'VOLUME';

export type IngredientCategory =
  | 'SEASONING' | 'GRAIN_FLOUR' | 'DRY_GOODS' | 'VEGETABLE' | 'SPICE' | 'OTHER';

export interface MeasureUnit {
  id: string;
  zh: string;
  en: string;
  type: UnitType;
  toBase: number;            // WEIGHT→克, VOLUME→毫升
  system?: 'metric' | 'us' | 'au' | 'cn';
}

export interface OvenTemp {
  gasMark: string;           // "4", "1/2"
  celsius: number;
  fahrenheit: number;
  descZh: string;
  descEn: string;
}

export interface Ingredient {
  id: string;
  zh: string;
  pinyin: string;
  en: string;                // 本地超市最常见叫法
  category: IngredientCategory;
  localNames?: string[];
  whereToFind: string;
  substitute?: string | null;
  note?: string | null;
  regions?: string[];        // ["NZ","AU"]
}
```

> JSON 数据直接 `import units from '../data/units.json'` 并断言为 `MeasureUnit[]` 等类型。

---

## 5. 资源数据(直接打包)
三个文件:`src/data/units.json`、`ingredients.json`、`oven.json`,格式 = 对应类型的数组。**完整种子数据见附录 A,请直接使用**,App 必须开箱即跑。

`repository.ts` 提供:`unitsByType(type)`、`ovenTable()`、`searchIngredients(query)`、`ingredientById(id)`、`ingredientsByCategory()`。数据小,启动直接 import 即可,无需异步加载。

---

## 6. 换算逻辑(`src/lib/conversion.ts`,纯函数,必须单测)

### 6.1 单位换算(同类型内)
- 基准:重量 → **克**,体积 → **毫升**。
- 公式:`result = value * from.toBase / to.toBase`(`from.type !== to.type` 时抛错或返回 null)。
- 重量(toBase=克):g=1, kg=1000, 两 liang=50, 斤 jin=500, lb=453.592, oz=28.3495(两/斤用现代大陆标准)。
- 体积(toBase=毫升),按 `system` 区分以免出错:
  - ml=1, L=1000, tsp=5
  - **cup**:metric/NZ/AU=250,us=236.588
  - **tbsp**:metric/NZ=15,**au=20**(澳洲大勺 20ml,务必区分),us≈14.79
  - 中式量米杯 `cup_cn`≈180,中式汤匙=15、茶匙=5
- 结果默认保留 1 位小数;整数则不显示小数。

### 6.2 温度
- `cToF = c*9/5+32`,`fToC = (f-32)*5/9`。
- 烤箱档位用 `oven.json` 查表展示(Gas Mark ⇄ °C ⇄ °F),不做插值。

### 6.3 重要:不做体积↔重量互转
不同食材密度不同(一杯面粉 ≠ 一杯水),v1 **只在同类型内换算**;UI 上重量、体积分两组,不允许跨组。温度一律标注"约 / approx."。

### 6.4 炉灶火候(仅说明,不换算)
大火/中火/小火/微火是**炉灶火力**(非烤箱温度),用一段文字说明各自用途(爆炒/煸/炖/保温),不给假精确数字,与烤箱温度表分开展示。

---

## 7. 逐屏规格
底部三 Tab:**换算 / 食材 / 设置**。

### 7.1 换算页 `(tabs)/index.tsx`
- 顶部分段切换:**单位** | **温度 & 火候**。
- 单位子页:数字输入框(`keyboardType="numeric"`)+ From/To 两个单位选择器(先选「重量/体积」类别,再选具体单位,切类别时单位列表随之变化)+ 实时结果卡片(大字)。杯/勺旁标当前系统(NZ 250ml 等),可跳设置切换。
- 温度子页:°C ⇄ °F 双向输入(改一边另一边实时更新)+ 烤箱档位三列对照表 + 炉灶火候说明卡片(§6.4)。
- 验收:1 斤 → g 显示 500;180°C → 356°F;表格数据与附录 A 一致。

### 7.2 食材页 `(tabs)/ingredients.tsx`
- 顶部搜索框:`生抽`/`shengchou`/`soy` 都能命中(§8)。
- 空查询时按 `category` 分组展示(可折叠)。列表项:中文名 + 英文名(副标题)+ 品类标签。点击 → `router.push('/ingredient/<id>')`。
- 验收:搜 "soy" 同时列出生抽、老抽等。

### 7.3 食材详情页 `/ingredient/[id].tsx`
- 标题区:中文名 + 拼音 + 英文名(中英同屏,大字)。
- 字段卡片:**在哪买**、**替代方案**(空则隐藏)、**提示**、**其他叫法**、适用区域标签(NZ/AU)。
- 验收:空字段不渲染空卡片。

### 7.4 设置页 `(tabs)/settings.tsx`
- 语言:跟随系统 / 中文 / English。
- 计量系统(影响杯/勺):NZ(metric) / AU / US。
- 主题:跟随系统 / 浅 / 深。
- 关于:版本号、"本应用不收集任何个人数据"、隐私政策链接占位。
- 全部用 `settings` store + AsyncStorage 持久化,重启后保留。

---

## 8. 搜索(`src/lib/search.ts`)
- 为每个 Ingredient 预构建可搜索串:`zh + pinyin(去空格去声调) + en + localNames`,全小写。
- 查询同样小写/去声调后做 `includes` 匹配;命中 `zh`/`en` 前缀者排前。
- 数据仅几百条,内存线性扫描即可,**不引入数据库或检索库**。

---

## 9. 国际化(i18n)
- `i18n-js` + `expo-localization`;UI 文案放 `src/i18n/{en,zh}.ts`。
- 食材/单位的中英内容来自数据文件,不进 i18n 词典。
- 设置里切语言即时生效(更新 i18n locale + 触发重渲染)。

---

## 10. 验收标准清单(完成定义)
- [ ] App 离线可用,代码中无任何网络请求。
- [ ] 满足 targetSdk 35,`eas build` 能产出 release AAB。
- [ ] 三个 Tab + 详情页路由正常。
- [ ] §6 换算公式正确且有通过的 `jest` 测试。
- [ ] 食材搜索中/拼音/英文三种输入都能命中。
- [ ] 中英双语 + 深色模式可切换并即时生效、可持久化。
- [ ] 附录 A 种子数据全部正确加载、无崩溃。
- [ ] 未实现任何 §1.3 非目标功能。

---

## 11. 分阶段实现计划(请按此顺序,每阶段产出可运行代码)

> **使用方式(给开发者):** 把每个 Stage 当作给 AI 的**一次独立提示**;做完先 `npx expo start` 跑通再进下一个。每条提示结尾附:"严格按规格文档实现,不要增加非目标功能。"

- **Stage 1 — 骨架**:用 `create-expo-app`(TypeScript 模板)初始化;配 Expo Router;`(tabs)` 三个空白 Tab + 一个详情路由占位,导航跑通。
- **Stage 2 — 数据层**:§4 类型;把附录 A 的 JSON 放入 `src/data/`;实现 `repository.ts` 查询接口;`search.ts` 辅助。
- **Stage 3 — 换算引擎**:`conversion.ts`(§6)+ `jest-expo` 单测覆盖重量/体积/温度。
- **Stage 4 — 换算页**:§7.1,接入引擎与数据,实时结果。
- **Stage 5 — 食材页 + 详情页**:§7.2 / §7.3 + §8 搜索。
- **Stage 6 — 设置 + i18n + 主题**:§7.4 / §9,深色模式 + 语言切换 + AsyncStorage 持久化。
- **Stage 7 — 收尾**:空状态、错误处理、应用图标占位、`eas.json` 配 production profile(AAB)、确认 target API 35、跑一遍 §10 验收清单。

---

## 附录 A:种子数据(直接用,可开箱运行)

### A.1 units.json
```json
[
  {"id":"g","zh":"克","en":"gram (g)","type":"WEIGHT","toBase":1.0},
  {"id":"kg","zh":"千克","en":"kilogram (kg)","type":"WEIGHT","toBase":1000.0},
  {"id":"liang","zh":"两","en":"liang","type":"WEIGHT","toBase":50.0},
  {"id":"jin","zh":"斤","en":"jin","type":"WEIGHT","toBase":500.0},
  {"id":"oz","zh":"盎司","en":"ounce (oz)","type":"WEIGHT","toBase":28.3495},
  {"id":"lb","zh":"磅","en":"pound (lb)","type":"WEIGHT","toBase":453.592},

  {"id":"ml","zh":"毫升","en":"millilitre (ml)","type":"VOLUME","toBase":1.0},
  {"id":"l","zh":"升","en":"litre (L)","type":"VOLUME","toBase":1000.0},
  {"id":"tsp","zh":"茶匙","en":"teaspoon (tsp)","type":"VOLUME","toBase":5.0,"system":"metric"},
  {"id":"tbsp_metric","zh":"汤匙(15ml)","en":"tablespoon (NZ/UK, 15ml)","type":"VOLUME","toBase":15.0,"system":"metric"},
  {"id":"tbsp_au","zh":"汤匙(澳20ml)","en":"tablespoon (AU, 20ml)","type":"VOLUME","toBase":20.0,"system":"au"},
  {"id":"cup_metric","zh":"杯(250ml)","en":"cup (NZ/AU/UK, 250ml)","type":"VOLUME","toBase":250.0,"system":"metric"},
  {"id":"cup_us","zh":"杯(美240ml)","en":"cup (US, 240ml)","type":"VOLUME","toBase":236.588,"system":"us"},
  {"id":"cup_cn","zh":"量米杯(约180ml)","en":"rice cooker cup (~180ml)","type":"VOLUME","toBase":180.0,"system":"cn"}
]
```

### A.2 oven.json
```json
[
  {"gasMark":"1/4","celsius":110,"fahrenheit":225,"descZh":"极低温,慢烤/烘干","descEn":"Very cool"},
  {"gasMark":"1/2","celsius":120,"fahrenheit":250,"descZh":"极低温","descEn":"Very cool"},
  {"gasMark":"1","celsius":140,"fahrenheit":275,"descZh":"低温","descEn":"Cool"},
  {"gasMark":"2","celsius":150,"fahrenheit":300,"descZh":"低温","descEn":"Cool"},
  {"gasMark":"3","celsius":170,"fahrenheit":325,"descZh":"中低温","descEn":"Warm"},
  {"gasMark":"4","celsius":180,"fahrenheit":350,"descZh":"中温,最常用烘焙","descEn":"Moderate"},
  {"gasMark":"5","celsius":190,"fahrenheit":375,"descZh":"中高温","descEn":"Moderately hot"},
  {"gasMark":"6","celsius":200,"fahrenheit":400,"descZh":"中高温","descEn":"Moderately hot"},
  {"gasMark":"7","celsius":220,"fahrenheit":425,"descZh":"高温","descEn":"Hot"},
  {"gasMark":"8","celsius":230,"fahrenheit":450,"descZh":"高温","descEn":"Hot"},
  {"gasMark":"9","celsius":240,"fahrenheit":475,"descZh":"极高温","descEn":"Very hot"}
]
```

### A.3 ingredients.json(起步 15 条;上线前自行扩到 150–250 条)
```json
[
  {"id":"soy_light","zh":"生抽","pinyin":"sheng chou","en":"light soy sauce","category":"SEASONING","localNames":["soy sauce (thin)"],"whereToFind":"亚洲调料区或国际食品区,瓶身常标 light 或 生抽","substitute":"普通酱油 + 少许水","note":"调味为主,色浅、咸鲜","regions":["NZ","AU"]},
  {"id":"soy_dark","zh":"老抽","pinyin":"lao chou","en":"dark soy sauce","category":"SEASONING","localNames":["soy sauce (dark)"],"whereToFind":"亚洲调料区","substitute":"生抽+少量糖色(上色效果弱)","note":"主要用于上色,味偏甜醇","regions":["NZ","AU"]},
  {"id":"oyster_sauce","zh":"蚝油","pinyin":"hao you","en":"oyster sauce","category":"SEASONING","localNames":[],"whereToFind":"亚洲调料区","substitute":"素食用香菇蚝油","note":"提鲜增稠","regions":["NZ","AU"]},
  {"id":"shaoxing_wine","zh":"料酒/绍兴酒","pinyin":"liao jiu","en":"Shaoxing cooking wine","category":"SEASONING","localNames":["Chinese cooking wine"],"whereToFind":"亚超酒/调料区","substitute":"dry sherry(干雪利酒)","note":"去腥增香","regions":["NZ","AU"]},
  {"id":"chili_crisp","zh":"老干妈/辣椒酱","pinyin":"lao gan ma","en":"chili crisp / chili oil sauce","category":"SEASONING","localNames":["chilli crisp"],"whereToFind":"亚超;主流超市国际区偶有","substitute":null,"note":"香辣下饭","regions":["NZ","AU"]},
  {"id":"potato_starch","zh":"太白粉/淀粉","pinyin":"tai bai fen","en":"potato starch","category":"GRAIN_FLOUR","localNames":["corn starch(可替)"],"whereToFind":"烘焙区","substitute":"玉米淀粉 corn starch","note":"勾芡/上浆;台式太白粉≈马铃薯淀粉","regions":["NZ","AU"]},
  {"id":"plain_flour","zh":"中筋面粉","pinyin":"zhong jin mian fen","en":"plain / all-purpose flour","category":"GRAIN_FLOUR","localNames":["all-purpose flour"],"whereToFind":"烘焙区","substitute":null,"note":"包子馒头饺子家常用","regions":["NZ","AU"]},
  {"id":"glutinous_rice_flour","zh":"糯米粉","pinyin":"nuo mi fen","en":"glutinous rice flour","category":"GRAIN_FLOUR","localNames":["sweet rice flour","mochiko"],"whereToFind":"亚超米面区","substitute":null,"note":"汤圆/年糕","regions":["NZ","AU"]},
  {"id":"vermicelli","zh":"粉丝/冬粉","pinyin":"fen si","en":"mung bean vermicelli / glass noodles","category":"DRY_GOODS","localNames":["glass noodles","cellophane noodles"],"whereToFind":"亚超干货区","substitute":null,"note":"泡软即用","regions":["NZ","AU"]},
  {"id":"dried_shiitake","zh":"香菇(干)","pinyin":"xiang gu","en":"dried shiitake mushrooms","category":"DRY_GOODS","localNames":[],"whereToFind":"亚超干货区","substitute":"鲜香菇 fresh shiitake","note":"泡发后香气更浓","regions":["NZ","AU"]},
  {"id":"sichuan_pepper","zh":"花椒","pinyin":"hua jiao","en":"Sichuan pepper(corns)","category":"SPICE","localNames":["Szechuan pepper"],"whereToFind":"亚超香料区","substitute":null,"note":"麻味来源,勿与黑胡椒混","regions":["NZ","AU"]},
  {"id":"star_anise","zh":"八角","pinyin":"ba jiao","en":"star anise","category":"SPICE","localNames":[],"whereToFind":"超市香料区/亚超","substitute":null,"note":"卤味/炖肉","regions":["NZ","AU"]},
  {"id":"coriander","zh":"香菜","pinyin":"xiang cai","en":"coriander / cilantro","category":"VEGETABLE","localNames":["cilantro(美)"],"whereToFind":"蔬菜区;英联邦国家标 coriander","substitute":null,"note":"注意:英文 coriander 也指芫荽籽","regions":["NZ","AU"]},
  {"id":"bok_choy","zh":"小白菜/青江菜","pinyin":"xiao bai cai","en":"bok choy / pak choi","category":"VEGETABLE","localNames":["pak choi"],"whereToFind":"蔬菜区或亚超","substitute":null,"note":"清炒/汤","regions":["NZ","AU"]},
  {"id":"chinese_cabbage","zh":"大白菜","pinyin":"da bai cai","en":"napa / wombok cabbage","category":"VEGETABLE","localNames":["wombok","Chinese cabbage"],"whereToFind":"蔬菜区,常标 wombok(澳新)","substitute":null,"note":"火锅/饺子馅","regions":["NZ","AU"]}
]
```

> 把 ingredients.json 扩到 150–250 条,是这个 App 真正的价值与工作量所在;字段标准照上面这 15 条即可。
```
