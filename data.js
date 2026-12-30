// 全站內容。角色代碼：R 正方、O 反方、V 評論方、J 評審
const ROLE={R:['正方','Reporter'],O:['反方','Opponent'],V:['評論方','Reviewer'],J:['評審','Jury'],B:['觀摩','Observer']};
const WEIGHT={R:3,O:2,V:1};
// [角色, 分鐘, 名稱, 主持人英文口令, 現在該做什麼, 是否為準備時間, 只在第1~4場]
const STAGES=[
['O',1,'反方提出挑戰','The Opponent challenges the Reporter.','說出題號，不解釋理由。',0,1],
['R',1,'正方接受或拒絕','Does the Reporter accept the challenge?','接受就準備。拒絕就記下題號，反方改挑別題。',0,1],
['R',4,'正方準備','The Reporter may now prepare.','開簡報、測影片、擺道具。隊友幫忙，主講人安靜想開場。',1,0],
['R',12,'正方報告','The Reporter has the floor for twelve minutes.','反方和評論方同時記下模型、數據、結論各一個疑點。',0,0],
['O',2,'反方提問','The Opponent may ask questions.','只問確認用的短問題，不在這裡辯論。',0,0],
['O',3,'反方準備','The Opponent may now prepare.','從疑點裡選兩到三個，排好先後順序。',1,0],
['O',14,'反方發言與雙方討論','The Opponent has the floor, followed by the discussion.','發言最多 4 分鐘，剩下的時間由反方主導討論。',0,0],
['O',1,'反方總結','The Opponent summarises the discussion.','說出討論得到的共識，和還沒解決的問題。',0,0],
['V',3,'評論方提問','The Reviewer may ask questions.','正方、反方都要問到。',0,0],
['V',2,'評論方準備','The Reviewer may now prepare.','把優缺點排出輕重，刪掉小事。',1,0],
['V',5,'評論方發言','The Reviewer has the floor for five minutes.','先評正方，再評反方，最後指出討論漏掉的重點。',0,0],
['R',2,'正方總結','The Reporter gives the concluding remarks.','回應最重要的一兩個批評，再重申結論。',0,0],
['J',5,'評審提問','The Jury may ask questions.','被問的人直接回答，一題控制在三十秒內。',0,0]];

const CARDS={
R:{job:'用 12 分鐘讓評審相信：你看懂了現象，模型和數據對得上，也知道模型在哪裡失效。',
plan:[['現象與問題',1],['模型與假設',3.5],['實驗裝置與方法',2],['結果與理論比較',4],['結論與限制',1.5]],
tips:['第一分鐘就說出答案的方向，不要等到最後才揭曉。','每張圖說三件事：座標軸是什麼、趨勢是什麼、和模型差多少。','公式只講每一項的物理意義，推導放附錄。','被質疑時先回答問題，再補理由。','不知道就說明已知的範圍，不要硬撐或轉移話題。'],
bad:['照製作的時間順序講故事','把不合的數據拿掉卻沒交代','一張投影片放滿文字'],
say:[['Our main result is that … depends on … .','我們的主要結果是……取決於……'],
['We assume that … , which is valid as long as … .','我們假設……，只要……就成立'],
['The solid line is our model, with no free parameters.','實線是模型，沒有自由參數'],
['The model breaks down when … , because … .','模型在……時失效，因為……'],
['Let me show you the data for that.','我用數據來回答'],
['We have not measured that, but from our model we would expect … .','這點我們沒有量，但由模型預期……'],
['Could you please rephrase the question?','可以請您換個方式再問一次嗎？']]},
O:{job:'找出報告裡最關鍵的弱點，並帶著正方把物理談清楚。不是講自己的研究，也不是吵贏對方。',
plan:[['發言：摘要、優點、弱點',4],['討論第一個重點',4],['討論第二個重點',3],['討論第三個重點',2],['收尾，確認共識',1]],
tips:['先用一句話公平地摘要對方的結論，再開始質疑。','重點只選兩到三個，影響結論最大的先談。','問題要短，一次問一件事，等對方答完。','對方答得好就承認，馬上換下一點。','時間由你掌控。對方講太久，要有禮貌地拉回主題。'],
bad:['糾結錯字、圖的顏色這類小事','用「我們做的結果是……」展開自己的報告','連問五題，每題都沒談完'],
say:[['Thank you for your report. Let me briefly summarise it.','謝謝你的報告，我先簡短摘要'],
['I would like to focus on two main points.','我想集中談兩個重點'],
['How did you justify the assumption that … ?','你如何說明……這個假設合理？'],
['Would you agree that … ?','你同意……嗎？'],
['I see your point. Let us move on to … .','我理解了，我們接著談……'],
['Sorry to interrupt, but in the interest of time … .','抱歉打斷，因為時間有限……'],
['We agreed that … , but … is still open.','我們同意……，但……還沒有解決']]},
V:{job:'站在高一層的位置，同時評論正方和反方，告訴評審這場討論真正重要的是什麼。',
plan:[['正方報告的優點與缺點',2],['反方質疑的優點與缺點',1.75],['討論漏掉的重點與結論',1.25]],
tips:['聽報告時分兩欄記：正方說了什麼、反方抓到什麼。','每個優缺點都附上具體例子，例如哪張圖、哪個假設。','反方漏掉的關鍵問題，由你指出來，這是最能加分的地方。','排出輕重，不要每一點都講一樣久。','不要重新開始一場辯論，也不要再報告一次。'],
bad:['只評正方，忘了反方','只說 very good，沒有理由','把聽到的內容從頭覆述一遍'],
say:[['The strongest part of the report was … .','這份報告最強的部分是……'],
['However, the comparison between theory and experiment was … .','不過，理論與實驗的比較……'],
['The Opponent correctly pointed out that … .','反方正確指出……'],
['The Opponent could have asked about … .','反方本來可以問……'],
['The discussion focused on … , but the key issue is … .','討論集中在……，但關鍵是……'],
['To both teams: how would … change the result?','請問兩隊：……會如何改變結果？'],
['Overall, the problem was … .','整體來說，這個問題……']]}};

const QUESTIONS=[
['模型','Which assumption in your model matters most, and how did you test it?','模型裡最重要的假設是哪一個？你怎麼檢驗它？'],
['模型','What happens to your equation in the limit where this parameter goes to zero?','這個參數趨近零時，你的式子會變成什麼？'],
['模型','What is the physical meaning of this term?','這一項的物理意義是什麼？'],
['模型','Which effects did you neglect, and how large are they?','你忽略了哪些效應？它們大約多大？'],
['模型','Is this fit parameter consistent with an independent measurement?','這個擬合參數和獨立量測的結果一致嗎？'],
['模型','Can you explain the result without using the equation?','不用公式，你能解釋這個結果嗎？'],
['實驗','How did you keep the other variables constant?','其他變因是怎麼固定的？'],
['實驗','How many times did you repeat each measurement?','每個條件重複量了幾次？'],
['實驗','What is the main source of uncertainty in your set-up?','裝置最主要的不確定度來源是什麼？'],
['實驗','How do you know the measuring method does not disturb the system?','怎麼知道量測方法沒有干擾系統？'],
['實驗','Why did you choose this range of values?','為什麼選這個範圍？'],
['數據','What do the error bars represent?','誤差棒代表什麼？'],
['數據','Why does this point deviate from the curve?','這個點為什麼偏離曲線？'],
['數據','Could another function fit these data equally well?','換一種函數，能不能擬合得一樣好？'],
['數據','Is this deviation systematic or random?','這個偏差是系統性的，還是隨機的？'],
['數據','Why did you plot it on these axes?','為什麼選這樣的座標軸作圖？'],
['結論','Under what conditions is your conclusion no longer valid?','在什麼條件下，你的結論不再成立？'],
['結論','Does your conclusion answer every part of the problem?','你的結論回答了題目的每個要求嗎？'],
['結論','What would you predict for a set-up twice as large?','裝置放大兩倍，你預測會怎樣？'],
['結論','If you had one more month, which experiment would you do first?','再給你一個月，你會先做哪個實驗？']];

const CRIT={R:['現象與物理解釋','理論模型','實驗與數據','理論與實驗的比較','簡報與回答問題'],
O:['疑點切中要害','優先順序與時間掌控','討論推進了物理理解','態度尊重，問題清楚'],
V:['正反雙方都評到','優缺點有根據、有輕重','指出漏掉的關鍵','提問有用']};

const STUDENT=[
['研究',['每題都實際試做過一次，分成主攻、備用、拒絕','主攻題各讀過 3 篇以上文獻，寫得出它的假設','裝置能重複產生現象，留有照片和尺寸','每個條件都重複量測，原始數據有備份','每題至少一張圖，把理論曲線和實驗點放在一起','說得出模型在什麼範圍失效']],
['簡報',['英文報告計時在 12 分鐘內','每張圖都有座標軸、單位和誤差棒','引用的文獻和圖片都有標來源','附錄備好常被問到的圖和推導']],
['練習',['每個人都當過反方','每個人都當過評論方','完整模擬賽至少三次，都照正式時間','被問倒的問題有清單，也都補上答案']],
['出發前',['簡報和影片存在電腦裡，斷網也能播放','另備一份隨身碟，帶齊轉接頭和充電器','主講人排班符合次數上限']]];

const COACH=[
['報名與行政',['主辦單位已回覆，確認完成報名','每隊的領隊老師不同，每人只帶一隊','家長同意書、公假、保險','確認今年的場地後再訂交通和住宿','經費分耗材、裝置、列印、交通住宿、模擬賽評審']],
['每週會議，每題問三件事',['這週多了哪張圖？','卡在哪裡？','下週要量什麼？']],
['進度與公平',['兩週做不出可重複的現象，就換題或降為備用','檢查研究紀錄有日期、原始數據和引用來源','同校兩隊只共用原始數據，論證和結論各自完成']],
['安全',['雷射用低功率，固定光路並擋住反射光','通電裝置限制電壓，不碰裸露接點','低溫混合物要戴手套，酒精遠離火源','強力磁鐵防夾手，旋轉裝置加護罩']],
['模擬賽',['每次照正式時間，三個角色都輪到','請過校外物理老師或學長姐當評審','請英文老師聽過一次','賽後十分鐘，每人寫下一個要改的地方']]];
