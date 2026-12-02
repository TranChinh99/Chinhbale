// Ngữ pháp RoadTo900Toeic — mỗi bài: lý thuyết dễ hiểu + ví dụ + bài tập
// q: [câu hỏi, [lựa chọn], vị trí đáp án đúng, giải thích]
window.GRAMMAR = [
{id:"g01",level:1,title:"Động từ TO BE (am / is / are)",
theory:`<p><b>To be</b> nghĩa là "thì, là, ở". Đây là động từ đầu tiên phải học.</p>
<ul><li><b>I</b> → <b>am</b></li><li><b>He / She / It</b> / 1 người, 1 vật → <b>is</b></li><li><b>You / We / They</b> / nhiều người, nhiều vật → <b>are</b></li></ul>
<p><b>Phủ định:</b> thêm <b>not</b> sau to be (is not = isn't, are not = aren't).<br><b>Câu hỏi:</b> đưa to be lên đầu: <i>Are you a student?</i></p>`,
formula:"S + am/is/are + danh từ/tính từ/nơi chốn",
examples:[["I am a worker.","Tôi là công nhân."],["She is tired.","Cô ấy mệt."],["They are at home.","Họ ở nhà."],["Is he your brother?","Anh ấy là anh trai bạn à?"]],
quiz:[["My mother ___ a nurse.",["am","is","are"],1,"My mother = 1 người → is"],["We ___ friends.",["am","is","are"],2,"We → are"],["I ___ not hungry.",["am","is","are"],0,"I → am"],["___ they at school?",["Am","Is","Are"],2,"They → Are (câu hỏi đưa to be lên đầu)"],["The coffee ___ hot.",["am","is","are"],1,"The coffee = 1 vật → is"]]},

{id:"g02",level:1,title:"Đại từ nhân xưng & tính từ sở hữu",
theory:`<p>Đại từ thay cho danh từ để khỏi lặp lại. Tính từ sở hữu đứng trước danh từ, chỉ "của ai".</p>
<table class="gtab"><tr><th>Chủ ngữ</th><th>Sở hữu</th><th>Nghĩa</th></tr>
<tr><td>I</td><td>my</td><td>tôi / của tôi</td></tr><tr><td>you</td><td>your</td><td>bạn / của bạn</td></tr>
<tr><td>he</td><td>his</td><td>anh ấy / của anh ấy</td></tr><tr><td>she</td><td>her</td><td>cô ấy / của cô ấy</td></tr>
<tr><td>it</td><td>its</td><td>nó / của nó</td></tr><tr><td>we</td><td>our</td><td>chúng tôi / của chúng tôi</td></tr>
<tr><td>they</td><td>their</td><td>họ / của họ</td></tr></table>`,
formula:"Tính từ sở hữu + danh từ (my book, her car)",
examples:[["This is my phone.","Đây là điện thoại của tôi."],["Their house is big.","Nhà của họ to."],["His name is Minh.","Tên anh ấy là Minh."]],
quiz:[["Lan loves ___ cat.",["she","her","hers"],1,"Trước danh từ dùng tính từ sở hữu: her cat"],["We live with ___ parents.",["our","us","we"],0,"our parents"],["The dog is eating ___ food.",["it's","its","it"],1,"its = của nó; it's = it is"],["Tom and Mai are here. ___ are my friends.",["We","They","He"],1,"Tom and Mai → They"]]},

{id:"g03",level:1,title:"Mạo từ a / an / the & danh từ số nhiều",
theory:`<p><b>a</b> + danh từ bắt đầu bằng <b>phụ âm</b> (a book, a car). <b>an</b> + danh từ bắt đầu bằng <b>nguyên âm</b> u, e, o, a, i (an apple, an hour – vì "h" câm).</p>
<p><b>the</b> = "cái đó", dùng khi người nghe đã biết vật nào (the sun, the book on the table).</p>
<p><b>Số nhiều:</b> thường thêm <b>-s</b> (cats). Tận cùng s, x, ch, sh, o → <b>-es</b> (boxes, watches). Phụ âm + y → <b>-ies</b> (city → cities). Bất quy tắc: man → men, woman → women, child → children, person → people.</p>`,
formula:"a/an + danh từ số ít đếm được",
examples:[["I have an idea.","Tôi có một ý tưởng."],["She is a teacher.","Cô ấy là giáo viên."],["Close the door, please.","Làm ơn đóng cái cửa lại."],["Two children are playing.","Hai đứa trẻ đang chơi."]],
quiz:[["He is ___ engineer.",["a","an","the"],1,"engineer bắt đầu bằng nguyên âm e → an"],["I need ___ umbrella.",["a","an","—"],1,"umbrella bắt đầu bằng u (nguyên âm) → an"],["Số nhiều của 'box' là:",["boxs","boxes","boxies"],1,"tận cùng x → thêm es"],["Số nhiều của 'person' là:",["persons","peoples","people"],2,"person → people (bất quy tắc)"],["Please open ___ window near you.",["a","an","the"],2,"Cửa sổ xác định (gần bạn) → the"]]},

{id:"g04",level:1,title:"Thì hiện tại đơn (Present Simple)",
theory:`<p>Dùng để nói về <b>thói quen, việc lặp lại, sự thật</b>. Dấu hiệu: <i>every day, usually, always, often, sometimes, never</i>.</p>
<p><b>He / She / It</b> → động từ thêm <b>-s / -es</b> (works, watches, goes). Have → <b>has</b>.</p>
<p><b>Phủ định:</b> don't / doesn't + động từ nguyên mẫu. <b>Câu hỏi:</b> Do / Does + S + động từ nguyên mẫu?</p>`,
formula:"S + V(s/es) | S + don't/doesn't + V | Do/Does + S + V?",
examples:[["I drink coffee every morning.","Tôi uống cà phê mỗi sáng."],["She works in a bank.","Cô ấy làm ở ngân hàng."],["He doesn't like fish.","Anh ấy không thích cá."],["Do you speak English?","Bạn có nói tiếng Anh không?"]],
quiz:[["My father ___ to work by bus.",["go","goes","going"],1,"My father = he → goes"],["They ___ TV in the evening.",["watch","watches","watching"],0,"They → watch"],["She ___ like coffee.",["don't","doesn't","isn't"],1,"She → doesn't + V"],["___ he play football?",["Do","Does","Is"],1,"He → Does"],["Water ___ at 100°C.",["boil","boils","is boil"],1,"Sự thật, chủ ngữ số ít → boils"]]},

{id:"g05",level:1,title:"There is / There are & giới từ nơi chốn",
theory:`<p><b>There is</b> + danh từ số ít / không đếm được = "Có một...". <b>There are</b> + danh từ số nhiều = "Có những...".</p>
<p>Giới từ nơi chốn: <b>in</b> (trong), <b>on</b> (trên, có tiếp xúc), <b>under</b> (dưới), <b>next to</b> (bên cạnh), <b>between</b> (ở giữa), <b>in front of</b> (phía trước), <b>behind</b> (phía sau).</p>`,
formula:"There is + N số ít | There are + N số nhiều",
examples:[["There is a cat on the bed.","Có một con mèo trên giường."],["There are three banks near here.","Có ba ngân hàng gần đây."],["The bag is under the table.","Cái túi ở dưới bàn."]],
quiz:[["There ___ two pens on the desk.",["is","are","be"],1,"two pens số nhiều → are"],["There ___ some milk in the fridge.",["is","are","am"],0,"milk không đếm được → is"],["The keys are ___ the table. (trên)",["in","on","under"],1,"on = ở trên, có tiếp xúc"],["The bank is ___ the café and the school.",["between","next","behind"],0,"between A and B"]]},

{id:"g06",level:1,title:"Động từ khuyết thiếu CAN",
theory:`<p><b>can</b> = có thể, biết (làm gì). Sau can luôn là <b>động từ nguyên mẫu</b>, không thêm s. Phủ định: <b>can't</b> (cannot). Câu hỏi: <i>Can you...?</i> (cũng dùng để nhờ vả lịch sự).</p>`,
formula:"S + can/can't + V nguyên mẫu",
examples:[["I can swim.","Tôi biết bơi."],["She can't drive.","Cô ấy không biết lái xe."],["Can you help me?","Bạn có thể giúp tôi không?"]],
quiz:[["He can ___ English well.",["speak","speaks","speaking"],0,"can + V nguyên mẫu"],["___ you open the window, please?",["Do","Can","Are"],1,"Nhờ vả: Can you...?"],["I ___ come today. I'm sick.",["can","can't","canning"],1,"Ốm nên không thể → can't"],["She can ___ the piano.",["plays","play","to play"],1,"can + V nguyên mẫu"]]},

{id:"g07",level:2,title:"Thì hiện tại tiếp diễn (Present Continuous)",
theory:`<p>Dùng cho việc <b>đang xảy ra lúc nói</b> hoặc <b>kế hoạch gần</b>. Dấu hiệu: <i>now, right now, at the moment, Look!, Listen!</i></p>
<p>Thêm -ing: make → making (bỏ e), run → running (gấp đôi phụ âm cuối), play → playing.</p>`,
formula:"S + am/is/are + V-ing",
examples:[["I am studying English now.","Bây giờ tôi đang học tiếng Anh."],["Look! It is raining.","Nhìn kìa! Trời đang mưa."],["We are meeting the client tomorrow.","Ngày mai chúng tôi gặp khách hàng."]],
quiz:[["Listen! Someone ___ at the door.",["knocks","is knocking","knock"],1,"Listen! → hiện tại tiếp diễn"],["They ___ dinner right now.",["are having","have","has"],0,"right now → are having"],["She usually ___ tea, but today she ___ coffee.",["drinks / is drinking","is drinking / drinks","drink / drinking"],0,"usually → hiện tại đơn; today (đang) → tiếp diễn"],["V-ing của 'run' là:",["runing","running","runnin"],1,"run → running (gấp đôi n)"]]},

{id:"g08",level:2,title:"Thì quá khứ đơn (Past Simple)",
theory:`<p>Dùng cho việc <b>đã xảy ra và kết thúc</b> trong quá khứ. Dấu hiệu: <i>yesterday, last week, ago, in 2020</i>.</p>
<p>Động từ có quy tắc thêm <b>-ed</b> (worked, played). Bất quy tắc phải học thuộc: go → went, have → had, buy → bought, see → saw, eat → ate, make → made, take → took.</p>
<p><b>To be:</b> I/He/She/It → <b>was</b>; You/We/They → <b>were</b>. Phủ định: <b>didn't</b> + V nguyên mẫu. Câu hỏi: <b>Did</b> + S + V?</p>`,
formula:"S + V-ed/V2 | S + didn't + V | Did + S + V?",
examples:[["I visited Da Nang last year.","Năm ngoái tôi đã đến Đà Nẵng."],["She went to the market yesterday.","Hôm qua cô ấy đi chợ."],["We didn't see the movie.","Chúng tôi đã không xem phim đó."],["Was he at work?","Anh ấy có ở chỗ làm không?"]],
quiz:[["I ___ a new phone last week.",["buy","bought","buyed"],1,"buy → bought (bất quy tắc)"],["They ___ at home yesterday.",["was","were","are"],1,"They → were"],["She didn't ___ the email.",["send","sent","sends"],0,"didn't + V nguyên mẫu"],["___ you call him?",["Do","Did","Were"],1,"Câu hỏi quá khứ: Did + S + V"],["We ___ dinner two hours ago.",["have","had","has"],1,"ago → quá khứ: had"]]},

{id:"g09",level:2,title:"Tương lai: WILL và BE GOING TO",
theory:`<p><b>will + V</b>: quyết định ngay lúc nói, dự đoán, lời hứa. <i>I'll help you.</i></p>
<p><b>be going to + V</b>: kế hoạch đã định trước, dự đoán có dấu hiệu rõ. <i>Look at the clouds! It's going to rain.</i></p>`,
formula:"S + will + V | S + am/is/are + going to + V",
examples:[["I will call you tonight.","Tối nay tôi sẽ gọi cho bạn."],["We are going to travel to Japan next month.","Tháng sau chúng tôi sẽ đi Nhật (đã lên kế hoạch)."],["The phone is ringing. — I'll answer it.","Điện thoại reo. — Để tôi nghe."]],
quiz:[["I've decided. I ___ buy that car.",["will","am going to","going"],1,"Đã quyết định từ trước → going to"],["A: I'm thirsty. B: I ___ get you some water.",["will","am going to","going to"],0,"Quyết định ngay lúc nói → will"],["Look at those clouds! It ___ rain.",["will","is going to","goes to"],1,"Có dấu hiệu rõ → going to"],["She will ___ the report tomorrow.",["finishes","finish","finished"],1,"will + V nguyên mẫu"]]},

{id:"g10",level:2,title:"So sánh hơn & so sánh nhất",
theory:`<p><b>Tính từ ngắn</b> (1 âm tiết): so sánh hơn <b>-er than</b>, nhất <b>the -est</b>. (cheap → cheaper → the cheapest; big → bigger → the biggest; easy → easier → the easiest)</p>
<p><b>Tính từ dài</b>: <b>more ... than</b>, <b>the most ...</b> (more expensive, the most beautiful).</p>
<p>Bất quy tắc: good → better → the best; bad → worse → the worst; far → farther → the farthest.</p>`,
formula:"A + be + adj-er/more adj + than + B | the adj-est / the most adj",
examples:[["This phone is cheaper than that one.","Điện thoại này rẻ hơn cái kia."],["Ha Noi is bigger than Hue.","Hà Nội lớn hơn Huế."],["It is the most expensive hotel in town.","Đó là khách sạn đắt nhất thị trấn."]],
quiz:[["My car is ___ than yours.",["fast","faster","fastest"],1,"so sánh hơn tính từ ngắn → faster"],["This is the ___ day of my life.",["good","better","best"],2,"the best (good bất quy tắc)"],["Gold is ___ than silver.",["expensiver","more expensive","most expensive"],1,"tính từ dài → more expensive"],["Today is ___ than yesterday.",["hoter","hotter","more hot"],1,"hot → hotter (gấp đôi t)"]]},

{id:"g11",level:2,title:"Danh từ đếm được & không đếm được (some, any, much, many)",
theory:`<p><b>Đếm được</b>: có số nhiều (apples, chairs). <b>Không đếm được</b>: water, money, information, advice, furniture, equipment (TOEIC rất hay hỏi!).</p>
<ul><li><b>many</b> + đếm được số nhiều; <b>much</b> + không đếm được.</li><li><b>a few</b> + đếm được; <b>a little</b> + không đếm được.</li><li><b>some</b>: câu khẳng định, lời mời; <b>any</b>: phủ định, câu hỏi.</li></ul>`,
formula:"many/a few + N(s) | much/a little + N không đếm được",
examples:[["How much money do you have?","Bạn có bao nhiêu tiền?"],["There are many people here.","Có nhiều người ở đây."],["Do you have any questions?","Bạn có câu hỏi nào không?"]],
quiz:[["How ___ water do you drink a day?",["many","much","few"],1,"water không đếm được → much"],["I need some ___ about the job.",["informations","information","an information"],1,"information không đếm được, không thêm s"],["There aren't ___ chairs in the room.",["some","any","much"],1,"phủ định → any"],["I have a ___ friends in Hanoi.",["little","few","much"],1,"friends đếm được → a few"]]},

{id:"g12",level:2,title:"Trạng từ chỉ tần suất & giới từ thời gian (in/on/at)",
theory:`<p>Tần suất: always (100%) > usually > often > sometimes > rarely > never (0%). Vị trí: <b>trước động từ thường</b>, <b>sau to be</b>. <i>I always walk. He is never late.</i></p>
<p><b>at</b> + giờ (at 7 o'clock, at night); <b>on</b> + ngày, thứ (on Monday, on May 5); <b>in</b> + tháng, năm, mùa, buổi (in July, in 2025, in the morning).</p>`,
formula:"S + adv tần suất + V | S + be + adv tần suất",
examples:[["I usually get up at 6.","Tôi thường dậy lúc 6 giờ."],["She is always busy on Mondays.","Thứ Hai cô ấy luôn bận."],["We go on holiday in August.","Chúng tôi đi nghỉ vào tháng Tám."]],
quiz:[["The meeting starts ___ 9 a.m.",["in","on","at"],2,"giờ → at"],["I was born ___ 1999.",["in","on","at"],0,"năm → in"],["Chọn câu đúng:",["He late is never.","He is never late.","He never is late."],1,"Trạng từ tần suất đứng sau to be"],["The store is closed ___ Sunday.",["in","on","at"],1,"thứ → on"]]},

{id:"g13",level:3,title:"Thì hiện tại hoàn thành (Present Perfect)",
theory:`<p>Dùng cho: việc <b>đã làm, không rõ thời gian</b>; việc <b>bắt đầu trong quá khứ, còn kéo dài</b> đến nay; kết quả liên quan hiện tại.</p>
<p>Dấu hiệu: <i>already, yet, just, ever, never, since + mốc, for + khoảng thời gian, recently, so far</i>.</p>
<p><b>V3</b> (quá khứ phân từ): work → worked, go → gone, see → seen, write → written, do → done.</p>`,
formula:"S + have/has + V3/ed",
examples:[["I have worked here for five years.","Tôi đã làm việc ở đây 5 năm (vẫn đang làm)."],["She has just finished the report.","Cô ấy vừa xong bản báo cáo."],["Have you ever been to Singapore?","Bạn đã bao giờ đến Singapore chưa?"]],
quiz:[["We ___ in this city since 2018.",["live","lived","have lived"],2,"since 2018 → hiện tại hoàn thành"],["Mr. Kim has ___ the contract already.",["sign","signed","signing"],1,"has + V3"],["I ___ him yesterday.",["have seen","saw","see"],1,"yesterday → quá khứ đơn, không dùng HTHT"],["The company has grown ___ the last decade.",["since","for","over"],2,"over/during the last + khoảng thời gian"],["Has the shipment arrived ___?",["already","yet","since"],1,"câu hỏi → yet"]]},

{id:"g14",level:3,title:"Câu bị động (Passive Voice)",
theory:`<p>Dùng khi <b>muốn nhấn mạnh hành động/vật bị tác động</b>, không quan trọng ai làm. Rất hay gặp trong TOEIC (thông báo, email).</p>
<ul><li>Hiện tại đơn: am/is/are + V3</li><li>Quá khứ đơn: was/were + V3</li><li>Tương lai: will be + V3</li><li>HTHT: have/has been + V3</li><li>Khuyết thiếu: must/can/should be + V3</li></ul>
<p>Mẹo TOEIC: nếu sau chỗ trống <b>không có tân ngữ</b> mà chủ ngữ là vật → thường là bị động.</p>`,
formula:"S + be + V3 (+ by O)",
examples:[["The meeting was cancelled.","Cuộc họp đã bị hủy."],["English is spoken all over the world.","Tiếng Anh được nói khắp thế giới."],["Your order will be shipped tomorrow.","Đơn hàng của bạn sẽ được gửi vào ngày mai."]],
quiz:[["The new office ___ next month.",["will open","will be opened","opens"],1,"Văn phòng được mở (bởi người) → bị động"],["All employees ___ to attend the training.",["require","are required","requiring"],1,"Nhân viên được yêu cầu → are required"],["The report must ___ by Friday.",["submit","be submitted","submitted"],1,"must be + V3"],["This bridge ___ in 1990.",["built","was built","is building"],1,"quá khứ bị động: was built"],["The package has ___ to the wrong address.",["sent","been sent","be sent"],1,"HTHT bị động: has been + V3"]]},

{id:"g15",level:3,title:"Câu điều kiện loại 1 và loại 2",
theory:`<p><b>Loại 1</b> (có thể xảy ra ở hiện tại/tương lai): If + hiện tại đơn, S + will + V.</p>
<p><b>Loại 2</b> (không có thật ở hiện tại, giả định): If + quá khứ đơn, S + would + V. Với to be dùng <b>were</b> cho mọi ngôi.</p>
<p><b>Unless</b> = If ... not.</p>`,
formula:"L1: If S + V(s), S + will V | L2: If S + V2/were, S + would V",
examples:[["If it rains, we will stay home.","Nếu trời mưa, chúng tôi sẽ ở nhà."],["If I were you, I would accept the offer.","Nếu tôi là bạn, tôi sẽ nhận lời."],["Unless you hurry, you will miss the bus.","Nếu không nhanh lên, bạn sẽ lỡ xe buýt."]],
quiz:[["If you ___ early, you will catch the train.",["leave","left","will leave"],0,"L1: If + hiện tại đơn"],["If I had more time, I ___ learn Japanese.",["will","would","am"],1,"L2: would + V"],["If I ___ rich, I would travel the world.",["am","were","will be"],1,"L2: were cho mọi ngôi"],["We will miss the deadline ___ we work faster.",["if","unless","when"],1,"unless = if not"]]},

{id:"g16",level:3,title:"Mệnh đề quan hệ (who, which, that, whose, where)",
theory:`<p>Dùng để <b>bổ nghĩa cho danh từ</b> đứng trước.</p>
<ul><li><b>who</b>: thay cho người</li><li><b>which</b>: thay cho vật</li><li><b>that</b>: người hoặc vật (không dùng sau dấu phẩy)</li><li><b>whose</b> + danh từ: sở hữu ("mà ... của nó/người đó")</li><li><b>where</b>: nơi chốn; <b>when</b>: thời gian</li></ul>`,
formula:"N + who/which/that + V... | N + whose + N",
examples:[["The woman who called you is my manager.","Người phụ nữ gọi cho bạn là quản lý của tôi."],["This is the laptop which I bought last week.","Đây là chiếc laptop mà tôi mua tuần trước."],["The employee whose car was damaged is here.","Nhân viên có chiếc xe bị hư đang ở đây."]],
quiz:[["The candidate ___ we interviewed was excellent.",["who","which","whose"],0,"candidate là người → who/that"],["The printer ___ is on the 3rd floor is broken.",["who","which","where"],1,"printer là vật → which"],["Ms. Lee, ___ team won the award, will give a speech.",["who","whose","which"],1,"whose + danh từ (team của cô ấy)"],["This is the hotel ___ we stayed last year.",["which","where","who"],1,"nơi chốn + mệnh đề đầy đủ → where"]]},

{id:"g17",level:3,title:"To V hay V-ing? (Gerund & Infinitive)",
theory:`<p><b>+ V-ing</b>: enjoy, avoid, finish, mind, consider, suggest, recommend, keep, look forward to, be used to; sau <b>giới từ</b> luôn là V-ing.</p>
<p><b>+ to V</b>: want, decide, plan, hope, agree, refuse, promise, need, offer, expect, would like.</p>
<p><b>+ O + to V</b>: ask, tell, allow, encourage, remind, require, invite someone to do.</p>`,
formula:"enjoy + V-ing | decide + to V | ask + O + to V",
examples:[["I look forward to hearing from you.","Tôi mong nhận được phản hồi từ bạn."],["She decided to apply for the job.","Cô ấy quyết định ứng tuyển."],["The manager asked us to work late.","Quản lý yêu cầu chúng tôi làm muộn."]],
quiz:[["We are considering ___ a new branch.",["open","to open","opening"],2,"consider + V-ing"],["He refused ___ the contract.",["sign","to sign","signing"],1,"refuse + to V"],["Thank you for ___ our store.",["visit","to visit","visiting"],2,"sau giới từ for → V-ing"],["Employees are encouraged ___ the seminar.",["attend","to attend","attending"],1,"encourage sb to V (bị động: be encouraged to V)"]]},

{id:"g18",level:3,title:"Từ loại — chìa khóa Part 5 TOEIC",
theory:`<p>Nhìn vị trí chỗ trống để chọn từ loại, không cần dịch nghĩa!</p>
<ul><li>Trước danh từ → <b>tính từ</b> (a <b>successful</b> plan). Đuôi: -ful, -ive, -able, -ous, -al, -ent, -ic.</li>
<li>Sau mạo từ/tính từ/tính từ sở hữu, làm chủ ngữ, tân ngữ → <b>danh từ</b> (the <b>success</b>). Đuôi: -tion, -ment, -ness, -ity, -ance, -er/-or.</li>
<li>Bổ nghĩa cho động từ, tính từ, cả câu → <b>trạng từ</b> (work <b>efficiently</b>, <b>extremely</b> busy). Đuôi: -ly.</li>
<li>Sau chủ ngữ, cần vị ngữ → <b>động từ</b>. Đuôi: -ize, -ify, -en, -ate.</li>
<li>Sau to be / become / seem → <b>tính từ</b>.</li></ul>`,
formula:"adj + N | the + N | V + adv | be + adj",
examples:[["The new system is very efficient.","Hệ thống mới rất hiệu quả."],["Please complete the form carefully.","Vui lòng điền mẫu cẩn thận."],["Her performance was impressive.","Thành tích của cô ấy rất ấn tượng."]],
quiz:[["The team worked ___ to finish the project.",["efficient","efficiency","efficiently"],2,"bổ nghĩa cho động từ worked → trạng từ"],["We received a ___ response from clients.",["positive","positively","positivity"],0,"trước danh từ response → tính từ"],["The ___ of the new product was announced.",["introduce","introduction","introductory"],1,"sau the, trước of → danh từ"],["Ms. Park seems very ___ with the results.",["satisfy","satisfied","satisfaction"],1,"sau seem → tính từ"],["The manager will ___ the budget next week.",["finalize","final","finally"],0,"sau will → động từ nguyên mẫu"]]},

{id:"g19",level:4,title:"Câu điều kiện loại 3 & câu ước (wish)",
theory:`<p><b>Loại 3</b> (trái với quá khứ): If + had + V3, S + would have + V3.</p>
<p><b>Wish</b>: ước hiện tại → wish + V2/were; ước quá khứ → wish + had V3.</p>
<p><b>Đảo ngữ điều kiện</b> (TOEIC nâng cao): Should you need... (= If you need), Had I known... (= If I had known), Were I... (= If I were).</p>`,
formula:"If S + had V3, S + would have V3 | Should S + V, ...",
examples:[["If we had left earlier, we would have caught the flight.","Nếu đi sớm hơn, chúng tôi đã kịp chuyến bay."],["Should you have any questions, please contact us.","Nếu có câu hỏi, vui lòng liên hệ chúng tôi."],["I wish I had studied harder.","Ước gì tôi đã học chăm hơn."]],
quiz:[["If she had applied, she ___ the job.",["would get","would have gotten","will get"],1,"L3: would have + V3"],["___ you require further assistance, call our hotline.",["Should","Would","Had"],0,"Should you = If you"],["___ I known about the sale, I would have bought more.",["Have","Had","If"],1,"Had I known = If I had known"],["I wish I ___ more free time now.",["have","had","will have"],1,"ước hiện tại → V2"]]},

{id:"g20",level:4,title:"Liên từ & giới từ nối (although, despite, because of...)",
theory:`<p>TOEIC rất hay hỏi phân biệt <b>liên từ</b> (+ mệnh đề có S + V) và <b>giới từ</b> (+ danh từ / V-ing).</p>
<table class="gtab"><tr><th>Nghĩa</th><th>+ Mệnh đề</th><th>+ Danh từ</th></tr>
<tr><td>Mặc dù</td><td>although, even though</td><td>despite, in spite of</td></tr>
<tr><td>Bởi vì</td><td>because, since, as</td><td>because of, due to, owing to</td></tr>
<tr><td>Trong khi</td><td>while</td><td>during</td></tr>
<tr><td>Trừ khi / Nếu không</td><td>unless</td><td>without</td></tr></table>`,
formula:"Although + S + V | Despite + N/V-ing",
examples:[["Although it rained, the event continued.","Mặc dù trời mưa, sự kiện vẫn tiếp tục."],["Despite the rain, the event continued.","Bất chấp cơn mưa, sự kiện vẫn tiếp tục."],["The flight was delayed due to bad weather.","Chuyến bay bị hoãn do thời tiết xấu."]],
quiz:[["___ the heavy traffic, she arrived on time.",["Although","Despite","Because"],1,"the heavy traffic là danh từ → Despite"],["The store closed early ___ there were few customers.",["because","because of","due to"],0,"theo sau là mệnh đề → because"],["Please turn off your phones ___ the presentation.",["while","during","when"],1,"the presentation là danh từ → during"],["___ sales increased, profits fell.",["Despite","Although","In spite of"],1,"sau là mệnh đề sales increased → Although"]]},

{id:"g21",level:4,title:"Mệnh đề rút gọn & phân từ (V-ing / V3)",
theory:`<p>Rút gọn mệnh đề quan hệ: <b>chủ động → V-ing</b>, <b>bị động → V3</b>.</p>
<p><i>The man who is standing there</i> → The man <b>standing</b> there. <i>The products which were made in Japan</i> → The products <b>made</b> in Japan.</p>
<p>Tính từ đuôi <b>-ing</b> (gây ra cảm xúc: an interesting book) vs <b>-ed</b> (người cảm thấy: I am interested).</p>`,
formula:"N + V-ing (chủ động) | N + V3 (bị động)",
examples:[["Applicants wishing to apply should email HR.","Ứng viên muốn nộp đơn nên gửi email cho phòng nhân sự."],["The documents attached to this email are confidential.","Các tài liệu đính kèm email này là bảo mật."],["The results were disappointing.","Kết quả thật đáng thất vọng."]],
quiz:[["Customers ___ to return items must show a receipt.",["wish","wishing","wished"],1,"khách hàng muốn (chủ động) → wishing"],["Please review the report ___ by Mr. Tanaka.",["preparing","prepared","prepare"],1,"báo cáo được chuẩn bị (bị động) → prepared"],["The staff were ___ by the news.",["surprising","surprised","surprise"],1,"người cảm thấy → -ed"],["It was an ___ presentation.",["impressed","impressing","impressive"],2,"trước danh từ, mang nghĩa gây ấn tượng → impressive"]]},

{id:"g22",level:4,title:"Đại từ phản thân, either/neither & cấu trúc song song",
theory:`<p><b>Đại từ phản thân</b> (myself, yourself, himself, herself, itself, ourselves, themselves): chủ ngữ tự làm cho mình; <b>by oneself</b> = tự mình.</p>
<p><b>both A and B</b> (cả hai), <b>either A or B</b> (hoặc A hoặc B), <b>neither A nor B</b> (không A cũng không B), <b>not only A but also B</b>.</p>
<p><b>Song song:</b> các thành phần nối bằng and/or/but phải cùng loại: <i>fast, cheap, and <b>reliable</b></i>.</p>`,
formula:"either...or | neither...nor | both...and | not only...but also",
examples:[["She finished the project by herself.","Cô ấy tự mình hoàn thành dự án."],["You can pay either by cash or by card.","Bạn có thể trả bằng tiền mặt hoặc thẻ."],["The service is not only fast but also cheap.","Dịch vụ không chỉ nhanh mà còn rẻ."]],
quiz:[["Mr. Cho prefers to review the documents ___.",["him","his","himself"],2,"tự mình → himself"],["___ the manager nor the staff knew about the change.",["Either","Neither","Both"],1,"neither ... nor"],["Applicants must submit both a résumé ___ a cover letter.",["or","and","nor"],1,"both ... and"],["The job requires creativity, patience, and ___.",["flexible","flexibly","flexibility"],2,"song song với danh từ → flexibility"]]},

{id:"g23",level:4,title:"Câu giả định & cấu trúc đặc biệt TOEIC",
theory:`<p>Sau <b>suggest, recommend, request, require, insist, ask, it is important/essential/necessary that</b> → mệnh đề dùng <b>V nguyên mẫu</b> (không chia, không s).</p>
<p><i>The manager requested that every employee <b>attend</b> the meeting.</i></p>
<p>Cấu trúc hay gặp: <b>so + adj + that</b>, <b>such + (a) adj + N + that</b>, <b>too + adj + to V</b>, <b>adj + enough + to V</b>.</p>`,
formula:"suggest/require that + S + V nguyên mẫu",
examples:[["It is essential that he be on time.","Điều cần thiết là anh ấy phải đúng giờ."],["The box was so heavy that I couldn't lift it.","Cái hộp nặng đến nỗi tôi không nhấc được."],["She is old enough to drive.","Cô ấy đủ tuổi để lái xe."]],
quiz:[["The director insisted that the report ___ revised.",["is","be","was"],1,"insist that + S + be"],["It is important that every guest ___ a name tag.",["wear","wears","wearing"],0,"giả định → V nguyên mẫu"],["It was ___ a long meeting that everyone felt tired.",["so","such","too"],1,"such + a + adj + N + that"],["The room is ___ small to hold 50 people.",["so","too","enough"],1,"too + adj + to V"]]},

{id:"g24",level:4,title:"Sự hòa hợp chủ ngữ – động từ",
theory:`<p>Động từ chia theo <b>chủ ngữ chính</b>, bỏ qua cụm giới từ ở giữa: <i>The list <s>of items</s> <b>is</b>...</i></p>
<ul><li><b>Each / Every / Everyone / Nobody</b> → động từ số ít.</li><li><b>The number of</b> + N(s) → số ít; <b>A number of</b> + N(s) → số nhiều.</li><li>Danh động từ (V-ing) làm chủ ngữ → số ít: <i>Learning languages <b>is</b> fun.</i></li></ul>`,
formula:"Chủ ngữ chính số ít → V(s) | số nhiều → V",
examples:[["The quality of the products is excellent.","Chất lượng các sản phẩm rất tốt."],["Every employee has a locker.","Mỗi nhân viên có một tủ đồ."],["A number of customers have complained.","Một số khách hàng đã phàn nàn."]],
quiz:[["The price of the tickets ___ increased.",["have","has","are"],1,"chủ ngữ chính: The price → has"],["Each of the participants ___ a certificate.",["receive","receives","are receiving"],1,"Each of → số ít"],["The number of applicants ___ growing.",["is","are","were"],0,"The number of → số ít"],["Reading English news ___ your vocabulary.",["improve","improves","improving"],1,"V-ing làm chủ ngữ → số ít"]]}
];
