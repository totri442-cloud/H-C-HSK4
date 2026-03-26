const vocabPool = [
  {id:'chi_fan',hanzi:'吃饭',pinyin:'chīfàn',meaning:'ăn cơm',image:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',exampleZh:'我现在吃饭。',exampleVi:'Tôi đang ăn cơm.',usage:'Dùng khi nói về bữa ăn hằng ngày.'},
  {id:'he_shui',hanzi:'喝水',pinyin:'hē shuǐ',meaning:'uống nước',image:'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=80',exampleZh:'请多喝水。',exampleVi:'Hãy uống nhiều nước.',usage:'Rất hay dùng trong giao tiếp đời thường.'},
  {id:'shangban',hanzi:'上班',pinyin:'shàngbān',meaning:'đi làm',image:'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',exampleZh:'我八点上班。',exampleVi:'Tôi đi làm lúc 8 giờ.',usage:'Thường đi với 时间 như 八点, 九点.'},
  {id:'xuexi',hanzi:'学习',pinyin:'xuéxí',meaning:'học',image:'https://images.unsplash.com/photo-1503676382389-4809596d5290?auto=format&fit=crop&w=1200&q=80',exampleZh:'我每天学习中文。',exampleVi:'Tôi học tiếng Trung mỗi ngày.',usage:'Hay đi với 中文, 英语, 汉语.'},
  {id:'mafan',hanzi:'麻烦',pinyin:'máfan',meaning:'phiền phức',image:'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',exampleZh:'这个问题有点麻烦。',exampleVi:'Vấn đề này hơi phiền.',usage:'Dùng để mô tả việc khó xử lý hoặc bất tiện.'},
  {id:'kaixin',hanzi:'开心',pinyin:'kāixīn',meaning:'vui vẻ',image:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',exampleZh:'今天我很开心。',exampleVi:'Hôm nay tôi rất vui.',usage:'Thường đi với 很, 非常.'},
  {id:'lvyou',hanzi:'旅游',pinyin:'lǚyóu',meaning:'du lịch',image:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',exampleZh:'我想去中国旅游。',exampleVi:'Tôi muốn đi du lịch Trung Quốc.',usage:'Hay đi với 去 + địa điểm.'},
  {id:'kaoshi',hanzi:'考试',pinyin:'kǎoshì',meaning:'thi cử',image:'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',exampleZh:'明天我要考试。',exampleVi:'Ngày mai tôi phải thi.',usage:'Thường đi với 准备, 通过, 明天.'},
  {id:'yihou',hanzi:'以后',pinyin:'yǐhòu',meaning:'sau này',image:'https://images.unsplash.com/photo-1495433324511-bf8e92934d90?auto=format&fit=crop&w=1200&q=80',exampleZh:'以后我想住在上海。',exampleVi:'Sau này tôi muốn sống ở Thượng Hải.',usage:'Chỉ thời gian về sau, tương lai.'},
  {id:'yundong',hanzi:'运动',pinyin:'yùndòng',meaning:'vận động',image:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',exampleZh:'他每天早上运动。',exampleVi:'Anh ấy vận động mỗi sáng.',usage:'Dùng cho tập thể thao và vận động nói chung.'},
  {id:'gongzuo',hanzi:'工作',pinyin:'gōngzuò',meaning:'công việc',image:'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',exampleZh:'我的工作很忙。',exampleVi:'Công việc của tôi rất bận.',usage:'Có thể là danh từ hoặc động từ.'},
  {id:'pengyou',hanzi:'朋友',pinyin:'péngyou',meaning:'bạn bè',image:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',exampleZh:'他是我的好朋友。',exampleVi:'Anh ấy là bạn tốt của tôi.',usage:'Hay đi với 好, 新, 老.'},
  {id:'diannao',hanzi:'电脑',pinyin:'diànnǎo',meaning:'máy tính',image:'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',exampleZh:'我用电脑工作。',exampleVi:'Tôi dùng máy tính để làm việc.',usage:'Từ rất thường gặp ở môi trường văn phòng.'},
  {id:'shijian',hanzi:'时间',pinyin:'shíjiān',meaning:'thời gian',image:'https://images.unsplash.com/photo-1501139083538-0139583c060f?auto=format&fit=crop&w=1200&q=80',exampleZh:'我没有时间。',exampleVi:'Tôi không có thời gian.',usage:'Thường dùng với 没有, 有, 多.'},
  {id:'xihuan',hanzi:'喜欢',pinyin:'xǐhuān',meaning:'thích',image:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80',exampleZh:'我喜欢喝茶。',exampleVi:'Tôi thích uống trà.',usage:'Theo sau là động từ hoặc danh từ.'},
  {id:'renshi',hanzi:'认识',pinyin:'rènshi',meaning:'quen biết',image:'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80',exampleZh:'我认识那个老师。',exampleVi:'Tôi quen giáo viên đó.',usage:'Dùng khi nói đã biết hoặc quen ai đó.'},
  {id:'kanshu',hanzi:'看书',pinyin:'kànshū',meaning:'đọc sách',image:'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?auto=format&fit=crop&w=1200&q=80',exampleZh:'晚上我喜欢看书。',exampleVi:'Buổi tối tôi thích đọc sách.',usage:'Hoạt động rất hay dùng trong đoạn kể về ngày thường.'},
  {id:'maicai',hanzi:'买菜',pinyin:'mǎicài',meaning:'đi chợ mua đồ ăn',image:'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',exampleZh:'妈妈去市场买菜。',exampleVi:'Mẹ đi chợ mua thức ăn.',usage:'Rất tự nhiên trong bối cảnh gia đình.'},
  {id:'zuoche',hanzi:'坐车',pinyin:'zuòchē',meaning:'đi xe',image:'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',exampleZh:'我每天坐车上班。',exampleVi:'Tôi đi xe đi làm mỗi ngày.',usage:'Hay kết hợp với 公交车, 地铁.'},
  {id:'kuaile',hanzi:'快乐',pinyin:'kuàilè',meaning:'vui sướng',image:'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=80',exampleZh:'祝你生日快乐。',exampleVi:'Chúc bạn sinh nhật vui vẻ.',usage:'Xuất hiện nhiều trong lời chúc.'},
  {id:'xiuxi',hanzi:'休息',pinyin:'xiūxi',meaning:'nghỉ ngơi',image:'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80',exampleZh:'周末我要好好休息。',exampleVi:'Cuối tuần tôi muốn nghỉ ngơi thật tốt.',usage:'Hay dùng với 一下, 好好.'},
  {id:'zhunbei',hanzi:'准备',pinyin:'zhǔnbèi',meaning:'chuẩn bị',image:'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',exampleZh:'我在准备考试。',exampleVi:'Tôi đang chuẩn bị cho kỳ thi.',usage:'Rất hay đi với 考试, 开会, 旅游.'},
  {id:'kaihui',hanzi:'开会',pinyin:'kāihuì',meaning:'họp',image:'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',exampleZh:'下午三点我们开会。',exampleVi:'3 giờ chiều chúng tôi họp.',usage:'Từ tình huống văn phòng rất thường gặp.'},
  {id:'fujin',hanzi:'附近',pinyin:'fùjìn',meaning:'gần đây, gần đó',image:'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80',exampleZh:'公司附近有一家咖啡店。',exampleVi:'Gần công ty có một quán cà phê.',usage:'Hay đi với 有, 在.'}
];

const grammarPool = [
  {pattern:'想 + động từ', note:'diễn tả mong muốn', example:'我想学习中文。'},
  {pattern:'在 + địa điểm', note:'diễn tả nơi chốn', example:'我在公司上班。'},
  {pattern:'因为…所以…', note:'chỉ nguyên nhân kết quả', example:'因为下雨，所以我不去。'},
  {pattern:'虽然…但是…', note:'cấu trúc nhượng bộ', example:'虽然很累，但是我还学习。'},
  {pattern:'如果…就…', note:'cấu trúc điều kiện', example:'如果有时间，我就运动。'},
  {pattern:'先…再…', note:'chỉ thứ tự hành động', example:'我先吃饭，再学习。'},
  {pattern:'一边…一边…', note:'hai hành động cùng lúc', example:'我一边听音乐，一边看书。'},
  {pattern:'已经…了', note:'diễn tả đã hoàn thành', example:'我已经到公司了。'}
];

const topics = [
  {topic:'Giới thiệu bản thân', hint:['tên','quê quán','công việc']},
  {topic:'Nói về bữa ăn hôm nay', hint:['ăn gì','uống gì','ở đâu']},
  {topic:'Mô tả một ngày của bạn', hint:['thức dậy','đi làm','học tiếng Trung']},
  {topic:'Kế hoạch tuần này', hint:['học','làm việc','nghỉ ngơi']},
  {topic:'Một chuyến du lịch mong muốn', hint:['đi đâu','với ai','làm gì']},
  {topic:'Công việc của bạn', hint:['làm ở đâu','bận thế nào','bạn thích gì']},
  {topic:'Một người bạn thân', hint:['tên','tính cách','hai bạn làm gì cùng nhau']},
  {topic:'Cuối tuần lý tưởng', hint:['nghỉ ngơi','đi đâu','ăn gì']}
];

const listeningScripts = [
  {zh:'我现在在公司上班。', vi:'Tôi đang đi làm ở công ty.'},
  {zh:'我想以后去中国旅游。', vi:'Sau này tôi muốn đi du lịch Trung Quốc.'},
  {zh:'因为明天考试，所以我今天学习。', vi:'Vì ngày mai thi nên hôm nay tôi học.'},
  {zh:'下午三点我们开会。', vi:'Ba giờ chiều chúng tôi họp.'},
  {zh:'周末我喜欢看书和休息。', vi:'Cuối tuần tôi thích đọc sách và nghỉ ngơi.'},
  {zh:'如果有时间，我就去运动。', vi:'Nếu có thời gian, tôi sẽ đi vận động.'},
  {zh:'公司附近有一家咖啡店。', vi:'Gần công ty có một quán cà phê.'},
  {zh:'我一边喝水，一边看书。', vi:'Tôi vừa uống nước vừa đọc sách.'}
];

function buildListening(vocab, grammar, topic, dayNo) {
  const a = vocab[0], b = vocab[1], c = vocab[2];
  const scriptA = `${a.exampleZh} ${grammar.example}`;
  const scriptB = `${b.exampleZh} ${c.exampleZh}`;
  const base = listeningScripts[(dayNo - 1) % listeningScripts.length];
  return {
    quick: {
      zh: scriptA,
      vi: `${a.exampleVi} ${grammar.note}.`,
      focus: `Nghe ra từ khóa: ${a.hanzi} · ${grammar.pattern}`
    },
    dictation: {
      zh: scriptB,
      vi: `${b.exampleVi} ${c.exampleVi}`,
      focus: `Chép lại hoặc bắt 2 từ chính: ${b.hanzi} · ${c.hanzi}`
    },
    shadowing: {
      zh: base.zh,
      vi: base.vi,
      focus: `Nhại lại 3 lần, ưu tiên ngữ điệu tự nhiên.`
    },
    prompt: {
      zh: `请说一说：${topic.topic}`,
      vi: `Hãy nói về chủ đề: ${topic.topic}`
    }
  };
}

const days = Array.from({length:90}, (_,i)=>{
  const start = (i * 3) % vocabPool.length;
  const vocab = Array.from({length:6}, (_,k)=> vocabPool[(start + k) % vocabPool.length]);
  const grammar = grammarPool[i % grammarPool.length];
  const speaking = topics[i % topics.length];
  return {
    day:i+1,
    level: i < 22 ? 'HSK1' : i < 45 ? 'HSK2' : i < 68 ? 'HSK3' : 'HSK4',
    vocab,
    grammar,
    speaking,
    listening: buildListening(vocab, grammar, speaking, i + 1)
  };
});
