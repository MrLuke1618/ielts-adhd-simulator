export interface Quest {
  id: string;
  title: string;
  arena: "sniper" | "judge" | "architect";
  chapter: string;
  instruction: string;
  passage: string; // HTML-friendly string with visually bold visual anchors
  audioDescription: string;
  questions: {
    id: string;
    text: string;
    type: "input" | "tfng" | "matching" | "mcq";
    options?: string[];
    correctAnswer: string;
    examinerTip: string;
    judgeCheckVar?: string; // Commentary if student chooses wrong under The Judge
  }[];
}

export interface DictionaryEntry {
  meaning: string;
  context: string;
  synonyms: string[];
}

export const sniperDictionary: Record<string, DictionaryEntry> = {
  demographic: {
    meaning: "Thuộc về nhân khẩu học, cơ cấu dân số",
    context: "Trong câu này dùng để chỉ xu hướng biến đổi quy mô và phân bố dân số thế giới đến năm 2050.",
    synonyms: ["population-based", "census-related"]
  },
  hectares: {
    meaning: "Héc-ta (đơn vị đo diện tích = 10,000 m²)",
    context: "Đoạn văn mô tả việc cần 10^9 (1 tỷ héc-ta) diện tích đất nông nghiệp mới.",
    synonyms: ["land areas", "acres (equivalent)"]
  },
  "vertical farm": {
    meaning: "Nông trại thẳng đứng (chuỗi nhà kính nhiều tầng)",
    context: "Mô hình canh tác trong các tòa tháp cao tầng tại trung tâm đô thị để tiết kiệm đất đai.",
    synonyms: ["high-rise farming", "indoor agriculture"]
  },
  "hothouse production": {
    meaning: "Sản xuất trong nhà kính ấm",
    context: "Chiêu bẫy từ vựng chỉ việc trồng cà chua, nông sản trong môi trường kiểm soát nhiệt độ từ xưa.",
    synonyms: ["greenhouse cultivation", "indoor glasshouse growing"]
  },
  ecosystems: {
    meaning: "Hệ sinh thái",
    context: "Đoạn văn chỉ ra việc trồng cây thẳng đứng giúp sửa chữa các vùng đất tự nhiên và phục hồi đa dạng sinh học.",
    synonyms: ["biomes", "ecological communities"]
  },
  transportation: {
    meaning: "Giao thông vận tải, sự vận chuyển",
    context: "Cắt giảm khoảng cách vận chuyển nông thực phẩm từ nông thôn về trực tiếp tủ lạnh người tiêu dùng đô thị.",
    synonyms: ["haulage", "shipping", "transit"]
  },
  herbicides: {
    meaning: "Thuốc diệt cỏ",
    context: "Nông trại thẳng đứng trồng khép kín hữu cơ nên loại bỏ hoàn toàn hóa chất diệt cỏ hay sâu bệnh.",
    synonyms: ["weed-killers", "chemical defoliants"]
  },
  "rotating boat lift": {
    meaning: "Thang nâng thuyền xoay tròn",
    context: "Cụm danh từ miêu tả vật thể cơ khí Falkirk Wheel khổng lồ xoay 180 độ nâng tàu.",
    synonyms: ["revolving canal elevator", "rotating vessel hoist"]
  },
  locks: {
    meaning: "Âu tàu (khoang điều tiết mực nước)",
    context: "Hệ thống 11 khoang nước cũ dài 1.5km từng nối liền hai kênh đào Forth & Clyde và Union.",
    synonyms: ["sluice chambers", "water gates"]
  },
  gondolas: {
    meaning: "Khoang chứa nước nâng tàu",
    context: "Hai bồn chứa lớn đối xứng chứa 360,000 lít nước luôn cân bằng khối lượng dù có tàu hay không.",
    synonyms: ["water-filled basins", "boat troughs"]
  },
  displacement: {
    meaning: "Sự choán nước (Định luật Archimedes)",
    context: "Nguyên lý giải thích tại sao trọng lượng gondola không đổi vì tàu đã đẩy lượng nước bằng đúng khối lượng tàu ra ngoài.",
    synonyms: ["water shift", "fluid ejectment"]
  },
  neuroaesthetics: {
    meaning: "Thần kinh học thẩm mỹ",
    context: "Ngành học sử dụng góc nhìn khoa học khách quan để giải thích phản ứng của não bộ trước nghệ thuật tác phẩm.",
    synonyms: ["brain art-science", "cognitive aesthetics"]
  },
  amygdala: {
    meaning: "Hạch hạnh nhân (trung tâm cảm xúc của não)",
    context: "Vùng não xử lý cảm xúc, bị kích thích mạnh mẽ bởi những mảng màu mờ ảo trong tranh ấn tượng Ấn Tượng.",
    synonyms: ["emotional brain core", "cerebral fear-center"]
  },
  skeptics: {
    meaning: "Những kẻ hoài nghi, người phủ nhận",
    context: "Nhóm người cho rằng nghệ thuật trừu tượng thực ra chả có gì, người ta khen chỉ vì a dua đám đông.",
    synonyms: ["doubters", "disbelievers", "cynics"]
  },
  fractals: {
    meaning: "Cấu trúc fractal (mô-típ tự đồng dạng lặp lại ở mọi quy mô)",
    context: "Phát hiện trong tự nhiên (nhánh cây, dãy núi) và trong các bức tranh trừu tượng kích thích thoải mái não bộ.",
    synonyms: ["self-repeating motifs", "recursive geometric patterns"]
  },
  cocoa: {
    meaning: "Hạt ca cao (nguyên liệu sản xuất sô-cô-la)",
    context: "Cây trồng sinh trưởng mạnh mẽ vùng khí hậu nhiệt đới nóng ẩm.",
    synonyms: ["cacao beans", "chocolate pods"]
  },
  resilience: {
    meaning: "Sức bật tinh thần, khả năng tự phục hồi",
    context: "Kỹ năng tâm lý thiết yếu giúp các bạn học sinh vượt qua stress và áp lực điểm số.",
    synonyms: ["grit", "toughness", "adaptability"]
  },
  sprawl: {
    meaning: "Sự đô thị hóa lan rộng mất kiểm soát",
    context: "Hiện tượng thành phố bành trướng ra ngoại ô tàn phá vành đai xanh.",
    synonyms: ["suburban expansion", "uncontrolled growth"]
  },
  perspective: {
    meaning: "Góc nhìn, quy luật phối cảnh không gian 3D",
    context: "Kỹ thuật sáng tạo đột phá thế kỷ 15 của các họa sĩ thời kỳ Phục hưng.",
    synonyms: ["outlook", "geometric viewpoint", "spatial rendering"]
  },
  biometrics: {
    meaning: "Sinh trắc học nhận dạng",
    context: "Khoa học ứng dụng mống mắt, vân tay làm tấm khiên an ninh bảo mật.",
    synonyms: ["biological data markers", "identity analytics"]
  },
  acoustic: {
    meaning: "Thuộc về âm học, âm thanh",
    context: "Dự án phát loa biển kích thích thúc đẩy ấu trùng san hô bơi về đảo.",
    synonyms: ["sound-based", "auditory waves"]
  }
};

export const questsData: Quest[] = [
  // --- READING QUESTS (10 items) ---
  {
    id: "ielts11-r1",
    title: "CROP-GROWING SKYSCRAPERS",
    arena: "judge",
    chapter: "Reading Passage 1",
    instruction: "Quét kỹ từ khóa mỏ neo rực sáng để phân biệt ranh giới cực mỏng giữa True, False và Not Given dưới góc độ Luật sư Cambridge!",
    audioDescription: "ACTIVATED: Sóng não Gamma 40Hz kích hoạt tối đa RAM não tập trung chống drift mắt.",
    passage: `By the year <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="urban">2050</span>, nearly <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">80%</span> of the Earth’s population will live in <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">urban centres</span>. Applying the most conservative estimates to current <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded" data-word="demographic">demographic trends</span>, the human population will increase by about <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">three billion people</span> by then. An estimated <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded" data-word="hectares">10^9 hectares</span> of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">new land</span> (about 20% larger than <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">Brazil</span>) will be needed to grow enough food to feed them, if traditional farming methods continue as they are practised today. At present, throughout the world, over <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">80%</span> of the land that is suitable for raising crops is in use. Historically, some <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">15%</span> of that has been <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">laid waste</span> by poor management practices.`,
    questions: [
      {
        id: "r1-q1",
        text: "Methods for predicting the Earth's population have recently changed.",
        type: "tfng",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctAnswer: "NOT GIVEN",
        examinerTip: "Đoạn văn chỉ đề cập tới việc áp dụng các dự đoán thận trọng hiện tại chứ KHÔNG nói gì về việc phương pháp dự báo gần đây đã bị thay đổi hay chưa!",
        judgeCheckVar: "Thẩm phán Giang! Đề nói phương pháp thay đổi, nhưng bài đọc chỉ nói ta sử dụng dự đoán bảo thủ nhất thôi. Không có bằng chứng kết tội! Vụ án treo này phải xử án treo NOT GIVEN!"
      },
      {
        id: "r1-q2",
        text: "Human beings are responsible for some of the destruction to food-producing land.",
        type: "tfng",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctAnswer: "TRUE",
        examinerTip: "Từ khóa 'poor management practices' (quản lý kém) đồng nghĩa với việc con nghệ phải chịu trách nhiệm cho 'destruction' (tàn phá đất đai). Chốt kèo TRUE ăn điểm ngay!",
        judgeCheckVar: "Chờ chút! Từ khóa 'laid waste' chính là tàn phá, và 'poor management practices' do con người quản lý kém gây ra. Quá đủ chứng cứ kết án! Tuyên án TRUE ngay lập tức!"
      }
    ]
  },
  {
    id: "ielts11-r2",
    title: "THE FALKIRK WHEEL MECHANICAL WONDER",
    arena: "judge",
    chapter: "Reading Passage 2",
    instruction: "Bạn đang sở hữu bộ óc kỹ sư. Độc tài phân tích từ đồng nghĩa để bẫy ngược lại đề thi!",
    audioDescription: "ACTIVATED: Nhạc nền LOFI DOPAMINE SYNC giữ Giang liên tục bứt tốc.",
    passage: `The <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">Falkirk Wheel</span> in Scotland is the world’s first and only <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="rotating boat lift">rotating boat lift</span>. Opened in <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">2002</span>, it is central to the ambitious <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">£84.5m Millennium Link</span> project to restore navigability across <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">Scotland</span> by reconnecting the historic waterways of the <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">Forth & Clyde and Union Canals</span>. Historically, the two canals had been joined near the town of Falkirk by a sequence of <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded" data-word="locks">11 locks</span> - enclosed sections of canal in which the water level could be raised or lowered - that stepped down across a distance of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">1.5 km</span>. This had been dismantled in <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">1933</span>, thereby breaking the link.`,
    questions: [
      {
        id: "r2-q1",
        text: "The Falkirk Wheel has linked the Forth & Clyde Canal with the Union Canal for the first time in their history.",
        type: "tfng",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctAnswer: "FALSE",
        examinerTip: "Bẫy thời gian cực mạnh! Bài đọc nói hai kênh đào này 'Historically' ĐÃ TỪNG được nối với nhau bằng 11 âu tàu cũ trước khi bị tháo rỡ năm 1933. Do đó đây KHÔNG phải lần đầu tiên!",
        judgeCheckVar: "Sai lầm rồi Thẩm phán Giang! Đoạn văn chứng thực 'Historically' tụi nó đã dính lấy nhau từ trước 1933 bằng 11 locks cũ rồi. Tuyên án FALSE ngay lập tức!"
      }
    ]
  },
  {
    id: "ielts11-r3",
    title: "NEUROAESTHETICS - BRAIN ON ART",
    arena: "architect",
    chapter: "Reading Passage 3",
    instruction: "Tránh quá tải RAM não bộ! Hãy nhập nhanh 1-2 từ khóa cốt lõi cốt tủy trước, hệ thống mới mở khóa các Heading trắc nghiệm cho Giang đối soát!",
    audioDescription: "HYPERFOCUS BETA-WAVE SÓNG NÃO: Nạp 100% oxy hồi phục bộ máy Ferrari bốc lửa.",
    passage: `An emerging discipline called <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded" data-word="neuroaesthetics">neuroaesthetics</span> is seeking to bring scientific objectivity to the study of art, and has already given us a better understanding of many masterpieces. The <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">blurred imagery</span> of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">Impressionist paintings</span> seems to stimulate the brain’s <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded" data-word="amygdala">amygdala</span>, for instance. Since the amygdala plays a crucial role in our feelings, that finding might explain why many people find these pieces so <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">moving</span>.`,
    questions: [
      {
        id: "r3-q1",
        text: "Heading linh hồn / Ý cốt tủy mô tả mục đích của ngành Neuroaesthetics trong đoạn văn này:",
        type: "matching",
        options: [
          "A) Phục hồi các tác phẩm nghệ thuật bị hư hỏng",
          "B) Đem sự khách quan khoa học để nghiên cứu cảm xúc từ tranh nghệ thuật",
          "C) Sự phản đối của các nhà hội họa đối với công nghệ quét sóng não"
        ],
        correctAnswer: "B) Đem sự khách quan khoa học để nghiên cứu cảm xúc từ tranh nghệ thuật",
        examinerTip: "Khoa học kết nối Amygdala (não bộ cảm xúc) với các bức tranh vĩ đại. Linh hồn ở đấy chứ đâu!"
      }
    ]
  },
  {
    id: "ielts-r4",
    title: "THE SECRETS OF THE COCOA BEAN",
    arena: "judge",
    chapter: "Reading Passage 1",
    instruction: "Phân tích nguồn gốc xuất xứ của ca cao thế giới cổ đại. Chọn đáp án đúng nhất dựa vào luận điểm mỏ neo.",
    audioDescription: "ACTIVATED: Focus Lofi 50hz duy trì khả năng nhìn sâu của mắt.",
    passage: `By studying <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="cocoa">cocoa</span> cultivation records, scientists discovered that wild cocoa trees originated in the <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">Amazon</span> basin. Traditional societies did not eat solid chocolate; instead, they harvested <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="pods">pods</span> strictly for liquid froth during sacred weddings. By the 17th century, European explorers brought beans to Spain, turning it into a <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">luxury drink</span> affordable only to kings.`,
    questions: [
      {
        id: "r4-q1",
        text: "Which of the following is true about early cocoa usage?",
        type: "mcq",
        options: [
          "A) It was processed into solid chocolate bars immediately",
          "B) It was consumed as a ceremonial beverage by traditional societies",
          "C) It was discovered by European kings in the Amazon valley first"
        ],
        correctAnswer: "B) It was consumed as a ceremonial beverage by traditional societies",
        examinerTip: "Đoạn văn bảo họ không ăn sô cô la cứng (did not eat solid chocolate) mà dùng quả làm nước bọt bọt (liquid froth) cho lễ cưới thiêng liêng. Rõ ràng là thức uống nghi lễ!"
      }
    ]
  },
  {
    id: "ielts-r5",
    title: "URBAN SPRAWL & GREEN SPACES",
    arena: "architect",
    chapter: "Reading Passage 2",
    instruction: "Thu dọn bạt ngàn từ vựng đô thị hóa. Nối Heading thích hợp nhất phản ánh xu xướng vùng đệm xanh lá.",
    audioDescription: "ALPHA-WAVE BRAIN FEED: Giải tỏa căng thẳng xoa dịu stress.",
    passage: `Unregulated municipal expansion, commonly known as <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="sprawl">urban sprawl</span>, consumes forests and destroys indigenous bird habits. Modern landscape architects argue that incorporating <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">green belts</span> - buffer circles of trees and grass around satellite towns - is the most viable strategy. These designated reserves restrict sprawl while giving teenagers <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">recreational gardens</span> to reduce stress and reconnect with local nature.`,
    questions: [
      {
        id: "r5-q1",
        text: "Heading phù hợp nhất đại diện cho giải pháp kiềm tỏa sự lan rộng ngoại ô trong đoạn văn này:",
        type: "matching",
        options: [
          "A) Sự bùng nổ của các tòa nhà cao tầng trong thành phố",
          "B) Vành đai xanh bảo tồn thiên nhiên và kiểm soát bành trướng đô thị",
          "C) Sự phản đối của cư dân đối với phí môi trường"
        ],
        correctAnswer: "B) Vành đai xanh bảo tồn thiên nhiên và kiểm soát bành trướng đô thị",
        examinerTip: "Vành đai xanh (green belts) được nhắc đến như là mỏ neo giải pháp (viable strategy) để hạn chế bộc phát đô thị!"
      }
    ]
  },
  {
    id: "ielts-r6",
    title: "THE EVOLUTION OF HUMAN LANGUAGE",
    arena: "judge",
    chapter: "Reading Passage 3",
    instruction: "Phân tích giả thuyết hệ thống ký hiệu âm thanh nguyên thủy của tổ tiên chúng ta. Giải mã True False Not Given.",
    audioDescription: "CHẾ ĐỘ SÓNG PHẲNG: Lưới bám chữ của mắt sẵn sàng phòng vệ bẫy.",
    passage: `While some archaeologists believe symbolic language emerged <span class="visual-anchor bg-cyan-500/20 text-cyan-305 font-bold px-1 rounded">100,000 years ago</span>, others advocate a much later explosion linked to genetic mutation. Geneticist FOXP2 analysis confirms mutated structures helped <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">Homo sapiens</span> develop fine vocal control. However, there is <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">no direct fossil evidence</span> showing whether Neanderthals spoke using comparable syntactical complexity.`,
    questions: [
      {
        id: "r6-q1",
        text: "There is clear fossil proof indicating that Neanderthals communicated with advanced syntax.",
        type: "tfng",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctAnswer: "FALSE",
        examinerTip: "Bẫy đối kháng! Đề bài bảo 'clear fossil proof' (có chứng cứ hóa thạch rõ ràng), nhưng bài đọc tuyên bố 'no direct fossil evidence' (không có chứng cứ hóa thạch trực tiếp). Mâu thuẫn rõ ràng nên chọn FALSE!"
      }
    ]
  },
  {
    id: "ielts-r7",
    title: "HOW TEENAGERS DEVELOP RESILIENCE",
    arena: "judge",
    chapter: "Reading Passage 1",
    instruction: "Chương trình nâng đỡ sức khỏe tinh thần tuổi teen. Nghiên cứu phương thức rèn luyện tâm lý vượt qua trở ngại học tập vững vàng.",
    audioDescription: "GENTLE SOUNDPAD: Đồng hành tiếp sức an oai tinh thần cho Giang yêu.",
    passage: `Adolescent cognitive psychologists stress that psychological <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="resilience">resilience</span> is not a congenital fixed trait, but an acquired armor that can be trained. Teenagers who master <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">emotional regulation</span> can bounce back from academic setbacks quickly. When schools replace harsh ranking systems with positive, task-based <span class="visual-anchor bg-cyan-500/20 text-cyan-305 font-bold px-1 rounded">confidence feedback</span>, students view challenges as levels in an adventure game rather than critical judgments.`,
    questions: [
      {
        id: "r7-q1",
        text: "According to the passage, psychological resilience:",
        type: "mcq",
        options: [
          "A) Is present at birth and cannot be modified throughout adolescence",
          "B) Can be cultivated and improved through proper cognitive training",
          "C) Depends entirely on obtaining excellent academic ranking positions"
        ],
        correctAnswer: "B) Can be cultivated and improved through proper cognitive training",
        examinerTip: "Bài đọc nói rõ sức bật tinh thần 'is not a congenital fixed trait, but an acquired armor that can be trained' (không phải bẩm sinh cố định mà có thể được rèn luyện học hỏi)."
      },
      {
        id: "r7-q2",
        text: "True / False: Replacing harsh grading systems with confidence feedback negatively affects adolescent learning.",
        type: "tfng",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctAnswer: "FALSE",
        examinerTip: "Đoạn văn ghi nhận việc này giúp học sinh xem thách thức như màn game tiến lên chứ không phải phán xét tiêu cực (view challenges as levels in a game rather than judgments), nghĩa là có lợi ích tích cực!"
      }
    ]
  },
  {
    id: "ielts-r8",
    title: "RESTORING CORAL REEFS BY SOUND",
    arena: "architect",
    chapter: "Reading Passage 2",
    instruction: "Tác động bất ngờ của âm học trong bảo tồn đại dương. Chọn Heading bộc lộ bí mật của các bài ca san hô.",
    audioDescription: "OCEAN SOUNDPAD SYNC: Kết hợp tiếng sóng vỗ giữ bình yên nhịp thở.",
    passage: `Bleached oceanic reefs appear silently ghost-like, discouraging juvenile larvae from settling down. Marine biologists built underwater speakers broadcasting <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded" data-word="acoustic">acoustic playbacks</span> of healthy, crackling reefs. Surprisingly, this acoustic stimulation attracted <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">double the quantity</span> of fish larvae compared to silent fields, restoring crucial bio-dynamic layers within mere months.`,
    questions: [
      {
        id: "r8-q1",
        text: "Heading mang linh hồn của đoạn văn mô tả ứng dụng thực tiễn của nghiên cứu này:",
        type: "matching",
        options: [
          "A) Thiệt hại tài chính khổng lồ từ việc tẩy trắng rạn san hô",
          "B) Sử dụng âm thanh giả lập hệ sinh thái khỏe mạnh để mời gọi san hô và cá hồi sinh",
          "C) Bản đồ di cư phức tạp của các loài cá voi lưng gù học thuật"
        ],
        correctAnswer: "B) Sử dụng âm thanh giả lập hệ sinh thái khỏe mạnh để mời gọi san hô và cá hồi sinh",
        examinerTip: "Âm thanh giả lập rạn san hô khỏe mạnh thu hút gấp đôi lượng cá con tìm về làm tổ!"
      }
    ]
  },
  {
    id: "ielts-r9",
    title: "THE HISTORY OF CLOCKS & TIMEKEEPING",
    arena: "judge",
    chapter: "Reading Passage 1",
    instruction: "Theo dấu dòng thời gian cơ khí thế giới cổ đại. Trả lời câu hỏi điền từ khuyết ngắn mỏ neo.",
    audioDescription: "METRONOME FOCUS SYNC: Duy trì độ nhịp nhàng của luồng tư duy.",
    passage: `In medieval Europe, the first mechanical clocks lacked hand indicators altogether; they were designed simply to ring a <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">bell</span> at regular intervals to assemble monks for prayers. By 1656, Christiaan Huygens invented the <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">pendulum</span>, reducing daily errors from 15 minutes to under <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">15 seconds</span>, sparked a revolution in naval physics navigation.`,
    questions: [
      {
        id: "r9-q1",
        text: "Medieval mechanical clocks did not have hand indicators and only rang a _______ to call people.",
        type: "input",
        correctAnswer: "bell",
        examinerTip: "Từ khóa cần điền chính xác là danh từ 'bell' quả chuông phòng máy."
      },
      {
        id: "r9-q2",
        text: "Huygens' model managed to reduce the timing error margin to under 15 _______.",
        type: "input",
        correctAnswer: "seconds",
        examinerTip: "Đáp án là 'seconds' (giây) phản ánh tính chính xác đột phá của con lắc."
      }
    ]
  },
  {
    id: "ielts-r10",
    title: "ARTIFICIAL INTEGRITY IN EDUCATION",
    arena: "architect",
    chapter: "Reading Passage 3",
    instruction: "Khía cạnh giáo dục học thuật thời đại công nghệ. Đối chiếu ý đồ cốt lõi của việc tích hợp AI hỗ trợ người học thích nghi nhanh.",
    audioDescription: "INTERACTIVE COMPANION PROTOCOL: Giang đang đồng hành cùng AI thông minh.",
    passage: `Rather than banning generative systems, modern schools in Finland integrate prompt engineering directly into curriculum designs. Educators argue that utilizing <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">AI assistants</span> as custom-made <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded">cognitive sparing partners</span> allows pupils to cultivate deep critical thinking. This transition shifts the teacher's burden from primary knowledge delivery to pastoral guidance and psychological counseling.`,
    questions: [
      {
        id: "r10-q1",
        text: "Linh hồn khái quát đúng tư duy dạy học số hóa mới nhất ở Thụy Điển/Phần Lan:",
        type: "matching",
        options: [
          "A) Cấm học sinh sử dụng mọi kỹ thuật tính toán tự động",
          "B) Chuyển hóa AI thành đối tác tư duy và chuyển mục tiêu giảng dạy sang dẫn dắt tâm lý",
          "C) Thay thế hoàn toàn người thầy giáo bằng robot mô phỏng"
        ],
        correctAnswer: "B) Chuyển hóa AI thành đối tác tư duy và chuyển mục tiêu giảng dạy sang dẫn dắt tâm lý",
        examinerTip: "Thay vì cấm phát sinh (banning), họ tích hợp làm trợ thủ đối tác nhận thức giúp người thầy tập trung hỗ trợ tâm lý hướng nghiệp học sinh!"
      }
    ]
  },

  // --- LISTENING QUESTS (10 items) ---
  {
    id: "ielts11-l1",
    title: "HIRING A PUBLIC VILLAGE ROOM",
    arena: "sniper",
    chapter: "Listening Section 1",
    instruction: "BẮN TỈA TỪ KHÓA! Quét âm học thần tốc, hoàn thành ghi chú siêu vi mô này chỉ bằng cách gõ 1 từ hoặc 1 số duy nhất!",
    audioDescription: "ACTIVATED: LOFI FOCUS BEATS giữ bọc dopamine Giang luôn rực cháy.",
    passage: `OFFICIAL: Let me just see... Yes, we have both rooms available that evening. There's our Main Hall - that's got seating for <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">200</span> people. Or there's the <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">Charlton</span> Room - C-H-A-R-L-T-O-N representing up to <span class="visual-anchor bg-cyan-500/25 text-cyan-200 font-bold px-1">100</span> seats. So for Saturday evening that would be <span class="text-amber-400 font-bold">£115</span>, and we insist that the deposit of £250 is paid in <span class="text-cyan-400 font-bold">cash</span>.`,
    questions: [
      {
        id: "l1-q1",
        text: "- Option 2: The  _______  Room - seats 100",
        type: "input",
        correctAnswer: "Charlton",
        examinerTip: "Gõ đúng Charlton (nhớ viết hoa chữ cái đầu nếu là Danh từ riêng của phòng nhé Giang!)."
      },
      {
        id: "l1-q2",
        text: "- Cost of Main Hall for Saturday: £  _______",
        type: "input",
        correctAnswer: "115",
        examinerTip: "Con số £115 bắn tỉa cực sắc sảo!"
      },
      {
        id: "l1-q3",
        text: "- £250 deposit payment must be in  _______",
        type: "input",
        correctAnswer: "cash",
        examinerTip: "Đừng nhầm lẫn với credit card, thanh toán tiền mặt 'cash' mới là kẻ thù cần điền!"
      }
    ]
  },
  {
    id: "ielts-l2",
    title: "UNIVERSITY PRE-REGISTRATION FORM",
    arena: "sniper",
    chapter: "Listening Section 1",
    instruction: "Lắng nghe nhân viên tư vấn đăng ký phân hiệu Đại học quốc tế. Điều chỉnh tiêu cự tai nghe nạp chuẩn xác.",
    audioDescription: "ACTIVATED: Audio tracking hỗ trợ bẫy spelling.",
    passage: `ADVISOR: Perfect, I can secure your student card. First, your primary faculty is the School of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">Engineering</span>. I also need your flat address in Sydney; is it block <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">37B</span> on George Street? And do note, your primary advisor name is Professor <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">Hartley</span>.`,
    questions: [
      {
        id: "l2-q1",
        text: "- Student Faculty: School of _______",
        type: "input",
        correctAnswer: "Engineering",
        examinerTip: "Faculty chính là ngành học 'Engineering' khoa cơ khí kỹ thuật."
      },
      {
        id: "l2-q2",
        text: "- Flat housing location: Block _______ on George Street",
        type: "input",
        correctAnswer: "37B",
        examinerTip: "Tọa độ mỏ neo số '37B' cực gọn gàng."
      },
      {
        id: "l2-q3",
        text: "- Designated Academic Advisor: Professor _______",
        type: "input",
        correctAnswer: "Hartley",
        examinerTip: "Họ của giáo sư đánh vần H-A-R-T-L-E-Y."
      }
    ]
  },
  {
    id: "ielts-l3",
    title: "MUSEUM HIGHLIGHTS GUIDED TOUR",
    arena: "sniper",
    chapter: "Listening Section 2",
    instruction: "Theo chân hướng dẫn viên khảo sát vành đai sinh vật cổ đại tại sảnh trưng bày lịch sử tự nhiên.",
    audioDescription: "WALKING ACOUSTICS: mọc rễ sự tập trung vào luồng âm thanh chuyển động.",
    passage: `GUIDE: Moving on to our core showcase, the massive Tyrannosaurus skeleton was initially unearthed in <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">Canada</span> back in 1994. To protect the fragile bone structures, cameras with <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">flash</span> bulbs are strictly outlawed in this wing. For souvenirs, tourists can head down to the basement shop which closes at <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">5:30</span> PM sharp.`,
    questions: [
      {
        id: "l3-q1",
        text: "The fossil of the Tyrannosaurus was discovered in which country?",
        type: "mcq",
        options: ["A) USA", "B) Canada", "C) England"],
        correctAnswer: "B) Canada",
        examinerTip: "Độ chuẩn xác âm học nhấn mạnh địa điểm 'Canada'."
      },
      {
        id: "l3-q2",
        text: "Which of the following devices is strictly forbidden to use in the exhibition wing?",
        type: "mcq",
        options: ["A) Flash photography", "B) Video recording tripod", "C) Audio recording microphone"],
        correctAnswer: "A) Flash photography",
        examinerTip: "Từ khóa 'cameras with flash bulbs are strictly outlawed' đồng nghĩa tuyệt đối với việc cấm chụp ảnh có flash."
      }
    ]
  },
  {
    id: "ielts-l4",
    title: "LOCAL LUNCH DELIVERY PARTNERSHIP",
    arena: "sniper",
    chapter: "Listening Section 2",
    instruction: "Cuộc thảo luận thực phẩm hữu cơ giao tận bàn học của học sinh. Chắt chiu lọc thông tin số liệu.",
    audioDescription: "ADHD STEADY STATE PROTOCOL: Không mệt mỏi.",
    passage: `REPRESENTATIVE: We have designed customized lunchboxes for students. Subscriptions for our organic meal pack require a minimum contract of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">2 weeks</span>. Prices are held steady with daily boxes costing exactly <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">£8.50</span>. To cancel or adjust diet items, notify our kitchen manager via the portal before <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">Wednesday</span> each week.`,
    questions: [
      {
        id: "l4-q1",
        text: "- Minimum subscription duration cycle: _______ week(s)",
        type: "input",
        correctAnswer: "2",
        examinerTip: "Mỏ neo con số 2 đơn vị tuần (2 weeks)."
      },
      {
        id: "l4-q2",
        text: "- Cost per single daily organic lunchbox: £ _______",
        type: "input",
        correctAnswer: "8.50",
        examinerTip: "Chi phí chính xác là 8.50 bảng Anh."
      },
      {
        id: "l4-q3",
        text: "- Modification requests deadline day of the week: _______",
        type: "input",
        correctAnswer: "Wednesday",
        examinerTip: "Thứ tư ('Wednesday') chính là hạn chót thay đổi thực đơn của con."
      }
    ]
  },
  {
    id: "ielts-l5",
    title: "OCEAN LIFE CONSERVATION WORKSHOP",
    arena: "sniper",
    chapter: "Listening Section 3",
    instruction: "Sinh viên báo cáo đề tài nghiên cứu mực ống khổng lồ vùng biển sâu sương mù ấm áp.",
    audioDescription: "DEEP PRESSURE BRACING: neo giữ nhịp đập tâm trí bơi giữa đại dương.",
    passage: `STUDENT: Professor, for our marine report, our team focused on tracking oceanic deep-sea <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">squid</span> species. Our primary research tool was an automated aquatic <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">submarine</span> drone. The key barrier we encountered was the battery cold drain, restricted drone runtimes beneath <span class="visual-anchor bg-cyan-500/20 text-cyan-305 font-bold px-1">3,000 meters</span>.`,
    questions: [
      {
        id: "l5-q1",
        text: "- The group targeted their investigation on deep-sea: _______",
        type: "input",
        correctAnswer: "squid",
        examinerTip: "Sinh vật được nhắc đến chính xác là loài mực ống 'squid'."
      },
      {
        id: "l5-q2",
        text: "- Automated investigation device employed: aquatic _______ drone",
        type: "input",
        correctAnswer: "submarine",
        examinerTip: "Thiết bị là tàu ngầm tự động 'submarine'."
      },
      {
        id: "l5-q3",
        text: "- Runtimes were severely reduced at depths below _______ meters",
        type: "input",
        correctAnswer: "3,000",
        examinerTip: "Tầm sâu ảnh hưởng dung lượng pin mỏ neo ở 3,000 mét."
      }
    ]
  },
  {
    id: "ielts-l6",
    title: "BIOMETRIC PASSWORDS IN MODERN BANKING",
    arena: "sniper",
    chapter: "Listening Section 4",
    instruction: "Bài giảng học thuật bảo mật sinh trắc học công nghệ số của giáo gư khoa máy tính.",
    audioDescription: "SECURE CIPHER CORE: Tiếng gõ phím nhẹ nhàng hỗ trợ nhịp tập trung.",
    passage: `LECTURER: Today, traditional text passwords are being replaced by adaptive consumer security systems. Financial terminals rely closely on <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">fingerprint</span> scanners as their primary gatekeeper. A secondary layer analyzes human <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">voice</span> frequency patterns to stop replay hacker attacks. Many researchers express worries about user privacy, stating that biological data storage breaches are <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">permanent</span> since you cannot reset your biological body features!`,
    questions: [
      {
        id: "l6-q1",
        text: "The primary biometric credential used at financial terminals is: _______",
        type: "input",
        correctAnswer: "fingerprint",
        examinerTip: "Quét dấu vân tay 'fingerprint' là lá chắn bảo mật thứ nhất."
      },
      {
        id: "l6-q2",
        text: "The secondary verification tier evaluates of the user's biological: _______",
        type: "input",
        correctAnswer: "voice",
        examinerTip: "Lớp bảo mật tiếp theo là phân tích tần số giọng nói 'voice' chống phát lại ghi âm."
      },
      {
        id: "l6-q3",
        text: "The main risk is that biological identity breaches are completely: _______",
        type: "input",
        correctAnswer: "permanent",
        examinerTip: "Không giống mật khẩu có thể đổi, lộ mống mắt vân tay là mối họa vĩnh viễn 'permanent'."
      }
    ]
  },
  {
    id: "ielts-l7",
    title: "BICYCLE RENTAL MEMBERSHIP SYSTEM",
    arena: "sniper",
    chapter: "Listening Section 1",
    instruction: "Đăng ký thẻ thành viên thuê xe đạp xanh bảo vệ môi trường thành phố.",
    audioDescription: "GREEN BIKE AUDIO: Tiếng xích xe lướt êm xua tan mệt mỏi xao nhãng.",
    passage: `CLERK: Excellent decision. Our seasonal bicycle membership package costs a flat rate of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">£55</span> for students. If you lose your keys, a lock replacement fine is set at <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">£12</span>. Also, we offer complimentary safety <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">helmets</span> which you must return to any central rack at nighttime.`,
    questions: [
      {
        id: "l7-q1",
        text: "- Flat student rate for seasonal package: £ _______",
        type: "input",
        correctAnswer: "55",
        examinerTip: "Số tiền phí trọn gói ưu đãi giảm giá là 55 bảng Anh."
      },
      {
        id: "l7-q2",
        text: "- Fine penalty fee for lost lock keys: £ _______",
        type: "input",
        correctAnswer: "12",
        examinerTip: "Phạt mất khóa xe mỏ neo số 12 (£12)."
      },
      {
        id: "l7-q3",
        text: "- Rental station offers free-of-charge safety _______",
        type: "input",
        correctAnswer: "helmets",
        examinerTip: "Mũ bảo hiểm an toàn 'helmets' được tặng kèm miễn phí cho chặng đạp xe dài hơi."
      }
    ]
  },
  {
    id: "ielts-l8",
    title: "GREENLAND GLACIER RESEARCH FELLOWSHIP",
    arena: "sniper",
    chapter: "Listening Section 3",
    instruction: "Buổi họp bàn thảo về dự án đo đạc tốc độ tan rã sông băng tại thung lũng lạnh tuyết trắng.",
    audioDescription: "GLACIER WIND CHIME: Tiếng chuông gió lạnh trong lành khơi thông bế tắc suy nghĩ.",
    passage: `SUPERVISOR: Welcome aboard. We will organize your scientific deployment to Greenland next <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">January</span>. To accurately scale thermal melting, scientists will plant sensory <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">lasers</span> along the glacial crevice walls. Always wear insulated safety suits because the field team operates at heights of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">4,200</span> meters above sea level.`,
    questions: [
      {
        id: "l8-q1",
        text: "The scientific team's deployment schedule is confirmed for which month?",
        type: "mcq",
        options: ["A) January", "B) June", "C) September"],
        correctAnswer: "A) January",
        examinerTip: "Họ sẽ khởi hành tiến vào vùng cực lạnh vào tháng Một ('January')."
      },
      {
        id: "l8-q2",
        text: "To monitor dynamic thermal melting, the researchers plan to use:",
        type: "mcq",
        options: ["A) Satellite photos", "B) Sensor lasers", "C) Traditional rulers"],
        correctAnswer: "B) Sensor lasers",
        examinerTip: "Bài đọc ghi nhận thiết bị kỹ thuật cao 'lasers' cắm vào các vách nứt sông băng."
      }
    ]
  },
  {
    id: "ielts-l9",
    title: "HISTORY OF PERSPECTIVE IN ART",
    arena: "sniper",
    chapter: "Listening Section 4",
    instruction: "Học trình lịch sử mỹ thuật của các trường phong cách Phục hưng tại Florence nước Ý.",
    audioDescription: "CLASSIC RENAISSANCE INSTRUMENTAL: Tiếng vĩ cầm dịu dàng khơi dậy tính nghệ thuật.",
    passage: `LECTURER: In the century leading to Florence's golden era, painters painted landscapes flatly in two dimensions. Filippo Brunelleschi introduced the mathematical system of <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1" data-word="perspective">perspective</span> around 1415. Artists placed a vanishing <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">point</span> on the skyline, drawing converges lines to generate perfect spatial depths on flat wood <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">canvases</span>.`,
    questions: [
      {
        id: "l9-q1",
        text: "Brunelleschi's mathematical breakthrough introduced the design rule of: _______",
        type: "input",
        correctAnswer: "perspective",
        examinerTip: "Kỹ thuật phối cảnh không gian ba chiều là 'perspective'."
      },
      {
        id: "l9-q2",
        text: "The convergence of guideline paths meets at a single vanishing: _______",
        type: "input",
        correctAnswer: "point",
        examinerTip: "Điểm biến mất hội tụ được định nghĩa là 'point' điểm vô cực."
      },
      {
        id: "l9-q3",
        text: "This innovation created illusions of three-dimensional depth on flat wood: _______",
        type: "input",
        correctAnswer: "canvases",
        examinerTip: "Khung tranh vẽ phẳng lì bằng gỗ gọi là 'canvases' vẽ phối cảnh."
      }
    ]
  },
  {
    id: "ielts-l10",
    title: "ADADOLESCENT ENGAGEMENT MODEL",
    arena: "sniper",
    chapter: "Listening Section 4",
    instruction: "Nổ hạt mầm cảm xúc bảo vệ tư duy. Bài thuyết trình của khoa Tâm lý học Nhận thức về động lực học tập siêu phàm.",
    audioDescription: "EMPATHETIC COMPANION PROTOCOL: Giang vượt qua xuất sắc rào cản tập trung.",
    passage: `RESEARCHER: To optimize teenager learning efficiency, we modeled physical engagement triggers. We found that the brain enters a sweet-spot flow state when task difficulty matches current student skills. This dopamine loop is strengthened by instantaneous <span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1">praise</span> rather than test ranking scores. Maintaining a strict respect of student <span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1">privacy</span> ensures a highly secure, safe environment, promoting emotional resilience and growth.`,
    questions: [
      {
        id: "l10-q1",
        text: "The psychological sweet-spot flow state is triggered by immediate: _______",
        type: "input",
        correctAnswer: "praise",
        examinerTip: "Lòng khen ngợi ghi nhận tức thì 'praise' vượt trội hẳn điểm số áp lực!"
      },
      {
        id: "l10-q2",
        text: "A fundamental pillar that provides security for development is personal: _______",
        type: "input",
        correctAnswer: "privacy",
        examinerTip: "Sự tôn vinh quyền riêng tư bảo mật tuyệt đối 'privacy' là chìa khóa thấu cảm!"
      }
    ]
  }
];
