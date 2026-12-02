// Lộ trình học dựa trên "Tổng hợp tài liệu học tập" của người học.
// Mỗi bước: việc làm trong app (link) + tài liệu tương ứng trong thư mục "Tài liệu học tập" trên máy.
window.ROADMAP = [
{stage:"Giai đoạn 1 – Cơ bản (0 → 450)",weeks:"Tuần 1–12",goal:"Nắm 12 thì, từ loại, câu cơ bản; 1.000 từ thông dụng; nghe hiểu câu ngắn.",steps:[
 {id:"r1",text:"Học 168 từ giao tiếp + từ thông dụng cấp Mất gốc (10 từ/ngày)",link:"#/vocab",book:"—"},
 {id:"r2",text:"Ngữ pháp bài 1–12 và 25–33 (to be, thì đơn, so sánh, câu hỏi...)",link:"#/grammar",book:"Tổng hợp ngữ pháp tiếng Anh (56 tr.) – phần 1, 2"},
 {id:"r3",text:"Hackers Start Reading – Tuần 1–2 (chủ ngữ, động từ, từ loại, giới từ, liên từ)",link:"#/grammar/g18",book:"Toeic Đề/Hackers TOEIC/Hackers TOEIC Reading.pdf (W1–W2)"},
 {id:"r4",text:"Nghe hội thoại cấp 1–2 + chép chính tả 10 câu/ngày",link:"#/listen",book:"ABC TOEIC LISTENING.pdf + Audio (Part 1–2)"},
 {id:"r5",text:"Shadowing 5 câu/ngày, đóng vai hội thoại",link:"#/speak",book:"Starter TOEIC – practice transcript"},
 {id:"r6",text:"Đọc 6 truyện song ngữ cấp 1–2",link:"#/books",book:"—"}]},
{stage:"Giai đoạn 2 – Nền tảng TOEIC (450 → 650)",weeks:"Tuần 13–24",goal:"Thuộc 600 từ TOEIC; ngữ pháp Part 5 trọng tâm; quen dạng đề Part 2–7.",steps:[
 {id:"r7",text:"600 Essential Words: 1 bài (12 từ)/ngày, 50 bài",link:"#/vocab",book:"Từ vựng/600 Words for TOEIC.pdf (bài 1–50)"},
 {id:"r8",text:"Ngữ pháp bài 13–18, 34–42, 51–61 (HTHT, bị động, điều kiện, mệnh đề quan hệ, to V/V-ing, collocation)",link:"#/grammar",book:"Ngữ pháp TOEIC – Thầy Tuấn (bài 1–26)"},
 {id:"r9",text:"Part 5: làm 10 câu/ngày trong mục Luyện đề",link:"#/toeic",book:"Luyện thi TOEIC cấp tốc Part 5 – Cô Mai Phương"},
 {id:"r10",text:"Part 2 + Part 3–4: luyện mỗi ngày 1 bài",link:"#/toeic",book:"Listening-Part1-2-3-4-TOEIC (english-test.net) – mp3 + đáp án"},
 {id:"r11",text:"Hackers Start Reading – Tuần 3–4 (bị động, điều kiện, to V, V-ing, phân từ, mệnh đề, so sánh, đảo ngữ)",link:"#/grammar",book:"Hackers TOEIC Reading.pdf (W3–W4)"},
 {id:"r12",text:"Viết: email, thông báo, thư (bài viết có đề) + ghép câu 10 câu/ngày",link:"#/write",book:"—"}]},
{stage:"Giai đoạn 3 – Tăng tốc (650 → 800)",weeks:"Tuần 25–36",goal:"Thuộc từ vựng Part 7; xử lý Part 6–7 nhanh; nghe Part 3–4 không cần lời.",steps:[
 {id:"r13",text:"Từ vựng Part 7 (900+ từ) và Oxford 3000 cấp TOEIC",link:"#/vocab",book:"tu_vung_toeic_part_7_version_full.pdf / 2000 từ vựng Part 7 – Cô Mai Phương"},
 {id:"r14",text:"Ngữ pháp bài 19–24, 43–50, 62–65 (đảo ngữ, giả định, rút gọn mệnh đề, chiến thuật Part 5–6)",link:"#/grammar",book:"Tomato TOEIC Compact Part 5&6 (các Lesson + 15 Actual Test)"},
 {id:"r15",text:"Part 6–7: 1 bài/ngày, đọc đoạn kép",link:"#/toeic",book:"Tomato TOEIC Compact Part 7"},
 {id:"r16",text:"Part 3–4: nghe không xem lời, sau đó mới xem script",link:"#/toeic",book:"Tomato Compact Part 3-4 (Test 1–5 + Audio)"},
 {id:"r17",text:"Nghe chép chính tả cấp 3–4 (giọng người thật)",link:"#/listen",book:"Hackers TOEIC Listening Audio"}]},
{stage:"Giai đoạn 4 – Về đích (800 → 900+)",weeks:"Tuần 37–48",goal:"Làm đề đủ 200 câu, bấm giờ 120 phút; sửa lỗi sai có hệ thống.",steps:[
 {id:"r18",text:"Thi thử mini trong app mỗi tuần (theo dõi điểm quy đổi)",link:"#/toeic",book:"—"},
 {id:"r19",text:"Làm đề đầy đủ 200 câu, 120 phút – 1 đề/tuần",link:"#/toeic",book:"6-de-thi-toeic-co-dap-an-chuan (Test 1–6)"},
 {id:"r20",text:"Ghi lại từ/ngữ pháp sai vào Trợ lý để được giải thích",link:"#/bot",book:"Giải thích ngữ pháp tiếng Anh – Mai Lan Hương (tra cứu)"},
 {id:"r21",text:"Viết bài luận TOEIC Writing + nói TOEIC Speaking (nếu thi 4 kỹ năng)",link:"#/write",book:"Tomato TOEIC Writing Flow"}]}
];
// Bài ngữ pháp trong app ↔ chương tương ứng trong sách của người học
window.GRAMMAR_REFS = {
g01:"Tổng hợp NP (Thì); Thầy Tuấn bài 1",g04:"Thầy Tuấn bài 1; Hackers W2D5; Mai Lan Hương ch.2",g07:"Thầy Tuấn bài 1",g08:"Thầy Tuấn bài 3",g09:"Thầy Tuấn bài 5",
g02:"Thầy Tuấn bài 12; Hackers W1D4; Tomato 5&6 L4",g03:"Thầy Tuấn bài 10–11; Mai Lan Hương ch.1",g05:"Thầy Tuấn bài 16; Hackers W2D1",g06:"Thầy Tuấn bài 9",
g10:"Thầy Tuấn bài 15; Hackers W4D4; Tomato 5&6 L5",g11:"Thầy Tuấn bài 10; Mai Lan Hương ch.8",g12:"Thầy Tuấn bài 14, 16",
g13:"Thầy Tuấn bài 2",g14:"Thầy Tuấn bài 17; Hackers W3D1; Tomato 5&6 L7; ABC RC ch.5",g15:"Thầy Tuấn bài 19; Hackers W3D2; Tomato 5&6 L9",
g16:"Thầy Tuấn bài 20; Hackers W4D3; Tomato 5&6 L8; Mai Phương ch.3",g17:"Thầy Tuấn bài 8; Hackers W3D3–4; Tomato 5&6 L6; ABC RC ch.6–7",
g18:"Hackers W1D1–5; Tomato 5&6 L1–3; Mai Phương ch.1",g19:"Thầy Tuấn bài 19, 26",g20:"Thầy Tuấn bài 24; Tomato 5&6 L10; Mai Phương ch.4–5",
g21:"Thầy Tuấn bài 21, 25; Tomato 5&6 L11; ABC RC ch.8",g22:"Hackers W4D5; Thầy Tuấn bài 12",g23:"Thầy Tuấn bài 26; ABC RC ch.12",g24:"Thầy Tuấn bài 18; Hackers W2D4; ABC RC ch.13",
g25:"Thầy Tuấn bài 13",g29:"Thầy Tuấn bài 3",g30:"Thầy Tuấn bài 9",g32:"Thầy Tuấn bài 14; Tomato 5&6 L2",g34:"Thầy Tuấn bài 2",g35:"Thầy Tuấn bài 4",g36:"Thầy Tuấn bài 5–6",
g37:"Mai Lan Hương ch.6",g38:"Thầy Tuấn bài 9",g39:"Thầy Tuấn bài 22; Hackers W4D1",g40:"Thầy Tuấn bài 16; Tomato 5&6 L13; Mai Phương ch.5",g41:"Tomato 5&6 (từ cần phân biệt)",
g43:"Mai Lan Hương (Đảo ngữ); Hackers W4D5",g44:"Mai Lan Hương ch.4 (nhấn mạnh)",g45:"Thầy Tuấn bài 25",g46:"Thầy Tuấn bài 15",g47:"Thầy Tuấn bài 24",g48:"Thầy Tuấn bài 19",g49:"Thầy Tuấn bài 17",g50:"Mai Phương ch.1–6; Tomato 5&6",
g51:"Thầy Tuấn bài 13",g52:"Hackers W1D1–2; ABC RC ch.1",g53:"Thầy Tuấn bài 23; Mai Lan Hương ch.3",g54:"Mai Lan Hương ch.3",g55:"Mai Lan Hương ch.9; Tomato 5&6 L21",
g56:"Tomato 5&6 L15",g57:"Tomato 5&6 L16–17",g58:"Mai Lan Hương (Phrasal verb)",g59:"Mai Lan Hương (Phụ lục động từ bất quy tắc)",g60:"Mai Lan Hương ch.2 (phối hợp thì)",
g61:"Tomato 5&6 L12, L14",g62:"Tomato 5&6 L13",g63:"Tomato 5&6 (từ cần phân biệt sắc thái 1–3)",g64:"Thầy Tuấn bài 21, 23",g65:"Thầy Tuấn bài 12"
};
