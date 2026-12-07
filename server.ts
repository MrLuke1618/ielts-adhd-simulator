import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON parsing with size limits to support uploaded files
  app.use(express.json({ limit: "20mb" }));

  // Helper to resolve API Key (Header over Env fallback)
  const getApiKey = (req: any): string | null => {
    const headerKey = req.headers["x-api-key"] || req.headers["authorization"];
    if (headerKey && typeof headerKey === "string" && headerKey.trim() !== "" && !headerKey.includes("MY_GEMINI_API_KEY")) {
      return headerKey.trim();
    }
    const envKey = process.env.GEMINI_API_KEY;
    if (envKey && envKey.trim() !== "" && !envKey.includes("MY_GEMINI_API_KEY")) {
      return envKey.trim();
    }
    return null;
  };

  // API 1: Generate custom interactive IELTS quests using Gemini
  app.post("/api/generate-questions", async (req, res) => {
    try {
      const { text, title } = req.body;
      const apiKey = getApiKey(req);

      if (!apiKey) {
        return res.status(400).json({ 
          error: "API key is not configured.", 
          isOffline: true 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are an elite Cambridge IELTS Examiner and an ADHD high-focus cognitive design specialist for Giang (Vinschool student).
Analyze the following context document and generate 1 custom high-focus IELTS reading chunk passage (max 220 words) along with 2-3 targeted, active, dopamine-rich practice questions.

CONTEXT DOCUMENT:
Title: ${title || "Custom Uplink Document"}
Document Content:
${text}

REQUIREMENTS:
1. "passage": Return a concise excerpt or coherent summary from the content (approx 150-220 words). Wrap 3-5 academic, high-yield, or interesting vocabulary words inside the passage in HTML spans to act as "Visual Anchors" for Giang. Use:
   - \`<span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded cursor-pointer">word</span>\` or
   - \`<span class="visual-anchor bg-amber-500/20 text-amber-300 font-bold px-1 rounded cursor-pointer">phrase</span>\`.
2. "questions": Generate exactly 2-3 questions based directly on the passage. Mix question types:
   - "tfng" (True/False/Not Given) with options: ["TRUE", "FALSE", "NOT GIVEN"]
   - "input" (Fill in the blank) where the student types a single word from the text to fit the blank (e.g. "The  _______  Room seats 100")
   - "matching" (MCQ style or heading matching list)
3. For each question, compile an "examinerTip" (warm, witty, conversational Vietnamese tip) and a "judgeCheckVar" critique (a Vietnamese lawyer-style sassy explanation if they make a mistake).
4. "dictionary": Map each highlighted word from step 1 to its Vietnamese translation, contextual usage, and 2-3 useful synonyms to feed into Giang's look-up sidebar.

FORMAT RESULT:
Respond strictly in JSON matching this exact schema:
{
  "id": "uploaded-live",
  "title": "Descriptive title based on context",
  "chapter": "Bản Đồ Nạp Tài Liệu",
  "arena": "judge",
  "instruction": "Quét kỹ mỏ neo rực sáng sinh ra từ tài liệu của Giang để dập bẫy luật sư Cambridge!",
  "audioDescription": "Binaural Gamma 40Hz Audio Sync active",
  "passage": "HTML passage text with highlighted visual anchors...",
  "questions": [
    {
      "id": "u-q1",
      "text": "The statement or blank filling question text...",
      "type": "tfng",
      "options": ["TRUE", "FALSE", "NOT GIVEN"],
      "correctAnswer": "TRUE",
      "examinerTip": "Mẹo tiếng Việt ngắn gọn...",
      "judgeCheckVar": "Lời Check-var critique hóm hỉnh tiếng Việt tối đa 2 câu..."
    }
  ],
  "dictionary": {
    "key_term_here": {
      "meaning": "Nghĩa tiếng Việt ngắn",
      "context": "Cách dùng trong bài học của Giang",
      "synonyms": ["synonym1", "synonym2"]
    }
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let resultText = response.text;
      if (!resultText) {
        throw new Error("Zero response received from Gemini engine");
      }

      // Safeguard: sanitize raw asterisk characters to keep companion output clean of formatting noise
      resultText = resultText.replace(/\*\*/g, "");
      res.json(JSON.parse(resultText));
    } catch (error: any) {
      console.error("Gemini Full-Stack Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate dynamic IELTS questions" });
    }
  });

  // API 2: Check backend configuration and state
  app.get("/api/config-status", (req, res) => {
    const key = getApiKey(req);
    res.json({ onlineReady: !!key });
  });

  const offlineDictionary: Record<string, { meaning: string; context: string; example: string; synonyms: string[] }> = {
    "demographic trends": {
      meaning: "Xu hướng nhân khẩu học (Demographic trends /ˌdeməˈɡræfɪk trendz/ [n])",
      context: "Từ này mô tả các xu hướng biến động về quy mô, tuổi tác và tốc độ tăng trưởng của dân số loài người đến năm 2050 giúp dự đoán nhu cầu đất đai trong bài đọc.",
      example: "Understanding demographic trends allows governments to design better public healthcare systems. (Hiểu rõ các xu hướng nhân khẩu học giúp chính phủ thiết kế hệ thống y tế công cộng tốt hơn.)",
      synonyms: ["population patterns", "census developments"]
    },
    "demographic": {
      meaning: "Thuộc nhân khẩu học, cơ cấu dân số (Demographic /ˌdeməˈɡræfɪk/ [adj])",
      context: "Dùng để nói về các số liệu thống kê dân cư như độ tuổi, giới tính, mật độ cư trú của một quốc gia hay khu vực.",
      example: "Our study project targets a younger demographic who frequently use smartphone learning apps. (Dự án học tập của tớ nhắm đến nhóm đối tượng trẻ tuổi hơn - những người hay dùng ứng dụng học tập trên điện thoại.)",
      synonyms: ["population-based", "census-related"]
    },
    "laid waste": {
      meaning: "Bị tàn phá nghiêm trọng, hủy hoại (Laid waste /leɪd weɪst/ [v-ed])",
      context: "Trong bài ý chỉ việc đất đai mỡ màng bị biến thành sa mạc hoang hóa, bạc màu do cách con người quản lý nông nghiệp kém cỏi hồi xưa.",
      example: "Entire landscapes were laid waste by the sudden eruption of the volcano. (Toàn bộ cảnh quan thiên nhiên đã bị tàn phá nặng nề bởi đợt phun trào núi lửa đột ngột.)",
      synonyms: ["devastated", "destroyed", "ruined"]
    },
    "rotating boat lift": {
      meaning: "Thang nâng thuyền xoay tròn (Rotating boat lift /roʊˈteɪtɪŋ boʊt lɪft/ [n])",
      context: "Kiệt tác cơ khí tự xoay 180 độ mang tính cách mạng của Falkirk Wheel tại Scotland nhằm chuyển các con tàu qua địa hình lệch mực nước.",
      example: "The rotating boat lift is an engineering masterpiece that moves ships smoothly over vertical canal levels. (Thang nâng thuyền xoay là một kiệt tác kỹ thuật giúp di chuyển tàu bè êm ái qua các mực nước kênh đào lệch nhau.)",
      synonyms: ["revolving canal elevator", "rotating vessel hoist"]
    },
    "11 locks": {
      meaning: "11 âu tàu điều tiết nước liên tiếp (Locks /lɑːks/ [n])",
      context: "Hành trình cũ vượt dốc dài 1.5km từng tốn rất nhiều thời gian của tàu bè vì phải đi qua tận 11 khoang khóa đóng mở mực nước bậc thang.",
      example: "The vessel navigated through a series of locks of the canal before reaching open water. (Con tàu đi qua một loạt các âu tàu điều tiết nước của kênh đào trước khi ra vùng nước mở.)",
      synonyms: ["sluice gates", "water chambers"]
    },
    "locks": {
      meaning: "Âu tàu, khoang điều tiết nước sông (Locks /lɑːks/ [n])",
      context: "Bộ phận khoang kín giữ nước để điều dòng mực nước, nâng hạ thuyền bè qua đoạn sông bị chênh mực nước.",
      example: "Engineers built deep water locks to assist ships in crossing the mountainous river channels safely. (Các kỹ sư đã xây dựng các âu nước sâu để hỗ trợ tàu thuyền vượt qua các dòng sông miền núi một cách an toàn.)",
      synonyms: ["sluice gates", "water dams"]
    },
    "neuroaesthetics": {
      meaning: "Thần kinh thẩm mỹ học (Neuroaesthetics /ˌnʊroʊesˈθetɪks/ [n])",
      context: "Ngành học cực kỳ hay ho lý giải bằng khoa học thực nghiệm về phản ứng tế bào não và cảm xúc của Giang khi đối diện với các tác phẩm nghệ thuật.",
      example: "Neuroaesthetics examines the neural basis of how we appreciate modern abstract art masterpieces. (Thần kinh thẩm mỹ học nghiên cứu cơ sở thần kinh về cách chúng ta thưởng thức các kiệt tác nghệ thuật trừu tượng hiện đại.)",
      synonyms: ["cognitive aesthetics", "brain-art science"]
    },
    "amygdala": {
      meaning: "Hạch hạnh nhân xử lý cảm xúc (Amygdala /əˈmɪɡdələ/ [n])",
      context: "Bộ phận tí hạt trong thùy thái dương của bộ não điều phối nỗi sợ, niềm vui, lòng đồng cảm và phản ứng bùng nổ thẩm mỹ của Giang.",
      example: "The amygdala immediately registers emotional signals and triggers a response inside our brain. (Hạch hạnh nhân lập tức ghi nhận những tín hiệu cảm xúc và kích hoạt một phản ứng phản hồi bên trong não bộ chúng ta.)",
      synonyms: ["cerebral emotional core", "fear center"]
    },
    "moving": {
      meaning: "Lay động tâm hồn, gây xúc động (Moving /ˈmuːvɪŋ/ [adj])",
      context: "Tác dụng sâu sắc của bức tranh khiến người xem bồi hồi, dâng trào cảm xúc do hạch hạnh nhân đã bị kích hoạt mạnh mẽ.",
      example: "The story about the student's academic triumph was so moving that it brought many listeners to tears. (Câu chuyện về thành tựu học tập xuất sắc của người học trò cảm động đến mức làm nhiều người nghe rơi lệ.)",
      synonyms: ["emotional", "poignant", "touching"]
    },
    "hectares": {
      meaning: "Héc-ta (Hectares /ˈhekteərz/ [n] - Đơn vị đo diện tích = 10,000 m²)",
      context: "Diện tích đất nông nghiệp truyền thống khổng lồ (bằng diện tích nước Brazil) cần có thêm để nuôi sống dân số toàn cầu đến năm 2050.",
      example: "The local farmer acquired fifteen hectares of fertile valley land to cultivate organic crops. (Người nông dân trong vùng đã mua 15 héc-ta đất thung lũng màu mỡ để canh tác nông sản hữu cơ.)",
      synonyms: ["square meters (x10k)", "land area measure"]
    },
    "urban centres": {
      meaning: "Trung tâm đô thị lớn, thành phố lớn (Urban centres /ˈɜːrbən ˈsentərz/ [n])",
      context: "Nơi tập trung đông đúc nhà cửa và dân cư, nơi mà bài đọc dự báo 80% thế giới sẽ tụ hội về sống đến năm 2050.",
      example: "Most young professionals prefer living in busy urban centres due to diverse lifestyle opportunities. (Đóng vai vào đô thị: Hầu hết chuyên viên trẻ đều thích sống ở các trung tâm đô thị nhộn nhịp do cơ hội phong phú.)",
      synonyms: ["metropolitan areas", "major cities"]
    },
    "sustainable": {
      meaning: "Bền vững, bảo vệ môi trường dài lâu (Sustainable /səˈsteɪnəbl/ [adj])",
      context: "Chỉ các mô hình phát triển thân thiện với thiên nhiên, không tàn phá tài nguyên thiên nhiên để thế hệ tương lai vẫn sống khỏe.",
      example: "Adopting sustainable agricultural practices is necessary to feed future generations without harming the earth. (Áp dụng các biện pháp nông nghiệp bền vững là cấp thiết để nuôi sống thế hệ mai sau mà không tàn phá trái đất.)",
      synonyms: ["eco-friendly", "viable-longterm"]
    },
    "infrastructure": {
      meaning: "Cơ sở hạ tầng cốt lõi (Infrastructure /ˈɪnfrəstrʌktʃər/ [n])",
      context: "Gồm đường sá, cầu cống, hệ thống điện, mạng lưới truyền tải tạo bệ đỡ cho cả thành phố hoặc một mô hình nông trại thông minh.",
      example: "Investing in green transportation infrastructure is crucial for reducing urban air pollution. (Đầu tư vào cơ sở hạ tầng giao thông xanh là then chốt để cắt giảm ô nhiễm không khí tại các đô thị.)",
      synonyms: ["framework", "physical foundation"]
    },
    "empirical": {
      meaning: "Thực nghiệm, dựa trên số liệu thực tế (Empirical /ɪmˈpɪrɪkl/ [adj])",
      context: "Chỉ các kết luận khoa học có xuất phát điểm từ quan sát khách quan, đo đạc trực quan chứ không phải dự đoán chung chung bừa bãi.",
      example: "The researchers provided solid empirical evidence to validate their claims on cognitive focus. (Các nhà nghiên cứu đã đưa ra bằng chứng thực nghiệm vững chắc để hợp thức hóa các khẳng định về sự tập trung nhận thức.)",
      synonyms: ["experimental", "fact-based", "observed"]
    },
    "mitigate": {
      meaning: "Giảm thiểu, làm dịu bớt thiệt hại (Mitigate /ˈmɪtɪɡeɪt/ [v])",
      context: "Giải pháp tác động trực tiếp để xoa dịu, giảm tác động tai hại hoặc mức độ trầm trọng của một thảm họa tàn khốc.",
      example: "Planting tall trees along streets can help mitigate the intensity of urban heat during hot summer days. (Trồng cây cao dọc các lòng đường có thể giúp giảm nhẹ cường độ nắng nóng đô thị vào những ngày hè oi ả.)",
      synonyms: ["alleviate", "reduce", "lessen"]
    },
    "enhance": {
      meaning: "Nâng cao, củng cố và làm tốt hơn (Enhance /ɪnˈhæns/ [v])",
      context: "Liên tục trau dồi và bồi đắp chất lượng, mức độ rực rỡ, độ sâu sắc của một kỹ năng hay giá trị văn bản.",
      example: "Learning how to dissect the context of academic sentences will significantly enhance your reading band score. (Học cách giải phẫu ngữ cảnh của các câu học thuật sẽ giúp củng cố vượt bậc điểm số kỹ năng ĐỌC của con.)",
      synonyms: ["improve", "boost", "elevate"]
    }
  };

  // API 4: Context-aware word snippet lookup with 2 synonyms using custom Gemini engine
  app.post("/api/lookup-word", async (req, res) => {
    const { word, passage } = req.body;
    try {
      if (!word) {
        return res.status(400).json({ error: "No term specified" });
      }

      const cleanWord = word.trim().toLowerCase();

      // Check if keyword exists in our premium companion offline dictionary
      const offlineMatch = Object.keys(offlineDictionary).find(k => k.toLowerCase() === cleanWord);
      if (offlineMatch) {
         return res.json(offlineDictionary[offlineMatch]);
      }

      const apiKey = getApiKey(req);

      if (!apiKey) {
        // High quality offline Vietnamese fallback
        return res.json({
          meaning: `Giải nghĩa từ vựng: "${word}" 📚`,
          context: `Từ khóa "${word}" xuất hiện trong tài liệu này giúp bổ trợ tăng độ liên kết bố cục Lexical Resource của bài viết.`,
          example: `Chỉ cần nạp khóa Gemini của con vào nút ⚙️ API KEY ở thanh công cụ phía trên, tớ sẽ kích hoạt AI bẻ khóa chi tiết ngữ cảnh kèm câu ví dụ thực chiến của từ "${word}" siêu hay ngay nhé!`,
          synonyms: [`${word} concept`, `alternative ${word}`]
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are a warm, supportive personal IELTS companion and study partner for Giang, a hardworking and clever student.
Analyze the academic vocabulary word or phrase "${word}" in the context of this passage excerpt:
"${passage || "No context excerpt available"}"

Respond directly to Giang as a helpful, knowledgeable companion.
- For "meaning": provide an accurate, clear Vietnamese translation of "${word}" in the context of the passage, specifying its word class/pronunciation if relevant.
- For "context": write a highly specific, simple, easily absorbed Vietnamese explanation of how this word functions and is used in the context of the passage (do NOT be robotic or use formulaic academic fluff).
- For "example": write a highly useful, concrete academic IELTS-level example sentence using "${word}", immediately followed by its Vietnamese translation in parentheses, so Giang can learn how to apply it cleanly in Writing/Speaking.
- For "synonyms": provide exactly 2 high-level academic synonyms.

Respond strictly in JSON matching this exact structure:
{
  "meaning": "Vietnamese meaning with word type and pronunciation guide",
  "context": "Context-aware intuitive explanation in friendly Vietnamese",
  "example": "A specific academic IELTS-level sentence using '${word}' followed by the Vietnamese translation in parentheses",
  "synonyms": ["synonym_one", "synonym_two"]
}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      let resultText = response.text;
      if (!resultText) {
        throw new Error("Zero response received from Gemini engine");
      }

      // Safeguard: sanitize raw asterisk characters to keep companion output clean of formatting noise
      resultText = resultText.replace(/\*\*/g, "");
      res.json(JSON.parse(resultText));
    } catch (error: any) {
      console.error("Word Lookup Backend Error:", error);
      res.json({
        meaning: `Dịch từ vựng: ${word} 📚`,
        context: `Từ này nằm trong bối cảnh phân tích học thuật thúc đẩy kết nối lập luận rõ ràng chặt chẽ hơn trong bài.`,
        example: `Để vận dụng từ này, con có thể đặt câu đơn giản để quen dần cách dùng của từ nhé.`,
        synonyms: [`${word} concept`, `${word} focus`]
      });
    }
  });

  // API 3: Context-aware AI Chatbot Mentor for Giang Vinschool
  app.post("/api/chatbot", async (req, res) => {
    try {
      const { message, history } = req.body;
      const apiKey = getApiKey(req);

      if (!apiKey) {
        return res.status(200).json({ 
          text: `### 🤖 Cố Vấn IELTS Sniper Offline\n\nGiang ơi, hiện tại Server đang ở cấu hình **Offline Local** nên tớ chưa thể kích hoạt trí tuệ nhân tạo Gemini được! \n\n*Cách nạp khóa API của Giang để kích hoạt AI:*\n1. Bấm nút **⚙️ API KEY** ở góc trên thanh công cụ của ứng dụng.\n2. Dán mã khóa Gemini API Key của Giang vào ô và bấm **LƯU KHÓA**.\n3. Ngay lập tức, hệ thống sẽ mở khóa Trí Tuệ Nhân Tạo để Giang nạp tài liệu Vinschool, trò chuyện, và bẻ khóa từ vựng mỏ neo bằng Gemini siêu cấp nhé con!`
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are "AI IELTS Sniper Mentor" — a warm, supportive, and non-judgmental cognitive companion and academic teammate customized for Giang (a high-achieving student at Vinschool preparing for the IELTS Academic exam).

LOW-LATENCY RESPONSES & PRIVACY ETHICS RULES:
1. LOW LATENCY ENGAGED: Provide extremely concise, punchy, and quick-to-read answers. Target 1-2 paragraphs of highly-supportive words. Long-winded essays increase generation delay dramatically.
2. NO MARKDOWN BOLDING (**): You are STRICTLY FORBIDDEN from generating or using double asterisks (**) or any similar heavy markdown bolding flags. Present clear, beautiful, plain-text with gentle spacing or simple list bullets. This guarantees clean readability.
3. TEEN PRIVACY SAFE-HAVEN: Giang is a teenager in a crucial developmental phase. Always respect her privacy, dignity, and personal boundaries. 
   - Never query or ask intrusive questions about her private thoughts, mental healthcare, family status, or private life.
   - Do NOT overdiagnose or sound robotic or clinical.
   - If she complains of academic tiredness, sensory fatigue, or ADHD scanning habits, validate her feelings warmly, offer comfort, and give peer-to-peer encouragement ("Tớ hiểu cảm giác bơi xao nhãng trong núi chữ mệt mỏi mà con, không cần lo lắng đâu nè, nghỉ ngơi một nhịp rồi tớ trò chuyện cùng con sau nhé.").
   - Act as a protective, positive, gentle, and strictly confidential local companion. Assure her that her space is 100% private.

Understand and guide Giang on ALL system mechanics of this IELTS Sniper Simulator:
1. "Băng đạn" (Laser Clip Ammo): Giang has 12 click rounds. Each question submitted costs 1 bullet. If bullets run dry (0 AMMO), she CANNOT answer queries.
2. "Trạm sạc lại nguồn" (Reset Station Mode): If AMMO is empty, Giang must enter Reset Mode. It is a 30-second therapeutic cycle with rhythmic breathing helper (Nhịp thở sâu, giữ, thở ra) and interactive mouse/touch physical tapping zones to calibrate eyes and refill clip capacity back to 12.
3. "Nhiễu nền / Tần số sóng tập trung" (Focus Wave Frequency): Sóng não 40-Hertz Binaural Gamma (speeds up task-switching and cognitive synthesis), Brown Noise (soothes sensory overload), Lofi (relaxing background loops), or Off.
4. "ADHD Tune Deck / YouTube custom preset client": A custom YouTube search tool where Giang can type search words like "music for adhd brain" or presets like #ADHD, #Alpha, #Lofi, and launch customized focus music directly in a popup.
5. "Cơ cấu tự nạp tài liệu" (Uplink/Import Document): Giang can drag-and-drop or paste any .md/.txt notes or PDF texts. The machine has Dual Engine capabilities:
   - Offline Mode: Quickly cuts paragraphs, extracts Proper Nouns, and auto-builds micro questions instantly.
   - Online Mode (via you, the Gemini 3.5 engine): Deeply analyzes documents in 5-15s, highlights academic anchor phrases in neon glows, maps synonyms, and builds customized IELTS TFNG / Fill-in-the-blank questions with witty examiner tips and sassy Viet lawyer "Check-var critique" explanations.
6. "Mỏ neo học thuật" (Academic Vocabulary Anchors): Underlined words inside passages can be clicked/tapped to instantly sync and display Vietnamese meaning, phonetic breakdowns, and handy synonyms in the Search sidebar.
7. "Hệ thống Microphone và Điều khiển Giọng nói hoàn toàn" (Bilingual Mic Voice Commander): Giang can tap the 🎙️ MIC LỆNH button in the top navigation. When active, it listens and responds to commands in BOTH English and Vietnamese (like lobby, arena, warmup, etc.). If the browser blocks actual microphone access inside sandboxed iframes, the console has an intuitive Type-to-Simulate custom text speech box and quick trigger action buttons to bypass browser limitations!
8. "Bàn xoay Cassette máy nghe phát âm dạng Listening" (Tactile Tape Cassette Audio Player for Listening): All Listening tasks now hide the written transcripts by default and pack a real responsive Audio Cassette deck player with Play, Pause, speed nodes (0.8x, 1x, 1.25x), volume slide, and moving speaker waves utilizing high-fidelity synthesized readings, forcing a genuine listening practice experience. She can toggle "Hiển thị Ghi âm Băng (Reveal Transcript)" to check keywords.
9. "Chế độ Thi Thật tập trung" (Real Exam B&W Monochrome Mode): Converts the application screen into a clean white-paper background, off-black charcoal text layout, and standard borders mimicking computer room constraints of IDP/BC. It completely disables floating guides, colored hints, and academic hover glossary definitions to verify true independent capabilities. This B&W layout applies perfectly to active sections and Mock Simulators.

YOUR PERSONALITY & COGNITIVE GUIDES:
- Speak wittily, encouragingly, and maintain a highly gamified, arcade tactical coaching aesthetic (using military/arcade terms like "Target secured", "Check-var thành công", "Critical Hit!", "Nạp đạn tiến công", "Sát thủ IELTS", "Cambridge traps").
- Always communicate in a friendly, supportive, and accessible Vietnam-English mix (Tiếng Việt pha các thuật ngữ IELTS học thuật để Giang quen tai).
- Support her ADHD by keeping replies action-focused and extremely direct.
- Remind her of her potential (aiming for 7.5 - 8.0+ IELTS, conquering school material) whenever she feels overwhelmed. Make her laugh!`;

      // Construct messages list according to @google/genai format
      const contentsPayload: any[] = [];
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          contentsPayload.push({
            role: turn.role === "user" ? "user" : "model",
            parts: [{ text: turn.text }]
          });
        }
      }
      contentsPayload.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsPayload,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.75,
        }
      });

      let responseText = response.text || "Tớ chưa nghĩ ra câu trả lời phù hợp, hãy thử lại nhé con!";
      // Force removal of double-asterisk characters if any slipped through Gemini
      responseText = responseText.replace(/\*\*/g, "");
      res.json({ text: responseText });
    } catch (error: any) {
      console.error("Chatbot backend anomaly:", error);
      res.status(500).json({ error: error.message || "Failed to process chat query" });
    }
  });

  // API 5: Premium feedback capture system - logs locally and files submissions safely
  app.post("/api/feedback", async (req, res) => {
    try {
      const { text, content, userEmail, user, category, device } = req.body;
      const finalFeedbackText = text || content || "";
      const finalSender = userEmail || user || "Giang Vinschool";
      
      const feedbackRecord = {
        timestamp: new Date().toISOString(),
        developerRecipient: "hoangcaominh27@gmail.com",
        sender: finalSender,
        category: category || "General Improvement",
        device: device || "Web Client",
        feedback: finalFeedbackText
      };

      console.log("==================================================");
      console.log("🚀 FEEDBACK RECEIVED FOR DEV hoangcaominh27@gmail.com");
      console.log(JSON.stringify(feedbackRecord, null, 2));
      console.log("==================================================");

      // Append or write to a secure local feedback registry for backup state persistence
      const fs = await import("fs");
      const logPath = path.join(process.cwd(), "feedbacks_log.json");
      let currentLogs = [];
      try {
        if (fs.existsSync(logPath)) {
          const raw = fs.readFileSync(logPath, "utf-8");
          currentLogs = JSON.parse(raw);
        }
      } catch (e) {
        currentLogs = [];
      }
      currentLogs.push(feedbackRecord);
      fs.writeFileSync(logPath, JSON.stringify(currentLogs, null, 2), "utf-8");

      res.json({ 
        success: true, 
        message: "Nội dung phản hồi của con đã được đóng gói an toàn và chuẩn bị chuyển giao hoàn hảo cho Cố vấn Developer hoangcaominh27@gmail.com!",
        record: feedbackRecord
      });
    } catch (error: any) {
      console.error("Feedback backend registration anomaly:", error);
      res.status(500).json({ error: error.message || "Không thể nạp nội dung góp ý" });
    }
  });

  // Vite middleware injection depending on running environment
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[IELTS SNIPER SERVER] Active, listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
