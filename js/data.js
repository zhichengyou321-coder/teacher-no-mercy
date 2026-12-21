(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  // ==================== 6 大科目 ＋ 3 大校園突發情境 ====================
  const BRAT_EVENTS = [
    {
      id: 'subj_chinese_chair',
      type: 'brat',
      subject: '📖 國語課',
      shortTitle: '上課不好好坐椅子',
      name: '五年三班・欠揍王阿凱',
      desk: '📖 ✏️ 🪑',
      quote: '「老師你吵屁喔？椅子我就是要翹兩隻腳晃來晃去，不爽你怎麼不滾回去啦！」',
      avatar: { hairStyle: 'spiky', hairColor: '#1A1A2E', shirtColor: '#FF6B6B', variant: 0 },
      special: {
        id: 'chairlaunch',
        icon: '🪑',
        title: '拖曳彈射撞黑板',
        desc: '拉滿椅子直撞教室黑板！',
        isMinigame: true,
        reply: '「喜歡晃椅子是吧？老師站你後面直接拉滿弓，把你連人帶椅彈射去撞教室大黑板！」',
        sfxWord: '撞爆黑板！！'
      },
      apology: '「老師對不起嗚嗚…我撞得滿頭粉筆灰，以後保證屁股黏在椅子上…」'
    },
    {
      id: 'subj_pe_run',
      type: 'brat',
      subject: '🏃 體育課',
      shortTitle: '操場故意搗蛋',
      name: '六年二班・搗蛋王小豪',
      desk: '⚽ 🏀 🥤',
      quote: '「干你屁事喔？熱身操無聊死了，我就愛亂踢躲避球砸同學搗蛋怎樣！」',
      avatar: { hairStyle: 'bowl', hairColor: '#3D2B1F', shirtColor: '#4EA8DE', variant: 1 },
      special: {
        id: 'maprun',
        icon: '🗺️',
        title: '畫地圖罰跑全校',
        desc: '手指畫路線叫他跑完！',
        isMinigame: true,
        reply: '「體力這麼過剩是吧？老師親手幫你規劃 VIP 全校馬拉松路線，給我跑完！」',
        sfxWord: '跑到腿軟！！'
      },
      apology: '「哈…哈…老師我錯了…腳快斷掉了，以後體育課一定乖乖做操嗚嗚…」'
    },
    {
      id: 'subj_science_zap',
      type: 'brat',
      subject: '🔬 自然課',
      shortTitle: '亂玩實驗器材',
      name: '四年一班・手賤怪阿軒',
      desk: '🧪 🔋 🔌',
      quote: '「靠北喔管那麼多！這組電線跟實驗器材看起來超好玩，亂接一下會死喔！」',
      avatar: { hairStyle: 'spiky', hairColor: '#2B2D42', shirtColor: '#FF9F1C', variant: 0 },
      special: {
        id: 'electroshock',
        icon: '⚡',
        title: '高壓放電小遊戲',
        desc: '長按狂點衝爆十萬伏特',
        isMinigame: true,
        avatarMood: 'zapped',
        animClass: 'anim-hit',
        popupColor: '#FFD93D',
        reply: '「這麼愛玩電線？老師親自開啟十萬伏特高壓教學，直接幫你免費燙一顆冒煙爆炸頭！」',
        sfxWord: '滋滋滋！！十萬伏特！'
      },
      apology: '「咳咳…老師對不起…我的頭髮都在冒煙了，再也不敢亂碰自然實驗器材…」'
    },
    {
      id: 'subj_music_recorder',
      type: 'brat',
      subject: '🎵 音樂課',
      shortTitle: '亂吹直笛魔音穿腦',
      name: '五年一班・魔音姐小晴',
      desk: '🎵 🎼 📢',
      quote: '「嗶——嗶——！爽啦我就愛亂吹破音直笛！吵到你喔？那你滾出去不要教啊！」',
      avatar: { hairStyle: 'pigtails', hairColor: '#4A2C2A', shirtColor: '#FF758F', variant: 1 },
      special: {
        id: 'recorderbonk',
        icon: '🎵',
        title: '直笛連敲頭小遊戲',
        desc: '瞄準閃躲屁孩連敲 5 下',
        isMinigame: true,
        avatarMood: 'recorderbonk',
        animClass: 'anim-hit',
        popupColor: '#FF9EBB',
        reply: '「吹成這樣簡直謀殺全班耳膜！老師拿你這支直笛直接幫你敲醒絕對音感！咚！！」',
        sfxWord: '咚！！音準校正！'
      },
      apology: '「嗚嗚老師對不起…頭好腫…我以後一定照樂譜乖乖吹小星星…」'
    },
    {
      id: 'subj_math_triangle',
      type: 'brat',
      subject: '📐 數學課',
      shortTitle: '亂射三角板不寫題',
      name: '六年五班・擺爛王大雄',
      desk: '📐 📏 ✏️',
      quote: '「媽的這題幾何誰會寫啦！白痴才算面積，三角板拿來當飛鏢射比較爽啦！」',
      avatar: { hairStyle: 'curly', hairColor: '#1A1A2E', shirtColor: '#6C757D', variant: 0 },
      special: {
        id: 'setsquare',
        icon: '📐',
        title: '三角板瞄準重砸',
        desc: '抓準 90° 正中砸下 3 次',
        isMinigame: true,
        avatarMood: 'setsquare',
        animClass: 'anim-hit',
        popupColor: '#FFD93D',
        reply: '「不認識直角是吧？吃我一記黑板專用巨無霸木製大三角板，讓你親自感受 90 度的重量！」',
        sfxWord: '90° 正義鎮壓！'
      },
      apology: '「老師非常抱歉！我現在完全記住直角是 90 度了，算式馬上補完…」'
    },
    {
      id: 'subj_social_globe',
      type: 'brat',
      subject: '🌍 社會課',
      shortTitle: '亂塗地圖吵鬧',
      name: '四年三班・塗鴉怪小傑',
      desk: '🗺️ 🌍 🖍️',
      quote: '「哩洗勒靠喔？社會課無聊到爆，我愛在地圖上亂畫烏龜怎樣，閉嘴啦！」',
      avatar: { hairStyle: 'bowl', hairColor: '#22223B', shirtColor: '#80ED99', variant: 1 },
      special: {
        id: 'globespin',
        icon: '🌍',
        title: '狂轉地球儀小遊戲',
        desc: '手指狂滑飆破 10,000 轉',
        isMinigame: true,
        avatarMood: 'globespin',
        animClass: 'anim-spin',
        popupColor: '#72EFDD',
        reply: '「這麼不尊重地理？老師用巨型地球儀帶你一秒自轉一萬圈，免費環遊世界轉到吐！」',
        sfxWord: '光速自轉！！'
      },
      apology: '「嘔…老師對不起…世界還在轉…我再也不亂塗地圖跟國旗了嗚嗚…」'
    },
    {
      id: 'campus_hide_shoe',
      type: 'brat',
      subject: '👟 下課突發',
      shortTitle: '偷藏老師鞋子',
      name: '五年二班・惡作劇王小宇',
      desk: '👟 🤭 🧦',
      quote: '「哈哈哈哈笑死！下課我把老師的鞋子偷藏去廁所了啦，光腳丫氣噗噗喔～」',
      avatar: { hairStyle: 'spiky', hairColor: '#582F0E', shirtColor: '#9B5DE5', variant: 0 },
      special: {
        id: 'shoeslap',
        icon: '👟',
        title: '球鞋狂搧耳光',
        desc: '左右滑動印滿 6 個鞋印',
        isMinigame: true,
        avatarMood: 'shoeslap',
        animClass: 'anim-slapped',
        popupColor: '#FF4757',
        reply: '「這麼愛玩鞋子是吧？我直接脫下你自己的臭球鞋反搧你臉上，免費印上頂級鞋底紋身！啪！」',
        sfxWord: '鞋底正中！！啪！'
      },
      apology: '「老師對不起嗚嗚…鞋子我已經幫您擦得亮晶晶放回去了，臉好痛…」'
    },
    {
      id: 'campus_crossing_guard',
      type: 'brat',
      subject: '🚩 上學導護',
      shortTitle: '不理導護老師硬闖',
      name: '六年一班・橫衝直撞阿猛',
      desk: '🚦 🎒 🛹',
      quote: '「閃邊啦導護老師！紅燈又怎樣，我就是要直接衝過馬路，你憑什麼管我！」',
      avatar: { hairStyle: 'curly', hairColor: '#1A1A2E', shirtColor: '#E63946', variant: 1 },
      special: {
        id: 'flagpole',
        icon: '🚩',
        title: '導護旗桿攔截打頭',
        desc: '斑馬線抓準時機揮桿 3 次',
        isMinigame: true,
        avatarMood: 'flagpole',
        animClass: 'anim-hit',
        popupColor: '#FFD93D',
        reply: '「敢無視導護老師硬闖紅燈？吃我一記亮黃色導護旗桿直劈天靈蓋！咚！！馬上給我立正停好！」',
        sfxWord: '紅燈停！！咚！'
      },
      apology: '「導護老師真對不起！以後一定乖乖等綠燈走斑馬線，不敢再亂衝了…」'
    },
    {
      id: 'campus_corridor_pond',
      type: 'brat',
      subject: '🐸 走廊突發',
      shortTitle: '走廊狂奔撞人',
      name: '三年四班・暴衝王皮皮',
      desk: '🏃 💨 🐸',
      quote: '「借過啦笨蛋！我就愛在走廊全速狂奔怎樣，撞到同學干你屁事喔，咬我啊！」',
      avatar: { hairStyle: 'bowl', hairColor: '#3A2618', shirtColor: '#00BBF9', variant: 0 },
      special: {
        id: 'ecopond',
        icon: '🐸',
        title: '蓄力踢下生態池',
        desc: '抓準 MAX 飛腳踹進水池',
        isMinigame: true,
        avatarMood: 'ecopond',
        animClass: 'anim-bucket',
        popupColor: '#4CC9F0',
        reply: '「跑這麼快很熱對不對？老師親自拎你到生態池旁，一腳踹下去幫你降降溫，順便跟青蛙作伴！噗通！！」',
        sfxWord: '噗通！！落水啦！'
      },
      apology: '「阿嚏！老師對不起…頭上的青蛙還在叫…我以後在走廊一定用走的…」'
    }
  ];

  // 通用三招懲治台詞庫：1.丟板擦 2.搧耳光 3.用腳踹
  const PUNISH_REPLIES = {
    eraser: [
      '「板擦核彈發射！！累積一週的陳年粉筆灰全部免費請你吃飽飽！」',
      '「不是愛講廢話？吃滿嘴粉筆灰看你還怎麼頂嘴！咳到你懷疑人生！」',
      '「吃我一記雷神板擦！免費幫你做全臉美白敷臉服務！」'
    ],
    slapstudent: [
      '「啪！！這一巴掌是替你爸媽補上的家教課，現在清醒了沒？！」',
      '「嘴巴這麼臭，老師直接物理幫你強制關靜音！啪！！！」',
      '「啪！！今天教評會公休，老師親自教你什麼叫尊師重道！」'
    ],
    kickstudent: [
      '「吃我一記無影飛天腳！！直接把你踹飛貼在後門佈告欄上！」',
      '「講不聽是吧？老師這隻腳已經忍你很久了，給我飛出去反省！砰！！」',
      '「斯巴達教育啟動！！一腳踹醒你這顆頑固的屁孩腦袋！」'
    ]
  };

  // ==================== 天使乖寶寶事件池 ====================
  const ANGEL_EVENTS = [
    {
      id: 'angel_board',
      type: 'angel',
      subject: '✨ 下課暖心',
      name: '五年三班・暖心班長小安',
      desk: '📓 ✏️ 🌼',
      quote: '「老師辛苦了！我下課幫你把黑板擦得亮晶晶，還倒完垃圾了喔！」',
      avatar: { hairStyle: 'bob', hairColor: '#3D2B1F', shirtColor: '#72EFDD', glasses: false, variant: 0 }
    },
    {
      id: 'angel_card',
      type: 'angel',
      subject: '✨ 課間奇蹟',
      name: '四年二班・貼心小天使米米',
      desk: '💌 🖍️ 🧸',
      quote: '「老師，這是我畫的卡片跟喉糖，你剛剛教課好累，要記得喝水喔！」',
      avatar: { hairStyle: 'pigtails', hairColor: '#582F0E', shirtColor: '#FFAFCC', glasses: false, variant: 0 }
    },
    {
      id: 'angel_study',
      type: 'angel',
      subject: '✨ 數學課天使',
      name: '六年一班・學霸乖寶小宇',
      desk: '📚 💯 📐',
      quote: '「老師我筆記都抄完了，字寫得超工整，請問我可以幫你發作業本嗎？」',
      avatar: { hairStyle: 'bowl', hairColor: '#1A1A2E', shirtColor: '#A0C4FF', glasses: true, variant: 0 }
    },
    {
      id: 'angel_help',
      type: 'angel',
      subject: '✨ 走廊天使',
      name: '三年一班・正義小太陽樂樂',
      desk: '☀️ 📓 🧃',
      quote: '「老師，剛剛有人把同學課本弄掉，我馬上幫忙撿起來還安慰他了！」',
      avatar: { hairStyle: 'curly', hairColor: '#4A2C2A', shirtColor: '#FFD166', glasses: false, variant: 0 }
    },
    {
      id: 'angel_quiet',
      type: 'angel',
      subject: '✨ 國語課天使',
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
      dragKoMessage: '美鳳阿姨綁在椅子上被拖著繞操場撞牆又被野孩子連環撞飛，徹底昏頭轉向投降！',
      apology: '「嗚嗚老師非常對不起…臉腫到連我兒子都認不出來了，以後全權交給您嚴格管教！」',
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
      dragKoMessage: '國強董仔綁在椅子上被甩尾磨操場紅土、撞斷司令台花盆，鼻青臉腫舉白旗！',
      apology: '「老師真拍謝嗚嗚…我再也不敢炫耀認識議員了，回去馬上叫兒子磕頭認錯！」',
      rounds: [
        {
          quote: '「聽說你罰我兒子？你知道我認識幾個議員嗎？我一通電話就叫記者來抄你學校！」',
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
              text: '「道歉沒有，熱騰騰的如來神掌跟校園拖椅體驗倒是有好幾套，免費送您！」',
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
      dragKoMessage: '淑芬女士坐著滑輪椅被老師拖著全校甩尾、狂撞走廊野孩子，投訴書全飛光光！',
      apology: '「嗚嗚老師萬分對不起…剛才撞到牆我徹底開悟了，投訴書全部撕碎不再鬧事！」',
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
    },
    {
      id: 'grandma',
      name: '「阿嬤惜命命」金花阿嬤',
      introSub: '拎著菜籃殺進校門口，手揮玉手鐲大喊「阮金孫最乖」！',
      koMessage: '金花阿嬤被搧飛成天邊一顆星，遠方傳來：「阮金孫還沒吃飯啦——✨」',
      dragKoMessage: '金花阿嬤綁在椅子上滑遍校園還差點掉進生態池，菜籃飛到司令台上！',
      apology: '「嗚嗚老師真拍謝…阿嬤以後不再亂護短了，阮金孫就拜託老師用力教！」',
      rounds: [
        {
          quote: '「老師你怎麼欺負阮金孫！他在家連螞蟻都不敢踩，怎麼可能罵你髒話啦，你一定看錯人！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「阿嬤，他剛剛連三字經帶問候祖先全都被錄下來了，您戴老花眼鏡自己聽！」',
              bossReact: '「哎唷喂！這、這一定是隔壁同學配音的啦！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「不敢踩螞蟻卻敢推同學踢桌子？阿嬤您家的螞蟻是不是長得比我還高？」',
              bossReact: '「你這老師怎麼這樣跟老人家頂嘴！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「再寵下去以後警察局會幫您惜命命，今天先由老師替您教規矩！」',
              bossReact: '「呿！阮金孫才不會變壞咧！」'
            }
          ]
        },
        {
          quote: '「反正他還小不懂事！老師你讓他罰寫會害他手痠長不高，功課通通不要寫啦！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「寫個字就會長不高，那您孫子滑手機六小時手指怎麼沒斷？別雙標了阿嬤！」',
              bossReact: '「呃啊！你、你怎麼知道他偷滑手機？！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「阿嬤您這麼愛幫他求情，乾脆罰寫十遍您幫他坐後面寫完！」',
              bossReact: '「我、我老花眼看不清楚啦！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「念在您是長輩我先禮後兵，現在敬老尊賢時間結束，請接招！」',
              bossReact: '「救人喔！老師要動手啦！」'
            }
          ]
        }
      ]
    },
    {
      id: 'influencer',
      name: '「直播公審網美媽」雪莉媽咪',
      introSub: '架著自拍棒開美肌直播衝進教室：「寶寶們快看這個惡師！」',
      koMessage: '雪莉媽咪連人帶自拍棒飛出地球，直播間瞬間刷滿「哈哈哈哈活該」！',
      dragKoMessage: '雪莉媽咪綁在椅子上全程高畫質直播被拖著撞牆落水，觀看人數衝破十萬！',
      apology: '「嗚嗚老師對不起…我馬上開直播置頂道歉聲明，粉專暫停更新反省…」',
      rounds: [
        {
          quote: '「直播間的寶寶們快按分享！這個老師竟然沒收我兒子的玩具，大家一起肉搜他公審他！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「哈囉直播間的觀眾！鏡頭轉過來看一下，她兒子剛拿玩具砸破同學頭還罵髒話喔！」',
              bossReact: '「欸欸欸不要亂講！留言區怎麼都在罵我？！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「開美肌濾鏡都遮不住您這副理虧嘴臉，關掉美顏敢讓粉絲看真相嗎？」',
              bossReact: '「你竟敢攻擊我的顏值？！氣死我了！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「校園未經同意偷拍已違法，這支直播正好當成我告您妨害名譽的鐵證！」',
              bossReact: '「等、等等！我只是分享育兒日常啦！」'
            }
          ]
        },
        {
          quote: '「我不管！我粉專有五萬追蹤，你今天不對鏡頭鞠躬道歉，我就把你剪成惡師影片！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「五萬追蹤裡面四萬八是買來的假帳號吧？今天我幫你拍一支保證破百萬點閱的巴掌片！」',
              bossReact: '「你怎麼知道我買粉？！快把鏡頭遮起來！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「流量比孩子教養還重要？真是教育界最佳反面教材呢網美媽！」',
              bossReact: '「閉嘴！留言全都在笑我了啦！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「既然這麼愛開直播，那接下來這場物理超渡就請各位觀眾刷一排火箭！」',
              bossReact: '「不要拍我被打啊！快關直播！！」'
            }
          ]
        }
      ]
    },
    {
      id: 'lawyer',
      name: '「開口閉口提告」志明律師爸',
      introSub: '甩著公事包與存證信函殺進辦公室，西裝筆挺威脅告到底！',
      koMessage: '志明律師爸的存證信函散落操場，人飛向地方法院方向消失成星點✨',
      dragKoMessage: '志明律師爸西裝磨破、在生態池咕嚕咕嚕喝水又被野孩子撞飛，徹底撤告！',
      apology: '「老師萬分抱歉嗚嗚…是我濫用法律知識嚇唬人，所有存證信函全部作廢！」',
      rounds: [
        {
          quote: '「老師，你剛剛要求我兒子罰站已涉嫌強制罪與損害人格權，明天我就寄存證信函告到你破產！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「大律師您忘了公然侮辱罪嗎？您兒子剛當著全班罵我髒話，要不要先算算誰賠誰？」',
              bossReact: '「咳…未滿十四歲不罰啦！少跟我咬文嚼字！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「書讀到當律師卻教出滿口粗話的兒子，您這張執照是跟補習班抽獎抽來的？」',
              bossReact: '「你！你這是公然侮辱我的專業！！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「存證信函記得寄掛號，順便把您兒子的民事連帶賠償監護人責任條文也印一份！」',
              bossReact: '「嘖…遇上懂法的老師真麻煩！」'
            }
          ]
        },
        {
          quote: '「少廢話！在法院上我能把黑的講成白的，識相的就立刻幫我兒子記嘉獎！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「這裡不是法院是我的教室！在這裡黑的就是黑的，理虧的就是要吃老師的巴掌！」',
              bossReact: '「什、什麼？！你要違反正當法律程序？！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「黑白都能顛倒難怪兒子是非不分，今天就讓我幫您上一堂免費的法治教育課！」',
              bossReact: '「住手！我要申請保護令！！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「法條背完了沒？背完換我用雙手親自送達這份『物理判決書』！」',
              bossReact: '「等一下！我可以和解！別打臉！」'
            }
          ]
        }
      ]
    },
    {
      id: 'gangster',
      name: '「宮廟刺青老爸」阿龍哥',
      introSub: '花襯衫敞開戴墨鏡大搖大擺踩進來：「老師你是不想混了喔？」',
      koMessage: '阿龍哥的墨鏡飛上半空，整個人邊旋轉邊喊：「老師你比我還派啦——✨」',
      dragKoMessage: '阿龍哥綁在椅子上被老師拖著全校甩尾磨地板，嚇到直喊「大哥饒命」！',
      apology: '「老師大哥對不起嗚嗚…小弟有眼不識泰山，回家馬上叫小子跪算盤反省！」',
      rounds: [
        {
          quote: '「聽說你兇我兒子喔？你知不知道這條街都叫我阿龍哥，惹毛我叫兄弟來校門口泡茶喔！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「正好！我表哥在分局當所長，你兄弟泡茶順便去警局喝免費咖啡要不要？」',
              bossReact: '「呃…不用麻煩所長啦，大家都是文明人！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「外面喊水會結凍，結果連自己小孩在學校考個位數都管不好，兄弟知道不會笑你嗎？」',
              bossReact: '「幹嘛戳人家痛處啦！面子掛不住欸！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「講江湖道義最重尊師重道，你兒子連老師都敢罵，傳出去你不丟臉？」',
              bossReact: '「唔…照江湖規矩好像真的是他不對…」'
            }
          ]
        },
        {
          quote: '「少囉嗦！我兒子就算有錯也是我能打，輪不到你一個教書的對他大小聲！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「你在家捨不得教，進了教室我就是這裡的老大！今天連你一起收編教規矩！」',
              bossReact: '「哇靠！這老師氣場比我們堂主還殺！！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「帶頭來學校耍流氓，難怪小孩有樣學樣，老師今天直接替天行道！」',
              bossReact: '「等等！有話好說別捲袖子啊！」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「別說我沒給你機會，今天教你見識什麼叫真正的『教室堂口』！」',
              bossReact: '「救命啊！這老師根本練家子！！」'
            }
          ]
        }
      ]
    },
    {
      id: 'tigerdad',
      name: '「98 分崩潰虎爸」建宏工程師',
      introSub: '掛著科技業識別證衝進來甩考卷：「為什麼只考 98 分？！」',
      koMessage: '建宏虎爸連同滿滿參考書一起飛上雲端：「那 2 分到底去哪了啊——✨」',
      dragKoMessage: '建宏虎爸綁在椅子上撞爆司令台又在操場吃紅土，瞬間悟出快樂學習真諦！',
      apology: '「嗚嗚老師對不起…考 98 分已經超棒了，我以後絕對不再拿考卷逼瘋大家！」',
      rounds: [
        {
          quote: '「老師你怎麼教的！我兒子這次月考竟然只考 98 分！那被扣的 2 分一定是你考前沒複習到！」',
          options: [
            {
              tag: '💥 證據打臉',
              crit: true,
              text: '「爸爸您睜大眼看清楚，那 2 分是因為他把自己的名字寫錯字！難道名字也要我幫他背？」',
              bossReact: '「什、什麼？！居然是寫錯自己名字？！」'
            },
            {
              tag: '🔥 邏輯核彈',
              crit: false,
              text: '「您寫程式都沒辦法零 Bug 上線了，憑什麼要求小學生每次考試一分都不能扣？」',
              bossReact: '「呃…Production 出 Bug 那是需求一直改好嗎！」'
            },
            {
              tag: '⚡ 專業反殺',
              crit: false,
              text: '「您壓力大到連 98 分都要找老師算帳，建議先幫自己掛個身心科比較實在！」',
              bossReact: '「少管我！沒考滿分以後怎麼進台大！」'
            }
          ]
        },
        {
          quote: '「不管啦！我要你把扣掉那 2 分補回來，不然我就寫萬字長文投訴你教學品質不達 KPI！」',
          options: [
            {
              tag: '💥 終極破防',
              crit: true,
              text: '「教育不是你的專案 KPI！分數一分都不加，倒是巴掌可以幫你打到超過 100% 達標！」',
              bossReact: '「警報！系統超載！老師開始物理 Debug 了！」'
            },
            {
              tag: '🔥 現實重擊',
              crit: false,
              text: '「逼到孩子只剩分數沒有童年，你這個爸爸的教養評分才是真正的不及格！」',
              bossReact: '「唔…我的邏輯核心當機了…」'
            },
            {
              tag: '⚡ 霸氣宣戰',
              crit: false,
              text: '「既然這麼愛追滿分，現在就請您親自驗收老師滿分 100 分的巴掌力道！」',
              bossReact: '「等等！可以申請 Rollback 回上一版嗎？！」'
            }
          ]
        }
      ]
    }
  ];

  // ==================== 漫畫旁白／吃瓜對話框庫 ====================
  const COMIC_REACTIONS = {
    punish: [
      { speaker: '後排吃瓜同學', text: '喔喔喔！老師這招太狠了吧！', tone: 'yellow' },
      { speaker: '隔壁班老師', text: '幹得好！順便幫我教訓一下！', tone: 'pink' },
      { speaker: '前排乖寶寶', text: '嚇死…我馬上把背挺超直！', tone: 'mint' },
      { speaker: '班上同學', text: '全班起立鼓掌 👏 活該啦！', tone: 'yellow' },
      { speaker: '值日生', text: '教評會？今天教評會公休啦！', tone: 'pink' },
      { speaker: '窗外路過老師', text: '好療癒喔…血壓瞬間降了！', tone: 'yellow' }
    ],
    reward: [
      { speaker: '全班屁孩', text: '可惡！我也想要免寫作業券！', tone: 'pink' },
      { speaker: '隔壁座同學', text: '老師偏心啦～我也要糖果！', tone: 'yellow' },
      { speaker: '路過實習老師', text: '好暖喔，瞬間被天使治癒 ✨', tone: 'mint' },
      { speaker: '隔壁班導師', text: '別人的學生總是不讓人失望…', tone: 'mint' }
    ],
    roast: [
      { speaker: '走廊偷看學生', text: '挖靠！老師直接掏證據打臉！', tone: 'yellow' },
      { speaker: '辦公室同事', text: '嗆爆她！我們全辦公室挺你！', tone: 'pink' },
      { speaker: '教務處路過', text: '這邏輯核彈直接炸穿地心 💥', tone: 'yellow' }
    ],
    slap: [
      { speaker: '辦公室全員', text: '這巴掌替全台十萬老師出的氣！', tone: 'yellow' },
      { speaker: '走廊圍觀同學', text: '啪！！好響喔隔兩班都聽到！', tone: 'pink' },
      { speaker: '隔壁班老師', text: '再大力一點！！湊滿 15 下拖去逛校園！', tone: 'yellow' },
      { speaker: '路過校長', text: '呃…我什麼都沒看到（轉身溜走）', tone: 'mint' }
    ]
  };

  Game.data = {
    BRAT_EVENTS,
    PUNISH_REPLIES,
    ANGEL_EVENTS,
    REWARD_REPLIES,
    BOSSES,
    COMIC_REACTIONS
  };
})(window);
