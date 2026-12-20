(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  const PERIODS = [
    '第 1 節・國語課',
    '第 2 節・數學課',
    '第 3 節・自然課',
    '第 4 節・社會課',
    '午休・崩潰時刻',
    '第 5 節・生活課',
    '第 6 節・綜合課',
    '放學前・聯絡簿地獄'
  ];

  // ==================== 白目學生事件池 ====================
  const BRAT_EVENTS = [
    {
      id: 'brat_go_back',
      type: 'brat',
      name: '五年三班・欠揍王阿凱',
      desk: '📱 ✈️ 🖍️',
      quote: '「老師你吵屁喔？一直唸唸唸，你怎麼不滾回去啦！」',
      avatar: { hairStyle: 'spiky', hairColor: '#1A1A2E', shirtColor: '#FF6B6B', variant: 0 },
      roastBack: '「你才給我閉上你那張臭嘴！講話像沒家教的小流氓，滾回幼稚園重新學怎麼當人再來跟我說話！」',
      apology: '「老師對不起！剛才是我太沒禮貌，以後一定乖乖坐好聽您上課…」',
      sfxWord: '嗆爆教做人！'
    },
    {
      id: 'brat_salary',
      type: 'brat',
      name: '六年二班・目中無人小豪',
      desk: '🎮 🃏 🥤',
      quote: '「干你屁事喔？我爸說你只是領死薪水的，憑什麼管我啦！」',
      avatar: { hairStyle: 'bowl', hairColor: '#3D2B1F', shirtColor: '#4EA8DE', variant: 1 },
      roastBack: '「我領薪水至少靠自己本事！你考 12 分只會靠爸還敢在這邊大呼小叫？等你能自己賺一塊錢再來跟我囂張！」',
      apology: '「老師非常抱歉！是我目中無人，回去一定好好讀書不靠爸了…」',
      sfxWord: '社會性死亡！'
    },
    {
      id: 'brat_homework',
      type: 'brat',
      name: '四年一班・頂嘴怪阿軒',
      desk: '🧻 🦖 ✏️',
      quote: '「靠北喔！這題那麼難誰會寫啦！你自己去寫啊白痴喔！」',
      avatar: { hairStyle: 'spiky', hairColor: '#2B2D42', shirtColor: '#FF9F1C', variant: 0 },
      roastBack: '「題目不會寫還敢罵老師白痴？腦袋長在脖子上是用來裝飾的嗎？沒本事就乖乖閉嘴聽課，裝什麼老大！」',
      apology: '「老師真對不起！剛才不該罵髒話頂嘴，這題我馬上乖乖訂正…」',
      sfxWord: '直接閉嘴！'
    },
    {
      id: 'brat_contactbook',
      type: 'brat',
      name: '五年一班・擺爛姐小晴',
      desk: '💄 🪞 🍬',
      quote: '「哩洗勒靠喔？我就不交聯絡簿啊，不然咬我啊，有種叫我媽來！」',
      avatar: { hairStyle: 'pigtails', hairColor: '#4A2C2A', shirtColor: '#FF758F', variant: 1 },
      roastBack: '「囂張什麼？聯絡簿都管不好還敢跟老師嗆聲？不用等妳叫，我現在就把妳罵髒話的嘴臉錄下來請妳媽全校欣賞！」',
      apology: '「老師對不起啦！聯絡簿我以後每天準時交，千萬別給媽媽看錄影…」',
      sfxWord: '當場社死！'
    },
    {
      id: 'brat_sleep',
      type: 'brat',
      name: '六年五班・起床氣大雄',
      desk: '💤 🎧 🍟',
      quote: '「媽的，講話小聲一點會死喔？吵到我睡覺了啦，滾邊去！」',
      avatar: { hairStyle: 'curly', hairColor: '#1A1A2E', shirtColor: '#6C757D', variant: 0 },
      roastBack: '「你以為教室是你家床鋪喔？想睡死不會滾回家躺？再敢對我飆一句髒話，老師讓你整節課站著睜大眼清醒到放學！」',
      apology: '「老師對不起！我徹底清醒了，上課絕對不再趴著睡覺了…」',
      sfxWord: '瞬間醒腦！'
    },
    {
      id: 'brat_penclick',
      type: 'brat',
      name: '四年三班・噪音製造機小傑',
      desk: '🖊️ 🥁 🤖',
      quote: '「爽啦我就愛按原子筆！吵到你喔？那你滾出去不要教啊！」',
      avatar: { hairStyle: 'bowl', hairColor: '#22223B', shirtColor: '#80ED99', variant: 1 },
      roastBack: '「手這麼癢不會去幫忙刷廁所喔？全班都在上課就你一個人在那邊當噪音猴子，要滾也是你先滾出這間教室！」',
      apology: '「老師對不起！筆我已經收進鉛筆盒了，保證不再發出任何聲音…」',
      sfxWord: '嗆到發抖！'
    },
    {
      id: 'brat_report',
      type: 'brat',
      name: '五年二班・靠爸王小宇',
      desk: '💵 📱 🕶️',
      quote: '「笑死，你管那麼多是吃飽太閒喔？再嘴我就叫我爸投訴教育局讓你沒頭路！」',
      avatar: { hairStyle: 'spiky', hairColor: '#582F0E', shirtColor: '#9B5DE5', variant: 0 },
      roastBack: '「笑死的是你吧！沒本事只會搬爸爸出來嚇人，你爸要是知道你在學校這副德性，第一個先拆了你的皮！」',
      apology: '「老師我錯了！剛才只是嘴硬胡說八道，請老師大人有大量…」',
      sfxWord: '氣勢輾壓！'
    },
    {
      id: 'brat_bully',
      type: 'brat',
      name: '六年一班・走廊小霸王阿猛',
      desk: '🥊 📏 🧨',
      quote: '「他自己笨被我推怪誰？干你屁事喔，你管得比海邊還寬欸！」',
      avatar: { hairStyle: 'curly', hairColor: '#1A1A2E', shirtColor: '#E63946', variant: 1 },
      roastBack: '「只敢欺負弱小算什麼好漢？有種衝著老師來啊！今天我就教你什麼叫做人要有基本良心，別當沒用的小癟三！」',
      apology: '「老師對不起！我已經跟同學鞠躬道過歉了，以後再也不欺負人…」',
      sfxWord: '正義教做人！'
    },
    {
      id: 'brat_paperplane',
      type: 'brat',
      name: '三年四班・搗蛋王皮皮',
      desk: '✈️ ✈️ ✂️',
      quote: '「煩死了閉嘴啦！上課無聊到爆，我就愛在教室亂丟紙飛機怎樣！」',
      avatar: { hairStyle: 'bowl', hairColor: '#3A2618', shirtColor: '#00BBF9', variant: 0 },
      roastBack: '「書都念成這樣了還嫌上課無聊？你這輩子唯一飛得起來的就只有這張廢紙了，馬上給我撿起來抄課文十遍！」',
      apology: '「老師對不起！紙飛機我全部撿乾淨了，我會認真上課的…」',
      sfxWord: '狠狠打臉！'
    },
    {
      id: 'brat_ugly',
      type: 'brat',
      name: '五年四班・毒舌屁孩妹妮妮',
      desk: '📱 💅 🧋',
      quote: '「吵死了老巫婆／老頭子！講什麼聽不懂啦，快點滾回去養老啦！」',
      avatar: { hairStyle: 'bob', hairColor: '#3D2B1F', shirtColor: '#F15BB5', variant: 1 },
      roastBack: '「聽不懂是因為你腦袋裝漿糊不是我講不好！年紀小小嘴巴臭得跟水溝一樣，老師今天就幫你好好洗洗嘴教做人！」',
      apology: '「老師真的很抱歉！剛才口不擇言，您其實既年輕又有氣質…」',
      sfxWord: '直接降伏！'
    }
  ];

  // 通用懲治動作台詞庫
  const PUNISH_REPLIES = {
    chalk: [
      '「吃我一記時速 160 公里粉筆直球！正中眉心！」',
      '「粉筆沒長眼，但剛好就愛找你額頭降落！」',
      '「全壘打！！十年板書練出來的狙擊臂力不是蓋的！」',
      '「叫我滾？先請你這顆頭接好老師的追蹤粉筆！」'
    ],
    trashsquat: [
      '「立刻滾去垃圾桶旁邊半蹲罰站！屁股敢抬高一公分就多蹲一節課！」',
      '「不是很愛講垃圾話嗎？去垃圾桶旁邊跟你的同類好好相處反省！」',
      '「教室後方垃圾桶 VIP 雅座幫你留好了，半蹲給我聞香蹲到腳發抖！」',
      '「給我半蹲在垃圾桶旁邊好好思考人生，沒說起立不准起來！」'
    ],
    slapstudent: [
      '「啪！！這一巴掌是替你爸媽補上的家教課，現在清醒了沒？！」',
      '「嘴巴這麼臭，老師直接物理幫你強制關靜音！啪！！！」',
      '「叫我滾？我先一巴掌賞你原地轉三圈，看你還敢不敢沒大沒小！」',
      '「啪！！今天教評會公休，老師親自教你什麼叫尊師重道！」'
    ]
  };

  // ==================== 天使乖寶寶事件池 ====================
  const ANGEL_EVENTS = [
    {
      id: 'angel_board',
      type: 'angel',
      name: '五年三班・暖心班長小安',
      desk: '📓 ✏️ 🌼',
      quote: '「老師辛苦了！我下課幫你把黑板擦得亮晶晶，還倒完垃圾了喔！」',
      avatar: { hairStyle: 'bob', hairColor: '#3D2B1F', shirtColor: '#72EFDD', glasses: false, variant: 0 }
    },
    {
      id: 'angel_card',
      type: 'angel',
      name: '四年二班・貼心小天使米米',
      desk: '💌 🖍️ 🧸',
      quote: '「老師，這是我畫的卡片跟喉糖，你剛剛教課好累，要記得喝水喔！」',
      avatar: { hairStyle: 'pigtails', hairColor: '#582F0E', shirtColor: '#FFAFCC', glasses: false, variant: 0 }
    },
    {
      id: 'angel_study',
      type: 'angel',
      name: '六年一班・學霸乖寶小宇',
      desk: '📚 💯 📐',
      quote: '「老師我筆記都抄完了，字寫得超工整，請問我可以幫你發作業本嗎？」',
      avatar: { hairStyle: 'bowl', hairColor: '#1A1A2E', shirtColor: '#A0C4FF', glasses: true, variant: 0 }
    },
    {
      id: 'angel_help',
      type: 'angel',
      name: '三年一班・正義小太陽樂樂',
      desk: '☀️ 📓 🧃',
      quote: '「老師，剛剛有人把同學課本弄掉，我馬上幫忙撿起來還安慰他了！」',
      avatar: { hairStyle: 'curly', hairColor: '#4A2C2A', shirtColor: '#FFD166', glasses: false, variant: 0 }
    },
    {
      id: 'angel_quiet',
      type: 'angel',
      name: '五年二班・奇蹟乖寶寶小恬',
      desk: '📖 🖋️ 🍀',
      quote: '「老師你講的課超有趣！我今天聯絡簿跟功課全部提前寫完囉！」',
      avatar: { hairStyle: 'bob', hairColor: '#2B2D42', shirtColor: '#BDE0FE', glasses: true, variant: 0 }
    }
  ];

  const REWARD_REPLIES = {
    goldcard: [
      '「尊爵黃金榮譽卡直接頒十張！你就是全班唯一的光！」',
      '「黃金榮譽卡拿好！老師直接保送你當本學期模範生！」'
    ],
    homeworkpass: [
      '「無敵免寫作業券一張！今天回家直接去玩，老師罩你！」',
      '「免寫作業金卡賞賜！全班屁孩在後面已經羨慕到流口水啦！」'
    ],
    snack: [
      '「打開老師秘密抽屜！最頂級的零食餅乾全部塞滿你書包！」',
      '「這包隱藏版點心是老師珍藏的，乖寶寶吃起來！血壓瞬間降回 120！」'
    ],
    headpat: [
      '「天降天使認證光環！有你在，老師明天又願意來上班了！」',
      '「摸摸頭＋滿分誇誇！你簡直是教育部派來拯救老師的聖光！」'
    ]
  };

  // ==================== 恐龍家長 BOSS 劇本 ====================
  const BOSSES = [
    {
      id: 'auntie',
      name: '「我兒子最乖」美鳳阿姨',
      introSub: '踩著高跟鞋踹開教室門，墨鏡一推準備開噴！',
      koMessage: '美鳳阿姨被搧飛成天邊一顆星星，遠方傳來：「我會投訴的啦啦啦——✨」',
      apology: '「老師真的很抱歉…是我平常太寵孩子了，以後請老師放心嚴格管教！」',
      rounds: [
        {
          quote: '「老師你怎麼當的啊！我們家寶貝在家超乖的！一定是你不會教，他才會罵你『滾回去』啦！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「阿姨，這是錄音跟監視器，他三分鐘問候了我全家五次，要我放去全校家長群組給大家聽嗎？」',
              bossReact: '「呃…那、那是他最近壓力大口誤啦！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「在家那麼乖，怎麼一進校門就把教養忘在家裡？請問是門檻太高還是家教太低？」',
              bossReact: '「你…你居然敢酸我沒家教？！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「既然您覺得我不會教，明天開始換您上台代課，我坐下面幫您鼓掌錄影！」',
              bossReact: '「少囉嗦！我繳學費不是來聽你頂嘴的！」'
            }
          ]
        },
        {
          quote: '「少扯那麼多！小孩子罵幾句髒話怎麼了？你一個大人跟小學生計較，沒愛心就別當老師啊！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「我拿的是教師證不是聖人證！今天我不教他做人，以後就是警察幫您教，您選一個！」',
              bossReact: '「唔額！！你、你給我閉嘴——！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「愛心是留給懂事的孩子，不是拿來當您家屁孩耍流氓的免死金牌！」',
              bossReact: '「氣死我了！我的心臟！！！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「話講完了沒？講完換老師用物理方式幫您醒醒腦！」',
              bossReact: '「什、什麼物理方式？！你別過來啊！」'
            }
          ]
        }
      ]
    },
    {
      id: 'tycoon',
      name: '「我認識議員」國強董仔',
      introSub: '甩著粗金項鍊大搖大擺衝進來，手機舉高揚言找記者！',
      koMessage: '國強董仔的假髮在空中轉了七圈飛出校門：「我認識議——員——啊——✨」',
      apology: '「老師真拍謝！剛才是我太囂張，回去馬上叫兒子寫悔過書向您賠罪！」',
      rounds: [
        {
          quote: '「聽說你罰我兒子站？你知道我認識幾個議員嗎？我一通電話就叫記者來抄你學校！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「太好了快叫記者來！我順便把您兒子欺負同學、辱罵師長的影片獨家授權給新聞台播三天三夜！」',
              bossReact: '「等、等等！這上新聞我面子往哪擺？！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「認識議員這麼厲害，怎麼不請議員幫您兒子補習一下基本禮貌？」',
              bossReact: '「你這老師嘴巴怎麼這麼毒啦！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「您打啊，免提開起來！我也想問問哪位議員支持學生在教室罵髒話！」',
              bossReact: '「嘖…手機剛好沒訊號啦！」'
            }
          ]
        },
        {
          quote: '「反正你一個月才領幾萬塊，我隨便捐個冷氣就買得起你尊嚴，快給我兒子道歉！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「冷氣吹得涼教室，吹不醒您這顆裝滿銅臭的腦袋！老師的尊嚴不是拿來賣的！」',
              bossReact: '「哇靠！我這輩子沒被這樣嗆過！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「有錢買冷氣沒錢買教養，您這筆投資報酬率也太慘了吧董仔！」',
              bossReact: '「你、你說誰沒教養？！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「道歉沒有，熱騰騰的如來神掌倒是有好幾打，免費送您！」',
              bossReact: '「等等！有話好好說別動手啊！」'
            }
          ]
        }
      ]
    },
    {
      id: 'karen',
      name: '「零體罰魔人」淑芬女士',
      introSub: '抱著整疊法條跟投訴書殺到辦公室，鏡片閃著控訴寒光！',
      koMessage: '淑芬女士的投訴書散落滿天，整個人像煙火般飛向教育局方向✨',
      apology: '「老師萬分對不起！您的管教讓我徹底醒悟了，投訴書我已經撕掉啦！」',
      rounds: [
        {
          quote: '「你剛剛對我孩子大聲說話！這已經構成精神霸凌！我要連署投訴你到教育局、監察院跟總統府！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「您先看看全班 25 個家長的連署書吧，大家都在抗議您兒子每天干擾全班上課！」',
              bossReact: '「什、什麼？！怎麼可能都針對我們家？！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「您兒子罵我『滾回去』不算霸凌，我請他安靜就算精神霸凌？您的雙標尺量過宇宙嗎？」',
              bossReact: '「他只是小孩子不懂事啊！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「投訴表格要幾張我幫您印，順便附上您兒子半年沒交作業的完整紀錄！」',
              bossReact: '「不、不用你假好心啦！」'
            }
          ]
        },
        {
          quote: '「反正錯的永遠是老師！不管我兒子做了什麼，你都應該用愛的教育感化他！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「好啊！今天我就用滿滿『愛的掌聲』，直接在您臉上現場示範什麼叫愛的教育！」',
              bossReact: '「救命啊！這個老師覺醒了啦！！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「愛的教育是教給聽得懂人話的，對恐龍家長只能啟用滅絕機制！」',
              bossReact: '「你竟敢說我是恐龍？！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「忍了一整個學期，今天老師正式宣布：教評會休假，老娘不忍了！」',
              bossReact: '「不、不要啊！我的眼鏡！！」'
            }
          ]
        }
      ]
    }
  ];

  // ==================== 漫畫旁白／吃瓜對話框庫 ====================
  const COMIC_REACTIONS = {
    punish: [
      { speaker: '後排吃瓜同學', text: '喔喔喔！老師球速破 160！', tone: 'yellow' },
      { speaker: '隔壁班老師', text: '幹得好！順便幫我多丟一隻！', tone: 'pink' },
      { speaker: '前排乖寶寶', text: '嚇死…我馬上把背挺超直！', tone: 'mint' },
      { speaker: '班上同學', text: '全班起立鼓掌 👏 活該啦！', tone: 'yellow' },
      { speaker: '路過工友伯伯', text: '這顆直球有職業水準喔！', tone: 'mint' },
      { speaker: '值日生', text: '教評會？今天教評會公休啦！', tone: 'pink' },
      { speaker: '窗外路過老師', text: '好療癒喔…血壓瞬間降了！', tone: 'yellow' }
    ],
    reward: [
      { speaker: '全班屁孩', text: '可惡！我也想要免寫作業券！', tone: 'pink' },
      { speaker: '隔壁座同學', text: '老師偏心啦～我也要糖果！', tone: 'yellow' },
      { speaker: '路過實習老師', text: '好暖喔，瞬間被天使治癒 ✨', tone: 'mint' },
      { speaker: '後排同學', text: '全班唯一的希望嗚嗚嗚！', tone: 'yellow' },
      { speaker: '隔壁班導師', text: '別人的學生總是不讓人失望…', tone: 'mint' }
    ],
    roast: [
      { speaker: '走廊偷看學生', text: '挖靠！老師直接掏證據打臉！', tone: 'yellow' },
      { speaker: '辦公室同事', text: '嗆爆她！我們全辦公室挺你！', tone: 'pink' },
      { speaker: '吃瓜群眾', text: '恐龍家長臉整個綠掉哈哈！', tone: 'mint' },
      { speaker: '教務處路過', text: '這邏輯核彈直接炸穿地心 💥', tone: 'yellow' },
      { speaker: '後排同學', text: '老師口才滿分！建議去選立委！', tone: 'pink' }
    ],
    slap: [
      { speaker: '辦公室全員', text: '這巴掌替全台十萬老師出的氣！', tone: 'yellow' },
      { speaker: '走廊圍觀同學', text: '啪！！好響喔隔兩班都聽到！', tone: 'pink' },
      { speaker: '隔壁班老師', text: '再大力一點！！千萬別停啊！', tone: 'yellow' },
      { speaker: '路過校長', text: '呃…我什麼都沒看到（轉身溜走）', tone: 'mint' },
      { speaker: '後排吃瓜同學', text: '假髮跟眼鏡都飛出去了啦！！', tone: 'pink' }
    ]
  };

  Game.data = {
    PERIODS,
    BRAT_EVENTS,
    PUNISH_REPLIES,
    ANGEL_EVENTS,
    REWARD_REPLIES,
    BOSSES,
    COMIC_REACTIONS
  };
})(window);
