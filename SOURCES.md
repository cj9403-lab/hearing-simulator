# 1.6 版更新

預設四頻平均改為 50、65、90 dB HL；4000 Hz 分別為 60、75、100 dB HL。50 與 90 的曲線由上一版各增加 5 dB 聽閾，65 曲線保留。既有頻率上限與濾波方法不變。專案格式升至 version 4；舊版 45、85 預設載入時保留數值並顯示為自訂頻帶。

兩軌圖表改為實際播放音訊的 FFT 動態頻譜，使用各音軌濾波後的左右聲道功率平均，加上總輸出增益，涵蓋 80–16000 Hz。音量、靜音、A／B、播放進度與循環皆依實際訊號更新，停止或暫停清空。圖中 dBFS 是數位頻譜量值，不是 dB HL 或校準聲壓。

# 1.5 版素材與操作更新

本版使用免費開源 Kokoro-82M-v1.1-zh 在本機生成 16 個聲線、10 種情境、640 段話語。完整清單與模型授權見「聲音素材說明.md」。全部新話語隨離線檔案提供；播放、匯出、存檔不需語音服務帳號或點數。

關注話語依背景情境切換，雙人主要對話依序接話。人聲及環境聲為互斥背景模式。新版專案為 version 3，移除前後比較；舊版後方設定匯入時折算成音軌音量。

所有音源在混音前統一響度基準；聽損處理後不再補大音量。聽損頻帶、原音／模擬比較及每頻率上限沿用 1.2 版。以下保留歷次方法與素材紀錄，歷史規格不代表本版操作介面。

# 1.4 版素材更新

目前選單中的所有人聲已更換為台灣國語合成聲。2 位男性、2 位女性及 3 種模擬童聲的來源、生成編號與全文見「台灣國語素材說明.md」。免費生成 636 字元，沒有付款。舊版餐廳與教室現場錄音已從使用中的選單移除，改用國語人聲與合成環境；其餘無對話的生活錄音保留。下方為原模型及歷次來源紀錄，部分素材僅供舊專案相容而保留。

# 聽損模擬工作室：來源與方法

## 參考來源

本離線工具依使用者指定的 [CDC/NIOSH Hearing Loss Simulator（HLSimWeb）](https://wwwn.cdc.gov/niosh-mining/HLSimWeb) 製作。參考網站於 2026 年 9 月 17 日可見的版本為 **4.0.29.0**。介面已另行設計為繁體中文，並增加音訊匯出及專案存檔。

本工具為獨立製作，並非 CDC/NIOSH 官方產品，也不表示 CDC/NIOSH 認可。聲音來源紀錄不對素材著作權或再散布授權作額外主張。

## 模擬方法

主要聲音與背景聲音依各自音量混音，再通過十段峰值型（peaking）濾波器。參考原站公開的 [hlsim.js](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/hlsim.js) 所呈現的串接方式、中心頻率與實際參數值。將相同線性濾波器套用至混合訊號，與各音軌先套用相同濾波器後再混合具有相同的線性處理結果。

中心頻率依序為 **125、250、500、1000、1500、2000、3000、4000、6000、8000 Hz**。125 Hz 的 Q 值為 24；其餘九段為 12。原站最後一段的程式使用 `filter.Q = 24`，而非 `filter.Q.value = 24`；本工具採用其實際保留的 Q = 12 行為。

原站常見型態的濾波器增益如下。數值單位為 dB，負值表示衰減；這些是音訊濾波設定，不是對使用者的聽力量測結果。

| 常見型態 | 125 | 250 | 500 | 1000 | 1500 | 2000 | 3000 | 4000 | 6000 | 8000 Hz |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 無聽損 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 輕度（原站 Mild） | 0 | 0 | 0 | 0 | -5 | -10 | -10 | -20 | -10 | 0 |
| 中度（原站 Moderate） | 0 | 0 | -10 | -10 | -15 | -20 | -20 | -30 | -20 | -10 |
| 中重度（原站 Moderate/severe） | 0 | 0 | -10 | -20 | -25 | -30 | -30 | -40 | -30 | -20 |

### 本工具 1.1 版的教學預設（2026-09-18 更新）

依使用者指定，按鈕名稱改為「輕中度 45 dB」「中重度 65 dB」「重度 85 dB」。這些數值是 **500、1000、2000、4000 Hz 四個頻率的平均模擬聽閾**；4000 Hz 均比該平均差 10 dB，分別為 **55、75、95 dB**。名稱及曲線為本工具的教學設定，不是 NIOSH 原站的三組預設，也不代表臨床分級標準。

下表為正值表示的模擬聽閾。音訊濾波器使用其相反數作為增益；例如 95 對應 −95 dB。曲線以原預設的相對走向為基礎，調整尺度與整體位移以同時滿足平均值及 4000 Hz 條件，再取整數。

| 本工具預設 | 125 | 250 | 500 | 1000 | 1500 | 2000 | 3000 | 4000 | 6000 | 8000 Hz | 四頻平均 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 無聽損 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 輕中度 45 dB | 39 | 39 | 39 | 39 | 43 | 47 | 47 | 55 | 47 | 39 | 45 |
| 中重度 65 dB | 51 | 51 | 59 | 59 | 63 | 67 | 67 | 75 | 67 | 59 | 65 |
| 重度 85 dB | 68 | 68 | 75 | 82 | 85 | 88 | 88 | 95 | 88 | 82 | 85 |

自訂模擬聽閾可輸入 −12 至 100 dB，對應左側 −100 至 +12 dB 的增益。原站年齡與噪音暴露模型的公式與輸出範圍保持原樣。新版專案格式為 version 2；舊版 version 1 的預設專案會以「自訂頻帶」還原其原有增益，避免改變舊專案音效。

模擬示範的是特定頻率的衰減效果，未建立完整的個人聽覺知覺模型，也不具聽力檢查或診斷功能。未校準的電腦音量與耳機輸出不能直接換算成臨床聽閾或聲壓值。主要聲音／背景聲音對應原站 Foreground／Background 的混音角色；本工具未建立前後方位的空間聲學模型。

音訊運算使用瀏覽器 Web Audio。預覽與匯出使用相同濾波設定；匯出以 OfflineAudioContext 產生聲音，再編碼為 16-bit PCM 立體聲 WAV。1.5 版僅在音源層統一響度；混音及聽損處理後不再正規化，因此仍可固定播放音量比較原音與模擬效果。

## 年齡與噪音暴露預測

預測計算轉寫自原站公開提供的 [HLSimWeb.wasm](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/_framework/HLSimWeb.wasm) 中 `HLSimWeb.Logic.ANSIS344` 的原始方法；原站模型依據 ANSI S3.44。本工具保留原始係數、單精度浮點中間值、取最接近偶數的捨入方式，以及最後 **−80 至 +12 dB** 的輸出範圍。部分統計分位設定可能產生正增益，本工具保留原模型結果。

介面提供年齡 **20–80 歲**、暴露年數 **0–40 年**、噪音時量平均 **75–100 dBA**，並可選擇模型性別分類與 **0.1、0.25、0.5、0.75、0.9** 統計分位，以及分別納入年齡／噪音因素。噪音範圍依 [NIOSH 使用手冊](https://stacks.cdc.gov/view/cdc/160865/cdc_160865_DS1.pdf) 所列；這是群體統計模型示範，不是個人的聽力預測或診斷。使用手冊亦指出此類模擬無法完整重現聽損造成的響度知覺變化。

轉寫的 JavaScript 計算已以 **5,600 組個案**與原版 C# 方法比較，結果一致。此檢查驗證數值相容性，不代表模型對個人的臨床效度。

原始程式來源版本為 `4.0.29.0`；資訊版本為 `4.0.29+a0e2577cc67d7ca0345e8d3394fef5862f2c3f19`。來源檔案 SHA-256 如下：

```text
87853ec0f2a742127efd5c7deca849177a1a4992e85105fe41ab15e2b0a7ad56  hlsim.js
9bd1f6c16e171567128fce7cc72b4683ac6bac21f2db3cde737573d90cf33e5c  HLSimWeb.wasm
```

## 離線使用與資料

內建的 20 個聲音已完整放入 sound-library.js，無須連線下載。匯入的個人音訊、模擬、音訊輸出與專案存檔均在此電腦的瀏覽器中處理；本包不包含遙測或音檔上傳服務。原站連結及下列素材連結僅供查閱來源，只有使用者自行開啟時才需連線。

內建聲音保留原始 FLAC 位元組，未重新取樣或轉碼；播放與匯出時會由瀏覽器依音訊環境解碼／處理。繁體中文名稱由本工具提供。

取得時間（UTC）：2026-09-17T13:51:30.079Z。共 **20** 個檔案，原始總大小 **11,733,108 bytes**。

## 內建聲音清單

| # | 素材 | 長度（秒） | 原始大小（bytes） | 來源 |
|---:|---|---:|---:|---|
| 1 | 人聲：男性說話 | 37.220 | 1,002,038 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Male.flac) |
| 2 | 人聲：女性說話 | 37.875 | 1,184,437 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Female.flac) |
| 3 | 多人交談：男性 | 7.025 | 270,600 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Babble-Male.flac) |
| 4 | 多人交談：女性 | 5.293 | 208,561 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Babble-Female.flac) |
| 5 | 多人交談：男女混合 | 5.758 | 225,497 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Babble-Male-Female.flac) |
| 6 | 機械：履帶式鑽機 | 6.888 | 306,124 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Air%20Track%20Drill.flac) |
| 7 | 機械：鼓風機 | 8.567 | 279,414 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Blower.flac) |
| 8 | 機械：折床 | 7.040 | 233,996 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Brake%20Press.flac) |
| 9 | 機械：推土機 | 3.183 | 78,486 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Bulldozer.flac) |
| 10 | 機械：連續運輸機 | 26.560 | 1,026,893 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Continuous%20Haulage.flac) |
| 11 | 機械：連續採礦機與運輸機 | 4.982 | 209,131 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Continuous%20Miner%20with%20Continuous%20Haulage.flac) |
| 12 | 機械：研磨機 | 10.155 | 304,676 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Grinder.flac) |
| 13 | 機械：噴射客機起飛 | 22.678 | 580,417 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Jet%20Takeoff.flac) |
| 14 | 機械：矽砂研磨廠 | 6.547 | 264,111 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Silica%20Mill.flac) |
| 15 | 隨機噪音：高頻 | 10.000 | 391,016 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Generic-High.flac) |
| 16 | 隨機噪音：低頻 | 20.000 | 432,221 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Generic-Low.flac) |
| 17 | 音樂：古典 | 59.425 | 1,879,083 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Music-Classical.flac) |
| 18 | 音樂：流行 | 59.425 | 2,006,452 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Music-Pop.flac) |
| 19 | 耳鳴示例：4 kHz 鋸齒波 | 10.000 | 480,201 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Simulated%20Tinnitus%20(4KHz%20sawtooth).flac) |
| 20 | 警示：倒車警報 | 12.000 | 369,754 | [原始 FLAC](https://wwwn.cdc.gov/niosh-mining/HLSimWeb/sounds/Warning%20-%20Backup%20alarm.flac) |

## 檔案完整性紀錄

全部 20 個內嵌聲音皆已驗證 FLAC 檔頭、大小、SHA-256，並確認從 Base64 還原後與下載的原始檔案逐位元組一致。此驗證針對檔案完整性，並不代表臨床效度驗證。

聲音包大小：15,648,143 bytes。

聲音包 sound-library.js 的 SHA-256：

```text
6f029a00d256c1d75d60f1027dec41db4aa6041f1711c684daa5d6672b674a04
```

各原始聲音檔案的 SHA-256：

```text
93660d68a0e8047d7c6baa38f2d90694e0cd63db65af6db0d3f74af6465156ac  Male.flac
3ea202668f1e41a9c34ea96490779e6bebbe3ad39f7ee95076d5db32d6700e08  Female.flac
f6fab52ccc5db71ee184e705495b5bbcd29f3d63651ce2d361d43a7a1a4fb652  Babble-Male.flac
40a0f3f6445c898bafd6e3e24c2916af48681b85e3cb5fcf7137dfd73767e2ab  Babble-Female.flac
cab483b622bf1d243b1e24c56a3520a965ddd357bd27881fd342419cbd16564e  Babble-Male-Female.flac
f0045c7288fc54979323f65db11dfff301361a569320bc39fd0e2ad978944c99  Air Track Drill.flac
53eef6d21af8453787df325eb1f8589f1ff6250f30b2a40c8e8b0f94be67f5b4  Blower.flac
a2a57a395f7a97f00bbe1d56729a1e8fd4912e1a86b35a8560faf5778b818081  Brake Press.flac
055ee57399a537c94b417f31d7a19986c023dd282c92646d05115a79067910da  Bulldozer.flac
8683413c2eecfb03149eecb8355fcf5d74160a6a45f872fa6837f280c212fbba  Continuous Haulage.flac
1bf6244f3a88fb3933dc215230919dc59adcac4ed3aaceb1dd092eadbe9f56fa  Continuous Miner with Continuous Haulage.flac
98e4cb5445ae3c15b9c212e01bba39b7683941e722f03cc6b988e87a2b10267c  Grinder.flac
3d4a27c79d21738ae3b58deee298e179e4d33d5a4965c0d48396983362987a9d  Jet Takeoff.flac
623a70faa75b7482a1200871250e790b1450233272dfb6afc430da33ed9ede30  Silica Mill.flac
40e1f97f1b4da8f04b098d77fe906f53803f12d1e7f677e6c5ef3f14001c0a47  Generic-High.flac
a1701db3d9ad598d6999d5dafd7aec1243d3bfe038c99692c0d48a678bd2fbb3  Generic-Low.flac
76074988e800bab08f436deb137987a546032dfac5b1b6da65c54d43f6db9edb  Music-Classical.flac
fe7ace1656e81269597c9993941873a3102edabc70a3b74efd1dae87c9192c80  Music-Pop.flac
f5e08685810d1a7b42f2ab56a0366af0c2e7534644d7170d47bee2b2b5703dab  Simulated Tinnitus (4KHz sawtooth).flac
49a323355a35083c36f01db4ffa71cf3779fd8853407269e48b2bd6af02260d1  Warning - Backup alarm.flac
```

## 1.3 日常環境與人數組合

- 關注的聲音保留5種人聲與匯入／錄音。背景共35種：21種日常情境（7種公共領域實際錄音、14種原創合成情境）、12種人數組合、2種工作場所錄音。
- 新錄音授權與處理紀錄見「環境錄音來源.md」及「兒童聲音來源.md」。兒童是CC0真實4歲兒童的英語數數錄音，多人由單一素材不同起點、節奏及音色疊加模擬，不宣稱來自不同真實兒童。
- 自訂組合指定成人與兒童各0–5人、合計最多10人，另混入生活情境；組合音量比例與人數可儲存至專案。環境既有人聲不包含在指定人數中。
- 可見選單移除所有方向選項；舊方位素材只用於舊專案還原。
- 所有音訊處理離線完成，無付費音訊API；聽損頻帶算法與各頻率上限維持不變。

- 依使用者最新調整保留一組前／後音量比較：同一段背景的後方比較額外減少6dB，不另列方向素材；模式同步適用試聽、WAV與專案。此為教學音量設定。
