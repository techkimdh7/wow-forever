// WoW: Forever 2D Raid Mechanics Trainer — All 22 Bosses Data
// Zero external dependencies. Usable in browser (window.GAME_BOSSES) and Node (module.exports).

const GAME_BOSSES = [
  // ===================== BARROW DEEPS (9) =====================
  {
    id: "chillhowl", raid: "barrow", num: "1", name: "한기포효", en: "Chillhowl",
    core: false, arena: "rect", duration: 48, bossColor: "#60a5fa", bossRadius: 24,
    roleGoal: {
      tank: "벽 주차 유지, 매서운 추위 10중첩에 [1]도발 교대, 돌풍 시 20m 이탈!",
      dps: "눈바위/얼음장 회피, 돌풍 시 밖으로 이탈 후 [1]폭딜!",
      heal: "돌풍 후 광역힐([3]), 이감 탱·아군 [2]해제/자축 지원!"
    },
    mechanics: [
      { type: "pull_out", name: "혹한의 돌풍", interval: 14, delay: 4, warn: 2.2, radius: 120, msg: "혹한의 돌풍! 20m 밖으로 이탈!" },
      { type: "tank_swap", name: "매서운 추위(10중첩)", interval: 11, delay: 3, warn: 3.0, msg: "매서운 추위 10중첩! [1]도발 교대!" },
      { type: "void_zone", name: "눈바위·얼음장", interval: 6.5, delay: 2, warn: 1.5, radius: 44, count: 2, msg: "얼음장 바닥 회피!" }
    ]
  },
  {
    id: "amethrax", raid: "barrow", num: "2", name: "아메스랙스", en: "Amethrax",
    core: false, arena: "circle", duration: 48, bossColor: "#a855f7", bossRadius: 24,
    roleGoal: {
      tank: "매 수정파괴자마다 [1]도발 교대 + 3타 [2]생존기 필수!",
      dps: "자수정 전기 선 피하며 시계 방향 이동 + [1]폭딜!",
      heal: "정동석 파동 시 [3]광역힐, 교대 직후 탱 [1]집중힐!"
    },
    mechanics: [
      { type: "tank_swap", name: "수정파괴자", interval: 10.5, delay: 3, warn: 3.0, heavy: true, msg: "수정파괴자! [1]도발 교대 + [2]생존기!" },
      { type: "tether_hazard", name: "자수정 전기선", interval: 12, delay: 4, warn: 2.0, msg: "수정 전기 연결선 회피! 시계 방향 이동!" },
      { type: "raid_blast", name: "정동석 파동", interval: 13.5, delay: 6, warn: 2.2, msg: "정동석 파동! 공대 광역힐([3])!" }
    ]
  },
  {
    id: "well", raid: "barrow", num: "3", name: "슬픔의 샘", en: "The Well of Sorrow",
    core: false, arena: "circle", duration: 50, bossColor: "#14b8a6", bossRadius: 26,
    roleGoal: {
      tank: "보스 근접 상시 유지, 눈물 쫄 어그로 분산 관리!",
      dps: "압도적인 힘 16~20중첩에 초록 바닥 밟아 정화 + 눈물 쫄 컷!",
      heal: "8m 산개 유지, 고중첩 아군 [1]집중힐·[3]광역힐!"
    },
    mechanics: [
      { type: "well_stacks", name: "압도적인 힘", interval: 15, delay: 3, warn: 2.0, msg: "압도적인 힘! 16~20중첩에 초록 바닥 정화!" },
      { type: "priority_add", name: "타락한 눈물", interval: 11.5, delay: 2.5, warn: 1.5, addName: "눈물쫄", hp: 80, dropsCleanse: true, msg: "타락한 눈물! 분산 처치→초록 정화 바닥!" },
      { type: "spread_check", name: "8m 산개", interval: 13, delay: 6, warn: 2.2, minDist: 64, msg: "8m 이상 산개 유지!" }
    ]
  },
  {
    id: "khalith", raid: "barrow", num: "4", name: "칼리스 & 아락스", en: "Khalith & Arrax",
    core: false, arena: "circle", duration: 50, bossColor: "#dc2626", bossRadius: 22,
    roleGoal: {
      tank: "아락스 중앙 고정, 관통 타이밍 [2]생존기 + 탱 유지!",
      dps: "칼리스 주시 시 아락스 주위 회전 드리블 + 거미줄 고치 즉시 컷!",
      heal: "파멸의 역병 독 즉시 [2]해제 + 드리블 대상자 [1]힐!"
    },
    mechanics: [
      { type: "kite_fixate", name: "칼리스 시선 고정", interval: 15, delay: 3.5, warn: 2.0, msg: "칼리스 주시! 아락스 주위 크게 회전 드리블!" },
      { type: "priority_add", name: "거미줄 고치", interval: 11, delay: 5, warn: 1.5, addName: "고치", hp: 70, msg: "거미줄 고치! 즉시 타겟 전환 파괴!" },
      { type: "instant_dispel", name: "파멸의 역병", interval: 9.5, delay: 2.5, warn: 2.2, msg: "파멸의 역병! 독 [2]칼해제!" }
    ]
  },
  {
    id: "tangleclaw", raid: "barrow", num: "5", name: "장로 얽힌발톱", en: "Elder Tangleclaw",
    core: false, arena: "circle", duration: 50, bossColor: "#22c55e", bossRadius: 25,
    roleGoal: {
      tank: "고개 반대 고정, 30% 토템 폭주에 [2]생존기 + 쫄 인수!",
      dps: "토템 최우선 파괴(불→물→바람) + 연쇄 번개 5m 산개!",
      heal: "5m 산개 유지, 불 토템·30% 폭주 구간 [3]광역힐!"
    },
    mechanics: [
      { type: "priority_add", name: "불·물·바람 토템", interval: 10.5, delay: 2.5, warn: 1.5, addName: "불토템", hp: 75, msg: "토템! 불→물→바람 순서 최우선 파괴!" },
      { type: "spread_check", name: "연쇄 번개(5m)", interval: 11.5, delay: 5, warn: 2.2, minDist: 56, msg: "연쇄 번개! 5m 산개 유지!" },
      { type: "raid_blast", name: "30% 토템 폭주", interval: 16, delay: 11, warn: 2.4, msg: "토템 폭주! 생존기·광역힐([3])!" }
    ]
  },
  {
    id: "dellynar", raid: "barrow", num: "6", name: "델리나르 송우드", en: "Del'lynar Songwood",
    core: false, arena: "rect", duration: 50, bossColor: "#8b5cf6", bossRadius: 23,
    roleGoal: {
      tank: "구슬마다 [1]도발 교대, 거침없는 진격 시 반대 끝 벽 이동!",
      dps: "보주 소크 경로(탱 뒤) 서기 + 분신 8m 이격 + 벽 전력 질주!",
      heal: "시간 정지(9~10%) 직전 [3]공대 만피 확보 + 보주 조 케어!"
    },
    mechanics: [
      { type: "soak_orb", name: "비전 구슬(4회)", interval: 11.5, delay: 3, warn: 2.8, msg: "비전 구슬! 탱커 뒤에서 소크 + 탱 교대!" },
      { type: "safe_shelter", name: "거침없는 진격", interval: 17, delay: 8, warn: 2.6, shelterLabel: "반대 끝 벽", shelter: { x: 540, y: 365, r: 58 }, msg: "거침없는 진격! 반대 안전 벽 끝까지 질주!" },
      { type: "raid_blast", name: "시간 정지(12초)", interval: 16, delay: 12, warn: 2.6, msg: "시간 정지 직전! 공대 만피([3])!" }
    ]
  },
  {
    id: "ravus", raid: "barrow", num: "7", name: "라부스와 달리사", en: "Ravus & Darlissa",
    core: false, arena: "rect", duration: 50, bossColor: "#ec4899", bossRadius: 22,
    roleGoal: {
      tank: "양 끝 분리 유지, 보라 바닥 외곽 유도, 대단원 [2]생존기!",
      dps: "매혹 아군 CC([2]) + 50%까지만 딜! 보라 폭탄 외곽 배출!",
      heal: "매혹 대상자는 풀릴 때까지 힐 스탑! 해제 직후 [1]힐!"
    },
    mechanics: [
      { type: "charm_add", name: "원초적 이끌림(매혹)", interval: 12.5, delay: 3, warn: 1.8, addName: "매혹아군", hp: 75, msg: "매혹! [2]CC + 50%까지만 딜(힐 스탑!)!" },
      { type: "debuff_out_dispel", name: "보라 폭탄 바닥", interval: 11, delay: 6, warn: 2.8, msg: "폭탄 바닥! 외곽으로 빼고 [2]해제!" },
      { type: "void_zone", name: "열정의 회오리", interval: 8, delay: 4, warn: 1.6, radius: 42, count: 2, msg: "회오리 바닥 회피!" }
    ]
  },
  {
    id: "sonya", raid: "barrow", num: "8", name: "소냐 다크할로우", en: "Sonya Darkhallow",
    core: true, arena: "circle", duration: 52, bossColor: "#9333ea", bossRadius: 24,
    roleGoal: {
      tank: "등 벽 유지, 어둠의 일격(방감 95%) 1초 내 [1]칼교대 + 화신 인계!",
      dps: "빛=13m 산개, 어둠=덫·빔 피해 3박자 이동, 복수의 화신 스턴+올인!",
      heal: "어둠 전 [3]보호막/광역힐, 덫 대상 [2]자축, 25% 후 폭힐!"
    },
    mechanics: [
      { type: "tank_swap", name: "어둠의 일격(방감95%)", interval: 10, delay: 3, warn: 2.6, heavy: true, msg: "어둠의 일격! 1초 내 [1]칼도발 교대!" },
      { type: "spread_check", name: "칼날 부채(13m)", interval: 12, delay: 5, warn: 2.0, minDist: 72, msg: "칼날 부채! 13m 이상 좌우 산개!" },
      { type: "darkness_3beat", name: "뒤덮는 암흑(3박자)", interval: 22, delay: 9, warn: 2.2, msg: "뒤덮는 암흑! 덫·빔 피해 시계방향 이동!" },
      { type: "priority_add", name: "복수의 화신!", interval: 20, delay: 17, warn: 2.0, addName: "복수의화신", hp: 120, stunBonus: true, msg: "복수의 화신! 스턴([3]/[2]) + 올인!" }
    ]
  },
  {
    id: "umbrinoth", raid: "barrow", num: "9", name: "움브리노스 [히든]", en: "Umbrinoth",
    core: true, arena: "circle", duration: 52, bossColor: "#7c3aed", bossRadius: 26,
    roleGoal: {
      tank: "중앙 1탱 고정, 지옥 작렬 [3]신격/차단 + 똥개 폭발 회피!",
      dps: "지옥불 베기 교대 소크, 지옥 작렬 [2]차단 + 6딜 화력 올인!",
      heal: "파멸 대상 외곽 이탈 후 [2]해제 + 혼돈의 비 [3]광역힐!"
    },
    mechanics: [
      { type: "soak_zone", name: "지옥불 베기 소크", interval: 11.5, delay: 3, warn: 2.6, msg: "지옥불 베기! 취약 없는 조 링 안에 소크!" },
      { type: "debuff_out_dispel", name: "파멸의 징표", interval: 12.5, delay: 6, warn: 2.8, msg: "파멸! 외곽 이탈 확인 후 [2]해제!" },
      { type: "interrupt_cast", name: "지옥 작렬", interval: 10.5, delay: 4.5, warn: 2.5, msg: "지옥 작렬 시전! [3/2]신격·차단!" },
      { type: "void_zone", name: "똥개 폭발", interval: 8.5, delay: 7, warn: 1.7, radius: 48, count: 2, msg: "지옥사냥개 폭발! 즉시 회피!" }
    ]
  },

  // ===================== HYJAL SUMMIT (13) =====================
  {
    id: "bandalar", raid: "hyjal", num: "1", name: "반달라", en: "Bandalar",
    core: false, arena: "circle", duration: 46, bossColor: "#16a34a", bossRadius: 24,
    roleGoal: {
      tank: "고개 본진 반대로 고정(전방 베기 차단), 나무 정령 인수!",
      dps: "무조건 보스 등 뒤 유지 + 나무 정령 광역 처리!",
      heal: "휘감는 뿌리 칼해제([2]), 하늘의 분노는 이탈 후 해제!"
    },
    mechanics: [
      { type: "frontal_cleave", name: "야생의 베기", interval: 9.5, delay: 3, warn: 2.0, msg: "전방 베기! 보스 등 뒤로 피하세요!" },
      { type: "priority_add", name: "나무 정령", interval: 12, delay: 5, warn: 1.6, addName: "나무정령", hp: 85, msg: "나무 정령! 부탱 인수 후 광역 컷!" },
      { type: "debuff_out_dispel", name: "하늘의 분노", interval: 13.5, delay: 7.5, warn: 2.8, msg: "하늘의 분노! 외곽 빠져 2~3초 뒤 [2]해제!" }
    ]
  },
  {
    id: "decay", raid: "hyjal", num: "2", name: "부패의 고대정령", en: "Ancient of Decay",
    core: false, arena: "rect", duration: 48, bossColor: "#65a30d", bossRadius: 25,
    roleGoal: {
      tank: "치감 브레스 1~2중첩마다 [1]도발 교대, 경로 비우기!",
      dps: "균류증 걸리면 경로 피해 위/아래 배출 + 큰 버섯 회피!",
      heal: "본진 내 즉시 해제 금지! 외곽 이동 확인 후 [2]해제!"
    },
    mechanics: [
      { type: "tank_swap", name: "썩어가는 숨결(치감)", interval: 10.5, delay: 3, warn: 2.6, msg: "치감 브레스 1~2중첩! [1]도발 교대!" },
      { type: "debuff_out_dispel", name: "균류증(질병)", interval: 11, delay: 5, warn: 2.8, msg: "균류증! 경로 피해 위·아래 외곽에서 [2]해제!" },
      { type: "void_zone", name: "큰 버섯 폭발", interval: 9, delay: 7, warn: 1.9, radius: 58, count: 1, msg: "큰 버섯! 🟠리더 따라 이동!" }
    ]
  },
  {
    id: "battalion", raid: "hyjal", num: "3", name: "잃어버린 시간의 대대", en: "Time-Lost Battalion",
    core: false, arena: "circle", duration: 48, bossColor: "#0ea5e9", bossRadius: 22,
    roleGoal: {
      tank: "바닥 무빙 탱킹 + 바위 거인/요정 용 순차 인계!",
      dps: "바닥/구슬 회피 + 요정 용 회오리 외곽 빠져 해제!",
      heal: "저주 [2]칼해제 + 회오리 외곽 이탈 후 해제·[1]보막!"
    },
    mechanics: [
      { type: "void_zone", name: "지옥불·바위 바닥", interval: 7.5, delay: 2.5, warn: 1.6, radius: 44, count: 2, msg: "바닥·바위 굴리기 회피!" },
      { type: "instant_dispel", name: "바위 거인 저주", interval: 11.5, delay: 4.5, warn: 2.4, msg: "저주 디버프! [2]해제!" },
      { type: "debuff_out_dispel", name: "요정 용 회오리", interval: 13.5, delay: 8, warn: 2.8, msg: "회오리! 외곽 빠져 해제 + 사제 보막!" }
    ]
  },
  {
    id: "sylvestris", raid: "hyjal", num: "4", name: "실베스트리스 더스크송", en: "Sylvestris Dusksong",
    core: false, arena: "circle", duration: 48, bossColor: "#06b6d4", bossRadius: 22,
    roleGoal: {
      tank: "각 1마리 분리 탱킹, 파열 구간 [2]생존기!",
      dps: "10~11m 산개 + 99% 보호막 뜨면 [3]타겟 전환 스왑!",
      heal: "파멸 저주(10초 즉사) [2]칼해제! 화살비 회피!"
    },
    mechanics: [
      { type: "spread_check", name: "도탄(10~11m)", interval: 11, delay: 3, warn: 2.0, minDist: 68, msg: "도탄! 10~11m 산개 유지!" },
      { type: "instant_dispel", name: "파멸 저주(즉사!)", interval: 9.5, delay: 4.5, warn: 2.5, lethal: true, msg: "파멸 저주! 10초 즉사, [2]칼해제!" },
      { type: "shield_swap", name: "엘룬의 은총(99%)", interval: 15, delay: 8, warn: 2.0, msg: "99% 보호막! [3]반대 보스로 딜 스왑!" }
    ]
  },
  {
    id: "gloomlurker", raid: "hyjal", num: "5", name: "늙은 암울잠복자", en: "Old Gloomlurker",
    core: false, arena: "water", duration: 48, bossColor: "#15803d", bossRadius: 25,
    roleGoal: {
      tank: "녹색 힐 빨대 꽂히면 직선 이동해 끊기! 큰 쫄 분리!",
      dps: "작은 쫄 특임 점사 + 회복 시전 [2]차단!",
      heal: "안개 속 사거리 유지, 꽁무니 밀착 힐!"
    },
    mechanics: [
      { type: "tether_break", name: "녹색 힐 빨대!", interval: 13.5, delay: 3.5, warn: 2.2, msg: "녹색 힐 빨대! 보스를 멀리 직선 이동해 끊기!" },
      { type: "priority_add", name: "작은 쫄(특임)", interval: 11, delay: 6, warn: 1.5, addName: "작은쫄", hp: 70, msg: "작은 쫄 등장! 특임 점사 컷!" },
      { type: "interrupt_cast", name: "재생의 안개", interval: 12, delay: 8, warn: 2.5, msg: "재생의 안개 시전! [3/2]칼차단!" }
    ]
  },
  {
    id: "gharalis", raid: "hyjal", num: "6", name: "심연의 가랄리스", en: "Gharalis",
    core: false, arena: "water", duration: 48, bossColor: "#0284c7", bossRadius: 24,
    roleGoal: {
      tank: "타락의 이빨 1중첩 [1]교대 + 유령 도발 인수!",
      dps: "독구름 시 물가 잠깐 입수 + 카스리스 유령 30초 극딜!",
      heal: "독구름 비명 피해 입수 케어 + 유령 구간 딜/힐 집중!"
    },
    mechanics: [
      { type: "tank_swap", name: "타락의 이빨(1중)", interval: 11, delay: 3, warn: 2.5, msg: "타락의 이빨 1중! [1]도발 교대!" },
      { type: "safe_shelter", name: "독구름(물 입수)", interval: 15, delay: 6.5, warn: 2.4, shelterLabel: "물가 입수!", shelter: { x: 320, y: 72, r: 54 }, msg: "독구름! 물가에 잠깐 들어갔다 나오세요!" },
      { type: "burst_window", name: "카스리스 유령!", interval: 18, delay: 11, warn: 2.0, msg: "카스리스 유령 등장! 쿨기([1]) 올인 극딜!" }
    ]
  },
  {
    id: "kathris", raid: "hyjal", num: "7", name: "귀신 들린 카스리스", en: "Kathris the Haunted",
    core: false, arena: "circle", duration: 50, bossColor: "#7e22ce", bossRadius: 24,
    roleGoal: {
      tank: "어활 디버프 즉시 교대 + 비명 [3]차단 지원 + 영혼 스턴!",
      dps: "비명(절규) [2]칼차단 + 30·20·10% 3구역 2명 겹치기!",
      heal: "고통받는 정신 저주 [2]칼해제 (영혼 뜯기는 지정자만!)"
    },
    mechanics: [
      { type: "interrupt_cast", name: "비명(절규)", interval: 9.5, delay: 3, warn: 2.4, msg: "비명 시전! [3/2]칼차단!(새면 침묵!)" },
      { type: "instant_dispel", name: "고통받는 정신(저주)", interval: 11, delay: 5.5, warn: 2.5, lethal: true, msg: "고통받는 정신 저주! [2]칼해제!" },
      { type: "soak_zone", name: "30·20·10% 유령 구역", interval: 14, delay: 8.5, warn: 2.8, msg: "유령 징표 구역! 2명 겹치기 + 신격/발구르기!" }
    ]
  },
  {
    id: "anara", raid: "hyjal", num: "8", name: "아나라 칠윈드", en: "Anara Chillwind",
    core: false, arena: "bridge", duration: 50, bossColor: "#38bdf8", bossRadius: 23,
    roleGoal: {
      tank: "다리 근처 고정, 악령의 불꽃 시 이탈→부탱 [1]교대!",
      dps: "징표 오른쪽 배출, 별똥별 왼쪽 이동, 달빛 땐 다리 밑!",
      heal: "징표 외곽 이탈 2초 내 [2]해제 + 달빛 폭포 [3]광역힐!"
    },
    mechanics: [
      { type: "debuff_out_dispel", name: "달·암흑 징표", interval: 11, delay: 3, warn: 2.6, msg: "징표는 오른쪽! 외곽 빠진 뒤 [2]해제!" },
      { type: "void_zone", name: "별똥별", interval: 8, delay: 5, warn: 1.7, radius: 46, count: 2, msg: "별똥별! 왼쪽(또는 앞뒤) 이동 회피!" },
      { type: "safe_shelter", name: "쏟아지는 달빛", interval: 18, delay: 10, warn: 2.8, shelterLabel: "다리 밑 안전!", shelter: { x: 320, y: 382, r: 62 }, msg: "쏟아지는 달빛! 다리 밑으로 숨으세요!" },
      { type: "tank_swap", name: "탱 악령의 불꽃", interval: 14, delay: 7.5, warn: 2.6, msg: "탱 악령의 불꽃! 이탈→[1]도발→외곽 해제!" }
    ]
  },
  {
    id: "minderel", raid: "hyjal", num: "9", name: "장로 민데렐", en: "Elder Minderel",
    core: false, arena: "circle", duration: 50, bossColor: "#34d399", bossRadius: 24,
    roleGoal: {
      tank: "헌트리스 섬 유도 + 쫄 인계, 디버프 교대!",
      dps: "헌트리스 40% 광역 회피 + 쫄 곰 스턴 컷 + 결정화 극딜!",
      heal: "1페 Ala'ro 100% 만피 집중([1]/[3]) + 2페 무빙힐!"
    },
    mechanics: [
      { type: "void_zone", name: "헌트리스 40% 광역", interval: 9.5, delay: 3, warn: 1.8, radius: 56, count: 1, msg: "헌트리스 40% 폭발! 즉시 이탈!" },
      { type: "priority_add", name: "쫄 곰(2.7만·탱불가)", interval: 12.5, delay: 5.5, warn: 1.6, addName: "곰쫄", hp: 90, stunBonus: true, msg: "곰 등장! 심망→급가 스턴([3]/[2]) 순삭!" },
      { type: "burst_window", name: "결정화(화염 +25%)", interval: 16, delay: 10, warn: 2.0, msg: "결정화 10초! 화염·공대 쿨기([1]) 폭발!" }
    ]
  },
  {
    id: "stillwind", raid: "hyjal", num: "10", name: "추적자 스틸윈드", en: "Tracker Stillwind",
    core: false, arena: "cliff", duration: 50, bossColor: "#f97316", bossRadius: 23,
    roleGoal: {
      tank: "방관(-75%) [1]칼교대 + 바람 시 [2]생존기/돌방패!",
      dps: "등 뒤 밀집→일제 사격 옆 스텝, 바람엔 얼음 바닥 앵커!",
      heal: "톱니가시 첫 타 [1]집중힐 + 절벽 낙사 위치 주의!"
    },
    mechanics: [
      { type: "frontal_cleave", name: "일제 사격", interval: 9.5, delay: 3, warn: 2.0, msg: "일제 사격! 다 같이 옆으로 스텝!" },
      { type: "tank_swap", name: "방어구 관통(-75%)", interval: 12, delay: 6, warn: 2.6, heavy: true, msg: "방어구 관통(-75%)! [1]칼교대 + 톱니 첫 타 힐!" },
      { type: "push_wind", name: "울부짖는 바람!", interval: 16.5, delay: 9, warn: 2.4, msg: "울부짖는 바람! 절벽 낙사 조심, 반대로 뛰기!" }
    ]
  },
  {
    id: "council", raid: "hyjal", num: "11", name: "가시 의회", en: "Council of Thorns",
    core: true, arena: "sanctum", duration: 52, bossColor: "#ea580c", bossRadius: 24,
    roleGoal: {
      tank: "보스 20m 이상 분리 유지! 나무정령 남쪽 드리블!",
      dps: "메이브 평온 [2]칼차단! 나무정령 치지 말고 네임드 딜!",
      heal: "2분+ 드리블 탱(보기 등) [1]집중힐 + 곤충 떼 [2]/[3]!"
    },
    mechanics: [
      { type: "tether_break", name: "20m 보스 분리!", interval: 14, delay: 3.5, warn: 2.2, msg: "20m 분리! 강화 오라 중첩 금지, 멀리 빼기!" },
      { type: "interrupt_cast", name: "메이브 평온", interval: 10.5, delay: 6, warn: 2.5, msg: "메이브 평온 시전! [3/2]칼차단!" },
      { type: "raid_blast", name: "2분+ 드리블 급사주의", interval: 14.5, delay: 9.5, warn: 2.4, msg: "나무정령 누적! 드리블탱·공대 집중힐([1]/[3])!" }
    ]
  },
  {
    id: "nythus", raid: "hyjal", num: "12", name: "꿈결속자 니투스", en: "Nythus the Dreambound",
    core: true, arena: "circle", duration: 52, bossColor: "#10b981", bossRadius: 26,
    roleGoal: {
      tank: "부패의 숨결 2중첩 [1]칼교대 + 본인 뿌리 콜!",
      dps: "찢어가는 가시덩굴(뿌리) 광속 파괴 + 각성(2배) 올쿨!",
      heal: "불안정한 꿈 [3]대형 광역힐 + 탱/본진 뿌리 케어!"
    },
    mechanics: [
      { type: "tank_swap", name: "부패의 숨결(2중)", interval: 11, delay: 3, warn: 2.6, msg: "부패의 숨결 2중! [1]칼교대!" },
      { type: "priority_add", name: "찢어가는 가시덩굴!", interval: 11.5, delay: 5.5, warn: 1.6, addName: "가시덩굴", hp: 95, msg: "뿌리! 본진+탱 뿌리 최우선 광속 파괴!" },
      { type: "burst_window", name: "꿈 없는 각성(2배!)", interval: 18, delay: 11, warn: 2.0, msg: "꿈 없는 각성! 10초 피해 2배, 쿨기([1]) 올인!" }
    ]
  },
  {
    id: "wildking", raid: "hyjal", num: "13", name: "야생왕", en: "The Wild King",
    core: true, arena: "circle", duration: 52, bossColor: "#e11d48", bossRadius: 26,
    roleGoal: {
      tank: "중첩/100% 칼도발 + 3페 본진 멀리 분리(연쇄 번개 차단)!",
      dps: "거미 한 점 밀집 / 위습 무시 X / 3페 녹색 바닥 즉시 이탈!",
      heal: "독·저주·마법 3종 [2]해제 + 녹색 바닥 구간 [3]힐쿨!"
    },
    mechanics: [
      { type: "spread_check", name: "거미/까마귀 전환", interval: 13, delay: 3, warn: 2.2, minDist: 62, msg: "산개·밀집 전환! 징표·토템 확인!" },
      { type: "priority_add", name: "야생 정령(위습)", interval: 12, delay: 6, warn: 1.6, addName: "위습", hp: 85, msg: "위습 무시 금지! 즉시 타겟 전환 컷!" },
      { type: "instant_dispel", name: "3종 해제(독·저주·마법)", interval: 10.5, delay: 8.5, warn: 2.4, msg: "독·저주·마법 3종 [2]해제 총동원!" },
      { type: "void_zone", name: "3페 녹색 바닥", interval: 9, delay: 12, warn: 1.7, radius: 48, count: 2, msg: "녹색 바닥 즉시 이탈! 탱 연쇄번개 분리!" }
    ]
  }
];

if (typeof window !== "undefined") window.GAME_BOSSES = GAME_BOSSES;
if (typeof module !== "undefined") module.exports = GAME_BOSSES;
