// Shadowing: nghe câu mẫu → nói theo → máy chấm độ giống
window.SHADOWING = {
1:[["Good morning! How are you?","Chào buổi sáng! Bạn khỏe không?"],["I'm fine, thank you. And you?","Tôi khỏe, cảm ơn. Còn bạn?"],["My name is Chinh. I'm from Vietnam.","Tên tôi là Chính. Tôi đến từ Việt Nam."],["Nice to meet you.","Rất vui được gặp bạn."],["What time is it now?","Bây giờ là mấy giờ?"],["I'm hungry. Let's eat.","Tôi đói. Đi ăn thôi."],["Can you help me, please?","Bạn giúp tôi được không?"],["Thank you very much.","Cảm ơn rất nhiều."]],
2:["I usually get up at six o'clock.","I'd like a cup of coffee, please.","Could you speak more slowly, please?","How do I get to the train station?","I'm sorry, I don't understand.","What do you do in your free time?","I went to the beach last weekend.","It's a little expensive. Do you have a cheaper one?"],
3:["I'm calling to confirm my appointment on Friday.","Could you send me the updated schedule by email?","The meeting has been moved to two o'clock.","I'm afraid the item is out of stock at the moment.","We look forward to working with you.","Please let me know if you have any questions.","I have three years of experience in customer service.","Let's discuss this at the next team meeting."],
4:["Thank you for joining today's presentation on our quarterly results.","Despite the challenges, our sales grew by twelve percent this year.","Should you require further assistance, please don't hesitate to contact us.","I'd like to propose a more flexible approach to remote work.","According to the survey, most customers value fast delivery over low prices.","On behalf of the company, I'd like to thank everyone for their dedication.","Passengers are kindly asked to have their boarding passes ready.","Our goal is to reduce operating costs while maintaining high quality."]
};

// Đề luyện nói tự do (TOEIC Speaking style) — trả lời bằng giọng nói, bot nhận xét
window.SPEAK_PROMPTS = [
{level:1,type:"Giới thiệu bản thân",prompt:"Introduce yourself: name, age, hometown, job, hobbies.",hint:"My name is... I am ... years old. I'm from... I work as... In my free time, I like..."},
{level:1,type:"Mô tả gia đình",prompt:"Talk about your family.",hint:"There are ... people in my family. My father is... My mother..."},
{level:2,type:"Kể về ngày hôm qua",prompt:"What did you do yesterday?",hint:"Yesterday, I got up at... Then I... In the evening, I..."},
{level:2,type:"Nói về sở thích",prompt:"What is your favorite food and why?",hint:"My favorite food is... because... I usually eat it..."},
{level:3,type:"TOEIC Q5-7: Trả lời câu hỏi",prompt:"How often do you use public transportation, and why?",hint:"I use public transportation about... because... For example..."},
{level:3,type:"TOEIC Q3-4: Mô tả tranh",prompt:"Describe a busy office: people working at desks, one man on the phone, a woman using a laptop, documents on the table.",hint:"In this picture, I can see... On the left... In the middle... It seems that..."},
{level:4,type:"TOEIC Q11: Nêu ý kiến",prompt:"Some people prefer working from home, while others prefer working in an office. Which do you prefer and why?",hint:"In my opinion, ... First, ... For example, ... Second, ... Therefore, ..."},
{level:4,type:"TOEIC Q8-10: Trả lời dựa trên thông tin",prompt:"You are a hotel receptionist. A guest asks: 'What time is breakfast, and is there a gym in the hotel?' (Breakfast 6:30–10:00, 2nd floor; gym open 24 hours, 5th floor.)",hint:"Breakfast is served from... on the... floor. Also, we have a gym on..."}
];

// Luyện viết: đề + dàn ý (template) + bài mẫu
window.WRITING = [
{id:"w01",level:1,type:"Câu ngắn",title:"Viết 5 câu giới thiệu bản thân",
task:"Viết 5 câu tiếng Anh giới thiệu: tên, tuổi, quê, công việc, sở thích.",
template:"My name is ___.\nI am ___ years old.\nI am from ___.\nI am a/an ___.\nI like ___.",
sample:"My name is Chinh.\nI am 27 years old.\nI am from Nghe An.\nI am an office worker.\nI like playing football and listening to music.",min:20},
{id:"w02",level:1,type:"Đoạn văn ngắn",title:"Một ngày của tôi",
task:"Viết đoạn văn 40–60 từ về một ngày bình thường của bạn (dùng thì hiện tại đơn).",
template:"I usually get up at ___. Then I ___. I go to work by ___. At noon, I ___. In the evening, I ___. I go to bed at ___.",
sample:"I usually get up at 6 a.m. Then I have breakfast and drink a cup of coffee. I go to work by motorbike. At noon, I have lunch with my colleagues. In the evening, I cook dinner and study English for 30 minutes. I go to bed at 11 p.m.",min:40},
{id:"w03",level:2,type:"Tin nhắn / Ghi chú",title:"Để lại lời nhắn cho đồng nghiệp",
task:"Bạn phải ra ngoài gấp. Viết ghi chú (30–50 từ) cho đồng nghiệp tên Hoa: nhờ cô ấy nghe điện thoại của khách hàng và gửi báo cáo cho quản lý trước 5 giờ chiều.",
template:"Hi ___,\nI have to ___. Could you please ___? Also, ___ before ___.\nThanks a lot!\n___",
sample:"Hi Hoa,\nI have to leave the office for an urgent meeting. Could you please answer calls from our clients this afternoon? Also, please send the sales report to Mr. Nam before 5 p.m.\nThanks a lot!\nChinh",min:30},
{id:"w04",level:2,type:"Email thân mật",title:"Email mời bạn đi ăn tối",
task:"Viết email (50–80 từ) mời một người bạn đi ăn tối cuối tuần: thời gian, địa điểm, lý do.",
template:"Hi ___,\nHow are you? I'm writing to invite you to ___.\nIt will be on ___ at ___ at ___.\n___ (lý do / điều thú vị)\nLet me know if you can come.\nBest,\n___",
sample:"Hi Minh,\nHow are you? I'm writing to invite you to dinner this weekend. It will be on Saturday at 7 p.m. at Sen Restaurant on Tran Phu Street. They have the best seafood in town, and I want to celebrate my new job with you.\nLet me know if you can come.\nBest,\nChinh",min:50},
{id:"w05",level:3,type:"Email công việc",title:"Email xin dời lịch họp",
task:"Viết email trang trọng (80–120 từ) gửi bà Smith: xin dời cuộc họp thứ Ba sang ngày khác, nêu lý do và đề xuất 2 thời gian mới.",
template:"Dear Ms. ___,\nI am writing to ask if we could reschedule our meeting on ___.\nUnfortunately, ___ (lý do).\nWould ___ or ___ be convenient for you?\nI apologize for any inconvenience.\nI look forward to hearing from you.\nBest regards,\n___",
sample:"Dear Ms. Smith,\nI am writing to ask if we could reschedule our meeting on Tuesday, May 14.\nUnfortunately, I have to visit a client in Hai Phong that day, and I will not be back until the evening.\nWould Wednesday at 10 a.m. or Thursday at 2 p.m. be convenient for you? I will bring the updated project report to the meeting.\nI apologize for any inconvenience this may cause.\nI look forward to hearing from you.\nBest regards,\nTran Chinh",min:80},
{id:"w06",level:3,type:"Thông báo",title:"Thông báo bảo trì thang máy",
task:"Viết thông báo (60–100 từ) cho nhân viên tòa nhà: thang máy bảo trì ngày nào, giờ nào, nhân viên nên làm gì, liên hệ ai.",
template:"NOTICE: ___\nPlease be advised that ___ will be ___ on ___ from ___ to ___.\nDuring this time, ___.\nWe apologize for ___.\nFor more information, please contact ___ at ___.",
sample:"NOTICE: Elevator Maintenance\nPlease be advised that the main elevators will be closed for maintenance on Saturday, June 8, from 8 a.m. to 5 p.m.\nDuring this time, employees are asked to use the stairs at the east end of the building. Staff who need special assistance should contact security in advance.\nWe apologize for any inconvenience.\nFor more information, please contact the Facilities Department at extension 204.",min:60},
{id:"w07",level:3,type:"Thư trang trọng",title:"Thư khiếu nại về sản phẩm",
task:"Viết thư (100–150 từ) gửi cửa hàng: chiếc máy in bạn mua bị lỗi. Mô tả vấn đề và yêu cầu đổi hàng hoặc hoàn tiền.",
template:"Dear Sir or Madam,\nI am writing to complain about ___ I bought from your store on ___.\n(Vấn đề) ___.\n(Đã làm gì) ___.\nI would like you to ___. I have attached ___.\nI look forward to your prompt reply.\nYours faithfully,\n___",
sample:"Dear Sir or Madam,\nI am writing to complain about a printer (model LX-200) that I bought from your store on March 3.\nAfter only one week, the printer stopped working. It shows an error message every time I try to print, and the paper often gets stuck. I followed all the instructions in the manual, but the problem continues.\nI would like you to replace the printer with a new one or give me a full refund. I have attached a copy of my receipt and the warranty card.\nI look forward to your prompt reply.\nYours faithfully,\nTran Chinh",min:100},
{id:"w08",level:4,type:"TOEIC Writing Q6-7",title:"Trả lời email yêu cầu",
task:"Đọc email: 'Hi, I'm interested in your English course for office workers. Could you tell me about the schedule, the price, and whether there is a trial lesson? — Anna'. Hãy trả lời: đưa ra 2 thông tin và 1 câu hỏi.",
template:"Dear Anna,\nThank you for your interest in ___.\nFirst, ___ (lịch học).\nSecond, ___ (học phí / học thử).\nCould you please let me know ___?\nBest regards,\n___",
sample:"Dear Anna,\nThank you for your interest in our English course for office workers.\nFirst, classes are held on Monday and Wednesday evenings from 7 to 8:30 p.m., so they fit a typical work schedule.\nSecond, the course costs $200 for ten weeks, and we offer a free trial lesson every Friday at 6 p.m.\nCould you please let me know your current English level so that we can place you in the right class?\nBest regards,\nChinh Tran\nCustomer Service",min:80},
{id:"w09",level:4,type:"TOEIC Writing Q8 – Bài luận",title:"Bài luận nêu ý kiến (300 từ)",
task:"Do you agree or disagree: 'It is better to work for a large company than a small company.' Give reasons and examples.",
template:"Mở bài: Nowadays, ... In my opinion, I believe that ... for two main reasons.\nThân bài 1: First, ... For example, ...\nThân bài 2: Second, ... In addition, ... For instance, ...\nKết bài: In conclusion, ... Therefore, ...",
sample:"Nowadays, many young people must choose between working for a large company and a small one. In my opinion, working for a large company is a better choice, especially at the beginning of a career, for two main reasons.\nFirst, large companies usually offer better training and clear career paths. New employees often join structured training programs, learn from experienced mentors, and understand how professional systems work. For example, my cousin joined a big bank after graduation and received six months of training in finance and customer service, which helped him get promoted within two years.\nSecond, large companies tend to provide higher salaries and better benefits. Health insurance, annual bonuses, and paid vacation give employees financial security. In addition, a well-known company name on a résumé can open many doors in the future.\nOf course, small companies have advantages, such as a friendly atmosphere and the chance to do many different tasks. However, these benefits do not outweigh the stability and growth opportunities of a large organization.\nIn conclusion, I believe working for a large company is better because it offers professional training, higher income, and long-term career opportunities.",min:200}
];
