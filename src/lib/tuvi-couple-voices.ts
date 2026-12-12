/** Separate authored voices, rather than replacing names in the same sentence. */
export type CoupleRole = 'A' | 'B';
export type BehaviorContext = 'self' | 'partner' | 'money' | 'home' | 'children';
export type Voices = readonly [string, string];
export interface BehaviorVoice { good: Voices; friction: Voices }
const v = (a: string, b: string, x: string, y: string): BehaviorVoice => ({ good: [a, b], friction: [x, y] });

export const MAJOR_BEHAVIORS: Record<string, Record<BehaviorContext, BehaviorVoice>> = {
  'Tử Vi': {
    self: v('thường chủ động thu xếp chuyện chung và muốn giữ lời đã hứa', 'dễ tạo cảm giác chững chạc, có thể cùng gánh một quyết định khó', 'dễ chốt phương án trước khi nghe hết ý kiến khác', 'có thể thấy tự ái nếu góp ý được nói ngay trước mặt mọi người'),
    partner: v('yên tâm khi người thương có trách nhiệm với lời hẹn', 'muốn được trân trọng và có vị trí rõ ràng trong kế hoạch dài hạn', 'dễ biến mong muốn được tôn trọng thành đòi hỏi phải được nghe theo', 'khó mở lòng nếu cảm thấy tình cảm bị đem so sánh với người khác'),
    money: v('sẵn sàng đứng ra lập kế hoạch cho khoản chi lớn', 'coi trọng việc dành tiền cho mục tiêu có ích lâu dài', 'dễ mặc định người thu xếp tiền cũng là người được quyết định', 'có lúc chi nhiều để giữ hình ảnh dù ngân sách đang cần tiết chế'),
    home: v('thích thu xếp nhà cửa gọn gàng để lúc có khách cả nhà không phải cuống lên', 'thích cùng xây nếp nhà có trách nhiệm và sự tôn trọng', 'có thể áp nếp sinh hoạt của mình thành luật chung', 'dễ khó chịu khi chuyện riêng của gia đình bị góp ý công khai'),
    children: v('nghiêng về việc đặt giới hạn rõ để trẻ biết điều gì nên làm', 'muốn làm gương cho trẻ, chẳng hạn cất điện thoại khi cả nhà ăn cơm', 'dễ yêu cầu trẻ làm đúng ngay mà chưa nghe lý do', 'có thể đặt kỳ vọng cao rồi vô tình khiến trẻ sợ mắc lỗi'),
  },
  'Thiên Phủ': {
    self: v('hay chăm lo những việc nhỏ để mối quan hệ có cảm giác ổn định', 'thường bày tỏ sự quan tâm bằng việc nhớ lịch và giữ nếp sinh hoạt', 'dễ chần chừ khi kế hoạch quen thuộc phải đổi đột ngột', 'có thể giữ cách cũ quá lâu vì ngại sự bất an của thay đổi'),
    partner: v('cần một người sống đáng tin và biết vun vén', 'thấy gần gũi với người không hứa nhiều nhưng luôn có mặt', 'dễ sốt ruột nếu người thương tiêu tiền hoặc thay lịch bất chợt', 'có thể coi sự khác biệt trong thói quen là thiếu trách nhiệm'),
    money: v('thích để dành một khoản dự phòng trước khi mua sắm', 'khá chú ý việc cân đối thu nhập với các khoản đều đặn', 'dễ siết chi tiêu đến mức việc vui chung cũng bị trì hoãn', 'có thể cảm thấy bất an khi chưa biết từng khoản tiền đi đâu'),
    home: v('coi trọng một chỗ ở yên ổn và đủ tiện nghi', 'thích vun đắp tổ ấm từ bữa ăn, đồ dùng và những nếp nhỏ', 'dễ muốn mọi món đồ phải ở đúng vị trí quen thuộc', 'có thể ngại chuyển nhà dù điều kiện mới phù hợp hơn'),
    children: v('thường tính trước ai có thể trông trẻ khi cả hai cùng bận', 'nghiêng về việc giữ giờ ăn, giờ ngủ ổn định cho trẻ', 'dễ bao bọc quá kỹ vì muốn tránh mọi rủi ro', 'có thể thiếu linh hoạt khi trẻ phát triển khác kế hoạch đã chuẩn bị'),
  },
  'Vũ Khúc': {
    self: v('thường làm điều thiết thực thay cho lời ngọt ngào', 'dễ nhận phần việc khó và âm thầm làm đến nơi đến chốn', 'có thể nói quá ngắn khiến sự quan tâm nghe thành lạnh lùng', 'dễ mang cách giải quyết công việc vào lúc người thương chỉ cần được an ủi'),
    partner: v('coi trọng người giữ lời và biết tự lo phần việc của mình', 'cảm thấy được yêu khi người thương hành động nhất quán', 'dễ đánh giá tình cảm bằng mức đóng góp hơn là cảm xúc', 'có thể ngại nói nhu cầu mềm yếu vì sợ làm phiền'),
    money: v('khá rõ ràng về tích lũy và giới hạn chi tiêu', 'thường để ý hiệu quả trước khi góp tiền cho việc chung', 'dễ kiểm tra khoản chi quá sát khiến người thương thấy bị quản lý', 'có thể đặt mục tiêu kiếm tiền lên trên thời gian dành cho tình cảm'),
    home: v('thích chia việc nhà thành phần việc cụ thể để cùng làm', 'muốn tổ ấm vận hành gọn gàng, ít lãng phí công sức', 'dễ chú ý việc đã làm xong hơn là tâm trạng người cùng làm', 'có thể khó chịu khi phải nhắc đi nhắc lại một việc đã thống nhất'),
    children: v('nghiêng về việc rèn tính tự lập và thói quen có trách nhiệm', 'sẵn sàng đầu tư thời gian cho những kỹ năng thiết thực của trẻ', 'dễ khen thành tích mà quên ghi nhận sự cố gắng', 'có thể đặt tiêu chuẩn kỷ luật cao hơn khả năng của trẻ ở từng tuổi'),
  },
  'Thiên Tướng': {
    self: v('thường để ý ai đang cần được hỗ trợ và sẵn lòng chia việc', 'có xu hướng giữ sự công bằng để cả hai đều thấy mình được coi trọng', 'dễ nhận quá nhiều rồi tủi vì không được đáp lại', 'có thể im lặng nhường nhịn nhưng trong lòng vẫn chờ một lời ghi nhận'),
    partner: v('muốn tình cảm có sự chăm sóc qua lại chứ không chỉ một chiều', 'dễ tin người cư xử tử tế cả trong lúc không vừa ý', 'dễ hụt hẫng khi người thương không nhận ra phần hy sinh', 'có thể cân đong ai làm nhiều hơn khi cảm thấy thiếu công bằng'),
    money: v('sẵn sàng góp sức cho mục tiêu chung khi vai trò được chia rõ', 'thích các khoản chung được bàn bạc trước và không để ai thiệt', 'dễ nhận gánh tiền thay vì nói thẳng mình đang quá sức', 'có thể bực vì một khoản chi riêng khi chưa rõ nguyên tắc đã thống nhất'),
    home: v('muốn tổ ấm là nơi mọi người biết đỡ đần nhau', 'chú ý việc chia trách nhiệm giữa công việc và sinh hoạt', 'dễ trở thành người dàn xếp hết mọi bất đồng trong nhà', 'có thể mệt vì cố làm vừa lòng cả hai bên gia đình'),
    children: v('thích cùng thống nhất nguyên tắc chăm sóc để trẻ không bị rối', 'nghiêng về việc lắng nghe rồi giải thích điều công bằng cho trẻ', 'dễ nhường mọi việc chăm sóc cho mình để giữ hòa khí', 'có thể khó xử khi người lớn hai bên đặt những yêu cầu khác nhau'),
  },
  'Thái Dương': {
    self: v('nhiệt tình và thường là người đứng ra gánh việc khi có chuyện', 'dễ chủ động rủ rê, động viên và kéo người thương ra khỏi một ngày buồn', 'dễ đưa lời khuyên dồn dập khiến người thương thấy bị áp đặt', 'có lúc hăng hái giải quyết thay mà quên hỏi điều người thương thực sự cần'),
    partner: v('thích người cởi mở, biết ghi nhận những cố gắng của mình', 'muốn một tình yêu rõ ràng và có thể cùng hướng ra cuộc sống', 'dễ tủi khi giúp nhiều nhưng chỉ nhận về sự im lặng', 'có thể coi việc không đồng ý là không ủng hộ mình'),
    money: v('dễ tìm cơ hội qua quan hệ và sẵn lòng chia sẻ nguồn lực', 'thường khích lệ người thương học thêm hoặc thử một cơ hội nghề nghiệp', 'dễ rộng tay cho người quen mà chưa bàn giới hạn với gia đình', 'có thể nhận thêm việc đến mức thời gian nghỉ luôn bị lùi lại'),
    home: v('sẵn sàng đứng ra giải quyết việc lớn của gia đình', 'thích mang không khí vui vẻ và bạn bè thân thiết về nhà', 'dễ coi sự bận rộn gánh vác là đủ thay cho thời gian trò chuyện', 'có thể muốn nhà cửa sinh hoạt theo lịch của mình'),
    children: v('muốn khuyến khích trẻ mạnh dạn thử sức và tự tin', 'thích cùng trẻ hoạt động, khám phá và nói về điều tốt đẹp', 'dễ thúc trẻ tiến lên khi trẻ còn cần được trấn an', 'có thể nói nhiều về điều nên làm mà chưa nghe điều trẻ đang sợ'),
  },
  'Thái Âm': {
    self: v('tinh tế và dễ nhớ những quan tâm nhỏ làm người thương thấy ấm lòng', 'giàu cảm xúc, thường nhận ra sự thay đổi trong giọng nói hoặc thái độ', 'hay giữ điều buồn trong lòng rồi mong người thương tự nhận ra', 'dễ suy nghĩ lâu về một câu nói thẳng dù người nói không có ý làm đau'),
    partner: v('cần sự dịu dàng và những lời hỏi han đều đặn', 'dễ mở lòng với người biết giữ kín tâm sự và không vội phán xét', 'dễ thấy bị bỏ quên khi lời hẹn nhỏ không được coi trọng', 'có thể thu mình nếu cuộc nói chuyện mang giọng chất vấn'),
    money: v('thích tích lũy để có cảm giác an toàn cho ngày sau', 'chú ý những khoản giúp cuộc sống gia đình dễ chịu hơn', 'dễ lo xa nên khó yên tâm với một khoản đầu tư chưa rõ rủi ro', 'có thể không nói ngay sự bất an về tiền mà âm thầm buồn bực'),
    home: v('thích chăm chút một góc nhà yên tĩnh để cả hai nghỉ ngơi', 'để ý bữa cơm, ánh sáng và những chi tiết tạo cảm giác được đón về', 'dễ mệt nếu nhà liên tục đông người mà không có khoảng riêng', 'có thể chạnh lòng khi công việc chăm sóc trong nhà bị coi là hiển nhiên'),
    children: v('nghiêng về việc nhận ra cảm xúc của trẻ trước khi nhắc nhở', 'muốn tạo sự gắn bó qua lắng nghe và chăm sóc nhẹ nhàng', 'dễ lo cho trẻ quá nhiều rồi khó để trẻ tự thử', 'có thể nhượng bộ khi trẻ buồn dù nguyên tắc trước đó đã thống nhất'),
  },
  'Thiên Cơ': {
    self: v('hay nghĩ ra cách tháo gỡ để cả hai đỡ vất vả', 'thích cùng trao đổi nhiều phương án trước khi quyết định', 'dễ nghĩ quá nhiều rồi đổi ý khi người thương đã chuẩn bị xong', 'có thể hỏi thêm mãi khiến một việc đơn giản trở thành căng thẳng'),
    partner: v('thấy gắn bó với người chịu trò chuyện và linh hoạt cùng mình', 'cần một người có thể nghe hết các băn khoăn trước khi chốt việc', 'dễ kiểm tra quá nhiều khả năng vì sợ lựa chọn sai', 'có thể cần sự chắc chắn mà người thương chưa kịp đưa ra'),
    money: v('hay tính xem khoản nào có thể cắt bớt để dành tiền cho việc lớn', 'thường muốn so sánh kỹ các lựa chọn trước một khoản chi', 'dễ muốn dùng tiền đã để dành khi thấy một cơ hội mới', 'dễ cân nhắc lâu đến mức lỡ cả hạn đăng ký'),
    home: v('thích tìm cách tổ chức nhà cửa tiện hơn cho cả hai', 'sẵn lòng điều chỉnh lịch sinh hoạt khi hoàn cảnh thay đổi', 'dễ đề xuất thay đổi liên tục khiến người cùng nhà khó theo kịp', 'có thể lo hết các tình huống trước khi một việc thực sự xảy ra'),
    children: v('thích giải thích và cùng trẻ tìm hiểu vì sao mọi việc diễn ra', 'muốn điều chỉnh cách dạy theo tính cách của từng trẻ', 'dễ đọc nhiều cách nuôi dạy rồi khó thống nhất một hướng', 'có thể sốt ruột khi đã giải thích mà trẻ vẫn cần thử lại nhiều lần'),
  },
  'Thiên Đồng': {
    self: v('dễ tạo không khí gần gũi và biết làm dịu một ngày căng thẳng', 'thích những buổi bên nhau đơn giản, vui vẻ hơn là phô trương', 'hay né một cuộc nói chuyện khó để giữ không khí yên ổn', 'có thể thuận miệng đồng ý rồi chần chừ khi phải thực hiện'),
    partner: v('dễ mở lòng khi được đối xử nhẹ nhàng và không phải giữ ý từng câu', 'thấy thoải mái với người biết đùa vui mà vẫn quan tâm đúng lúc', 'dễ thấy ngợp nếu liên tục bị yêu cầu phải quyết định ngay', 'có thể nhường ý kiến nhưng sau đó lại không thật sự thoải mái'),
    money: v('biết dành một phần tiền cho niềm vui chung vừa sức', 'thích việc kiếm sống không lấy hết thời gian của gia đình', 'dễ chi những món nhỏ theo cảm xúc rồi quên cộng lại', 'có thể ngại nói về nợ hoặc khoản thiếu vì sợ mất vui'),
    home: v('muốn nhà là nơi có thể thư giãn mà không phải giữ ý quá nhiều', 'thích cùng nấu ăn, xem phim hoặc chia sẻ một thú vui nhỏ', 'dễ để việc nhà trôi đi vì nghĩ có thể làm vào lúc khác', 'có thể ngại góp ý nên một thói quen khó chịu cứ kéo dài'),
    children: v('dễ chơi cùng trẻ và tạo cảm giác gần gũi', 'thích khích lệ trẻ qua những trải nghiệm vui và ít áp lực', 'dễ chiều theo ý trẻ để tránh một trận khóc', 'có thể thiếu nhất quán nếu hôm nay cho phép còn hôm sau lại cấm'),
  },
  'Thiên Lương': {
    self: v('chu đáo và thường muốn bảo vệ người thương khỏi điều khó xử', 'coi trọng sự tử tế, thích chăm sóc một cách bền bỉ', 'dễ khuyên quá nhiều khiến sự quan tâm nghe thành dạy bảo', 'có thể giữ điều mình cho là đúng lâu hơn mức người thương chịu được'),
    partner: v('cần một người sống có trước có sau và biết nghĩ cho gia đình', 'yên tâm với người cư xử có chừng mực kể cả khi bất đồng', 'dễ thất vọng khi chuyện tình cảm không đi theo nguyên tắc mình tin', 'có thể kiểm tra sự đúng đắn trước khi thừa nhận cảm xúc của người thương'),
    money: v('ưu tiên nguồn thu bền và các khoản chi có ích thực sự', 'thích dành nguồn lực cho sức khỏe, học hành và người thân', 'dễ phản đối một khoản vui chơi vì thấy chưa đủ cần thiết', 'có thể mang trách nhiệm giúp đỡ gia đình lớn hơn sức của hai người'),
    home: v('muốn duy trì nếp nhà biết quan tâm và có trước có sau', 'thường chú ý sức khỏe, giờ nghỉ và sự yên ổn của người thân', 'dễ xem nếp nhà quen thuộc là chuẩn mà ai cũng nên theo', 'có thể để mong muốn của người lớn lấn át lựa chọn của đôi trẻ'),
    children: v('nghiêng về việc dạy trẻ tử tế và có trách nhiệm với người khác', 'sẵn lòng kiên nhẫn giải thích điều nên làm qua từng việc nhỏ', 'dễ biến một lỗi nhỏ thành bài học đạo lý quá dài', 'có thể muốn bảo vệ trẻ đến mức trẻ ít có cơ hội tự chọn'),
  },
  'Cự Môn': {
    self: v('thích phân tích rõ ràng và thường nói thẳng điều đang băn khoăn', 'cần hiểu đầu đuôi một chuyện mới thấy thực sự yên tâm', 'dễ đẩy cuộc trò chuyện thành tranh luận ai đúng ai sai', 'có thể hỏi dồn hoặc bắt bẻ câu chữ khiến người thương thấy bị xét nét'),
    partner: v('cần sự minh bạch hơn những lời trấn an chung chung', 'muốn được nghe một câu trả lời thật và có thể nói hết suy nghĩ', 'dễ nghi ngờ nếu người thương im lặng để tránh cãi nhau', 'có thể coi lời nói thiếu rõ ràng là giấu giếm dù chưa hỏi lại'),
    money: v('thường muốn làm rõ điều khoản trước khi góp tiền chung', 'khá chú ý việc kiểm tra thông tin để tránh một khoản chi mơ hồ', 'dễ tra hỏi chi tiết khiến người thương thấy mất quyền tự quyết', 'có thể tranh luận về một khoản nhỏ lâu hơn giá trị thực của nó'),
    home: v('muốn các việc chung được nói rõ để tránh hiểu lầm', 'sẵn lòng ngồi lại bàn cách giải quyết chuyện trong nhà', 'dễ tiếp tục phân tích khi người cùng nhà đã cần nghỉ', 'có thể nhắc chuyện cũ như bằng chứng trong một cuộc cãi mới'),
    children: v('thích giải đáp thắc mắc và khuyến khích trẻ nói điều đang nghĩ', 'muốn trẻ biết lập luận và diễn đạt nhu cầu của mình', 'dễ hỏi vì sao liên tục khiến trẻ cảm thấy đang bị chất vấn', 'có thể đòi lời giải thích ngay khi trẻ còn đang xúc động'),
  },
  'Liêm Trinh': {
    self: v('yêu khá rõ ràng và coi trọng sự chân thành trong từng việc', 'thường cần cảm giác được lựa chọn dứt khoát, không mập mờ', 'dễ nhạy cảm khi ranh giới với người ngoài không được nói rõ', 'có thể giữ trong lòng cảm giác bị xem nhẹ rồi phản ứng mạnh một lúc'),
    partner: v('mong người thương nhất quán giữa lời hứa và cách cư xử', 'thấy an tâm khi mối quan hệ có cam kết cùng giới hạn rõ ràng', 'dễ kiểm soát quá sát vì muốn chắc mình không bị lừa dối', 'có thể xem khác biệt nhỏ trong cách giao tiếp là thiếu tôn trọng'),
    money: v('muốn thỏa thuận rõ khoản riêng, khoản chung và trách nhiệm', 'chú ý sự minh bạch khi cùng góp vốn hoặc giúp người thân', 'dễ căng thẳng nếu một khoản tiền được quyết mà không báo trước', 'có thể đem việc chi tiêu ra đo mức coi trọng mối quan hệ'),
    home: v('muốn chuyện riêng trong nhà được giữ kín và tôn trọng', 'thích một mái nhà có ranh giới rõ với những can thiệp bên ngoài', 'dễ khó chịu nếu gia đình hai bên tự ý sắp xếp thay', 'có thể cứng lời khi thấy quyền riêng tư bị xâm phạm'),
    children: v('nghiêng về việc dạy trẻ tôn trọng giới hạn và lời hứa', 'muốn người lớn thống nhất nguyên tắc trước khi nhắc trẻ', 'dễ phản ứng nghiêm khi trẻ giấu chuyện vì sợ bị mắng', 'có thể khó chấp nhận việc trẻ cần riêng tư theo từng độ tuổi'),
  },
  'Tham Lang': {
    self: v('yêu có sức sống, thích tạo bất ngờ và cùng trải nghiệm điều mới', 'dễ mang tới sự cuốn hút qua trò chuyện, gặp gỡ và những cuộc hẹn vui', 'dễ hứng lên rồi thay lịch khiến người thương hụt hẫng', 'có thể muốn nhiều tự do nhưng quên báo để người thương yên tâm'),
    partner: v('cần một tình yêu có niềm vui và vẫn có khoảng riêng', 'thích người sẵn lòng cùng khám phá mà không quản lý từng bước', 'dễ chán nếu sinh hoạt chỉ còn trách nhiệm và không có cuộc hẹn riêng', 'có thể phản ứng bốc đồng khi cảm thấy bị ràng buộc quá chặt'),
    money: v('dễ tìm cơ hội từ giao tiếp và những ý tưởng mới', 'biết dành nguồn lực cho trải nghiệm có thể kết nối hai người', 'dễ chi theo hứng hoặc chạy theo một cơ hội đang được bàn tán', 'có thể đánh giá thấp tổng tiền dành cho các cuộc vui nhỏ'),
    home: v('thích làm mới không khí gia đình bằng hoạt động chung', 'muốn nhà có sự sống động và những dịp gặp gỡ thân thiết', 'dễ khiến lịch nghỉ bị xáo trộn vì thêm kế hoạch phút cuối', 'có thể muốn mời người tới chơi khi người cùng nhà chỉ cần yên tĩnh'),
    children: v('thích cho trẻ tiếp xúc nhiều hoạt động và tự tìm điều hứng thú', 'dễ tạo những dịp vui để cả nhà cùng khám phá', 'dễ lên quá nhiều hoạt động khiến trẻ thiếu giờ nghỉ', 'có thể chiều theo mong muốn mới của trẻ trước khi bàn với người cùng chăm sóc'),
  },
  'Thất Sát': {
    self: v('khá quyết đoán và sẵn sàng hành động khi tình cảm cần một bước tiến', 'thường thể hiện sự quan tâm bằng việc bảo vệ và giải quyết điều khó', 'dễ nóng lên rồi nói quá dứt khoát khi đang bất đồng', 'có thể tự quyết vì nghĩ làm nhanh sẽ tốt cho cả hai'),
    partner: v('thích sự thẳng thắn và người có thể tự đứng vững', 'cần được tin tưởng giao phần việc mà không bị theo sát', 'dễ mất kiên nhẫn khi người thương còn muốn cân nhắc thêm', 'có thể hiểu nhu cầu được hỏi han là sự can thiệp vào tự do'),
    money: v('sẵn lòng nhận trách nhiệm với một mục tiêu tài chính rõ ràng', 'thường muốn biến kế hoạch công việc thành hành động cụ thể', 'dễ nhận rủi ro lớn vì tin mình có thể xoay xở', 'có thể đánh đổi quá nhiều thời gian riêng để theo một mục tiêu nghề nghiệp'),
    home: v('sẵn sàng đứng ra xử lý việc nhà đang bế tắc', 'muốn phân công thẳng thắn để không ai phải đoán ý', 'dễ chốt việc sửa nhà hoặc chuyển chỗ ở quá nhanh', 'có thể dùng giọng ra lệnh khi chỉ định nhờ một việc nhỏ'),
    children: v('muốn trẻ tự lập và dám chịu trách nhiệm cho việc mình làm', 'thích cùng trẻ rèn sự kiên trì qua mục tiêu nhỏ rõ ràng', 'dễ thúc trẻ tự xử lý khi trẻ vẫn cần được giúp', 'có thể nghiêm giọng quá sớm khi chưa biết trẻ vướng ở đâu'),
  },
  'Phá Quân': {
    self: v('dám thay đổi điều không còn phù hợp và yêu khá mãnh liệt', 'có thể mang lại bước ngoặt khi cả hai đang mắc kẹt trong thói quen', 'dễ muốn bỏ ngay một kế hoạch khi đang thất vọng', 'có thể nói lời quá mạnh trong lúc nóng rồi sau đó mới thấy tiếc'),
    partner: v('cần một người chấp nhận trưởng thành cùng những lần đổi hướng', 'muốn có khoảng thử cách sống mới mà vẫn được tin tưởng', 'dễ cảm thấy bị bó buộc khi mọi chuyện phải theo một nếp cố định', 'có thể thay kỳ vọng quá nhanh khiến người thương không kịp thích nghi'),
    money: v('sẵn lòng bỏ cách làm cũ để tìm nguồn thu phù hợp hơn', 'có thể nhìn thấy cơ hội khi hoàn cảnh buộc phải sắp xếp lại', 'dễ bỏ phương án an toàn trước khi có khoản dự phòng', 'có thể chốt một thay đổi công việc lớn mà chưa tính tác động tới gia đình'),
    home: v('thích cải thiện những nếp sinh hoạt đang làm cả hai mệt', 'sẵn lòng đổi ca nấu ăn, dọn dẹp khi lịch làm của hai người thay đổi', 'dễ thay đổi đồ đạc và kế hoạch nhà cửa mà chưa hỏi ý kiến', 'có thể xem việc người thương muốn giữ nếp cũ là cản trở mình'),
    children: v('muốn trẻ có quyền thử, sai và tìm cách riêng', 'nghiêng về việc thay cách dạy khi cách cũ không còn phù hợp', 'dễ đổi nguyên tắc nuôi dạy khiến trẻ không biết đâu là giới hạn', 'có thể bỏ một thói quen tốt quá sớm vì chưa thấy hiệu quả ngay'),
  },
};

export const FAMILY_BEHAVIORS = [
  { names: ['Thất Sát', 'Phá Quân', 'Tham Lang'], good: ['dám yêu và cùng mở ra trải nghiệm mới', 'mang sức sống, sự quyết đoán vào những kế hoạch chung'], friction: ['cần giữ lời khi hứng thú thay đổi, tránh quyết định trong lúc nóng', 'nên báo sớm nhu cầu tự do thay vì đột ngột rút khỏi một cuộc hẹn'] },
  { names: ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'], good: ['biết chăm chút và tìm sự ổn định qua những việc nhỏ', 'có thể giúp tình cảm mềm lại nhờ sự chu đáo và kiên nhẫn'], friction: ['dễ nghĩ nhiều rồi trì hoãn một việc cần chốt', 'cần nói điều đang lo trước khi im lặng trở thành xa cách'] },
  { names: ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'], good: ['coi trọng trách nhiệm và sẵn lòng cùng vun vén lâu dài', 'có thể làm điểm tựa bằng việc giữ lời và chăm lo thực tế'], friction: ['đừng để việc gánh vác thay hết những lời yêu thương', 'cần mềm giọng khi góp ý, nhất là trước mặt người thân'] },
] as const;

export const MINOR_BEHAVIORS = [
  { id: 'dao-hong-hy', names: ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ'], good: ['dễ tạo cảm giác được để ý qua một lời khen hoặc buổi hẹn riêng', 'biết làm tình cảm ấm lên bằng sự gần gũi và những dịp vui nho nhỏ'], friction: ['nên báo rõ lịch gặp gỡ để sự cởi mở không làm người thương hiểu lầm', 'cần giữ ranh giới với người ngoài thay vì chờ người thương tự yên tâm'] },
  { id: 'ta-huu', names: ['Tả Phù', 'Hữu Bật'], good: ['sẵn lòng đỡ việc khi người thương quá tải', 'thường gắn bó qua sự hỗ trợ thiết thực lúc cần'], friction: ['đừng nhận hết việc rồi âm thầm trách người thương không chia sẻ', 'cần nói rõ giới hạn giúp đỡ thay vì chờ sự hy sinh được tự nhận ra'] },
  { id: 'khoi-viet', names: ['Thiên Khôi', 'Thiên Việt'], good: ['có thể cùng tìm lời khuyên đáng tin khi một việc vượt quá sức', 'dễ nâng đỡ người thương bằng kinh nghiệm và những kết nối có ích'], friction: ['không nên để ý kiến người ngoài thay quyết định của hai người', 'cần tách lời góp ý có ích khỏi áp lực phải sống vừa lòng người khác'] },
  { id: 'co-qua', names: ['Cô Thần', 'Quả Tú'], good: ['biết tôn trọng một khoảng riêng để lấy lại cân bằng', 'có thể tự sắp xếp cảm xúc trước khi quay lại cuộc trò chuyện'], friction: ['dễ rút vào im lặng khiến người thương tưởng mình bị bỏ rơi', 'có thể muốn được hỏi han nhưng lại tỏ ra không cần ai'] },
  { id: 'khong-kiep', names: ['Địa Không', 'Địa Kiếp'], good: ['có thể nhìn ra điều cần bỏ bớt để cuộc sống nhẹ hơn', 'sẵn lòng cùng sắp xếp lại khi một kế hoạch không còn phù hợp'], friction: ['dễ phản ứng cực đoan khi kỳ vọng bị hụt', 'có thể muốn thay đổi mọi thứ ngay lúc đang thất vọng'] },
  { id: 'kinh-da', names: ['Kình Dương', 'Đà La'], good: ['có sự bền bỉ để cùng xử lý một việc khó', 'không dễ bỏ cuộc khi đã nhận trách nhiệm với gia đình'], friction: ['dễ giữ ý mình đến mức chuyện nhỏ kéo dài thành giằng co', 'có lúc đã hiểu ý người thương nhưng vẫn ngại xuống nước trước'] },
  { id: 'hoa-linh', names: ['Hỏa Tinh', 'Linh Tinh'], good: ['có thể hành động nhanh khi người thương cần một sự hỗ trợ rõ ràng', 'mang sự nhiệt thành vào những việc đã cùng lựa chọn'], friction: ['dễ cao giọng khi đang mệt hoặc bị thúc ép', 'có thể nói câu làm đau trong vài phút nóng nảy rồi mới muốn giải thích'] },
] as const;

export const TRANSFORMATION_BEHAVIORS = {
  Lộc: { good: ['thường muốn chiều chuộng và chia sẻ điều dễ chịu', 'dễ làm người thương thấy được đón nhận qua một việc chăm sóc cụ thể'], friction: ['đừng dùng việc cho đi để chờ được nghe theo', 'nên thống nhất giới hạn chi phí trước khi chiều lòng nhau bằng một khoản lớn'] },
  Quyền: { good: ['sẵn sàng cầm trịch để một việc chung có người chịu trách nhiệm', 'có thể thúc đẩy người thương biến dự định thành hành động'], friction: ['dễ biến việc lo hộ thành quyết định hộ', 'có thể quản lý quá sát khiến người thương thấy mất quyền lựa chọn'] },
  Khoa: { good: ['thường giúp gỡ rối bằng cách bình tĩnh tìm hiểu sự việc', 'dễ là chỗ an ủi để người thương bớt hoang mang'], friction: ['cần nghe hết cảm xúc trước khi chuyển sang giảng giải', 'đừng vội dùng lý lẽ để phủ nhận một nỗi buồn đang có thật'] },
  Kỵ: { good: ['có thể nhìn thấy điều mình thực sự mong ở người thương nếu chịu nói rõ', 'có cơ hội hiểu hơn nỗi bất an của người thương qua một cuộc trò chuyện chân thành'], friction: ['dễ để kỳ vọng chưa nói thành lời biến thành trách móc', 'có thể suy diễn sự chậm trả lời hoặc khác ý thành thiếu quan tâm'] },
} as const;

export const WORK_BEHAVIORS = {
  lead: v('có thể giúp công việc chung rõ trách nhiệm và giữ đúng cam kết', 'dễ nâng đỡ công việc của người thương bằng sự tổ chức và nguồn lực thực tế', 'dễ nhận việc quá sức vì không muốn người khác thất vọng', 'có thể muốn quyết thay hướng đi nghề nghiệp của người thương'),
  care: v('chú ý nhu cầu của người khác và dễ giữ quan hệ làm việc bền', 'có thể giúp người thương lấy lại tinh thần sau một ngày khó', 'dễ mang tâm trạng của công việc về rồi vẫn cố lo hết việc nhà', 'có thể ngại từ chối việc làm thêm nên lịch riêng cứ bị lùi'),
  think: v('thường giúp tìm phương án khi công việc đang vướng', 'có thể cùng người thương cân nhắc cơ hội trước khi đổi việc', 'dễ tiếp tục phân tích chuyện công việc trong cả giờ nghỉ', 'có thể hỏi quá kỹ khiến người thương tưởng mình không được tin'),
  move: v('sẵn lòng thử cách làm mới khi cơ hội nghề nghiệp mở ra', 'có thể khích lệ người thương vượt qua sự chần chừ để bắt tay làm', 'dễ theo một dự án mới mà chưa bàn lịch sinh hoạt sẽ thay đổi ra sao', 'có thể quyết đổi việc nhanh rồi mới tính lại phần trách nhiệm gia đình'),
} as const;

export const HOUSE_PLAN_BEHAVIORS = {
  lead: ['muốn biết mỗi tháng để dành được bao nhiêu và bao giờ đủ tiền mua nhà', 'coi trọng việc giữ được nền tảng tài chính khi tính chuyện nhà cửa'],
  care: ['muốn việc mua hay thuê nhà giúp cả hai có cuộc sống yên ổn hơn', 'thường để ý sự gần gũi, tiện sinh hoạt và cảm giác an toàn của tổ ấm'],
  think: ['hay cân nhắc giá cả, vị trí và khả năng thay đổi trước khi chốt nơi ở', 'có thể góp phần kiểm tra các lựa chọn để tránh một quyết định vội'],
  move: ['sẵn lòng xem một chỗ ở mới nếu nơi cũ không còn phù hợp', 'sẵn sàng đổi chỗ ở sớm nếu việc đi lại quá bất tiện'],
} as const;
