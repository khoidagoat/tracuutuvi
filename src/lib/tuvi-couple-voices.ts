/** Separate authored voices, rather than replacing names in the same sentence. */
export type CoupleRole = 'A' | 'B';
export type BehaviorContext = 'self' | 'partner' | 'money' | 'home' | 'children';
export type Voices = readonly [string, string];
export interface BehaviorVoice { good: Voices; friction: Voices }
const v = (a: string, b: string, x: string, y: string): BehaviorVoice => ({ good: [a, b], friction: [x, y] });

export const MAJOR_BEHAVIORS: Record<string, Record<BehaviorContext, BehaviorVoice>> = {
  'Tử Vi': {
    self: v('thường tạo cảm giác vững vàng nhờ dám nhận trách nhiệm', 'dễ khiến người thương tin cậy nhờ sự nhất quán', 'dễ cho rằng mình biết điều gì tốt cho cả hai', 'có thể khó tiếp thu góp ý khi lòng tự trọng bị tổn thương'),
    partner: v('trân trọng người biết giữ lời', 'cần cảm thấy mình có tiếng nói trong mối quan hệ', 'đôi khi mong người thương nghe theo để thấy mình được tôn trọng', 'dễ tự ái nếu nỗ lực của mình ít được ghi nhận'),
    money: v('có xu hướng nhìn xa khi đặt mục tiêu tài chính', 'coi trọng khả năng tự chủ và sự ổn định lâu dài', 'dễ nghĩ người chịu trách nhiệm nhiều hơn nên có quyền quyết định lớn hơn', 'đôi khi quá coi trọng thể diện khi cân nhắc chi tiêu'),
    home: v('đề cao trách nhiệm với người thân', 'muốn mỗi người đều có chỗ đứng trong gia đình', 'dễ lấy nếp nhà mình làm chuẩn chung', 'có thể khó nhượng bộ khi thấy vai trò của mình bị xem nhẹ'),
    children: v('coi trọng việc giúp trẻ hiểu giới hạn', 'đề cao cách người lớn làm gương cho trẻ', 'dễ đòi hỏi sự vâng lời trước khi hiểu cảm xúc của trẻ', 'có thể đặt kỳ vọng khiến trẻ ngại mắc lỗi'),
  },
  'Thiên Phủ': {
    self: v('thường đem lại cảm giác yên ổn bằng sự chu đáo', 'biết kiên nhẫn vun đắp niềm tin', 'dễ chần chừ trước thay đổi', 'đôi khi giữ cách cũ vì chưa thấy đủ an toàn'),
    partner: v('dễ gắn bó với người đáng tin', 'thấy yên lòng khi sự quan tâm được duy trì đều đặn', 'có thể lo lắng khi người thương thay đổi ý định', 'dễ nhầm sự khác biệt trong thói quen với thiếu nghiêm túc'),
    money: v('coi trọng tích lũy để có thể chủ động về sau', 'thường cân nhắc khả năng duy trì mức sống lâu dài', 'dễ dè dặt ngay cả với những lựa chọn vừa sức', 'có thể thấy bất an khi chưa nắm rõ tình hình tài chính'),
    home: v('coi sự ổn định là nền tảng của một tổ ấm', 'thích nếp sống có sự chăm sóc và gắn bó', 'có thể khó quen với nếp sinh hoạt khác mình', 'dễ ngại thay đổi dù nhu cầu của hai người đã khác'),
    children: v('muốn trẻ lớn lên với cảm giác an toàn', 'đề cao sự đều đặn và nhất quán khi chăm sóc trẻ', 'dễ bao bọc vì lo trẻ gặp khó khăn', 'có thể khó điều chỉnh kỳ vọng theo sự phát triển riêng của trẻ'),
  },
  'Vũ Khúc': {
    self: v('hay bày tỏ tình cảm bằng sự giúp đỡ thiết thực', 'thường âm thầm làm đến cùng điều đã hứa', 'dễ nói quá ngắn khiến người thương thấy xa cách', 'có thể vội tìm cách giải quyết khi người thương đang cần được an ủi'),
    partner: v('coi trọng sự tự lập và chữ tín', 'cảm thấy được yêu khi lời nói đi đôi với hành động', 'dễ đánh giá tình cảm qua mức độ đóng góp', 'đôi khi ngại bộc lộ sự yếu lòng vì sợ làm phiền'),
    money: v('khá rõ ràng về mục tiêu tích lũy', 'chú ý đến hiệu quả của việc sử dụng tiền', 'dễ để sự kỹ lưỡng khiến người thương thấy bị kiểm soát', 'đôi khi coi trọng hiệu quả hơn ý nghĩa tình cảm của việc chi tiêu'),
    home: v('muốn trách nhiệm gia đình được chia sẻ công bằng', 'coi trọng sự tự giác trong đời sống riêng', 'dễ chú ý đến kết quả hơn cảm xúc của người thân', 'có thể khắt khe khi hai người hiểu khác nhau về trách nhiệm'),
    children: v('đề cao tính tự lập của trẻ', 'coi trọng việc rèn sự kiên trì', 'dễ chú ý đến thành tích hơn nỗ lực', 'có thể đặt tiêu chuẩn kỷ luật cao hơn khả năng của trẻ'),
  },
  'Thiên Tướng': {
    self: v('sẵn lòng lắng nghe để dung hòa khác biệt', 'biết tạo cảm giác được tôn trọng khi bất đồng', 'dễ nhường nhiều rồi tủi vì không được đáp lại', 'đôi khi giấu sự bất bình để giữ hòa khí'),
    partner: v('mong sự quan tâm đến từ cả hai phía', 'trân trọng người vẫn cư xử tử tế ngay cả khi không vừa ý', 'dễ hụt hẫng khi người thương không nhận ra sự nhường nhịn của mình', 'có thể so đo khi cảm thấy thiếu công bằng'),
    money: v('muốn trách nhiệm tài chính phù hợp với khả năng từng người', 'đề cao sự công bằng khi cân nhắc lợi ích chung', 'dễ nhận phần quá sức vì ngại làm người thương khó xử', 'có thể coi mức đóng góp là thước đo sự quan tâm'),
    home: v('muốn người thân biết đỡ đần nhau', 'chú ý đến sự công bằng giữa hai bên gia đình', 'dễ tự đặt mình vào vai trò hòa giải mọi bất đồng', 'có thể mệt vì cố làm hài lòng cả hai phía'),
    children: v('coi trọng sự đồng thuận trong cách dạy trẻ', 'muốn trẻ được đối xử công bằng và có cơ hội giải thích', 'dễ nhượng bộ để tránh bất hòa giữa người lớn', 'có thể lúng túng trước những kỳ vọng trái chiều của gia đình'),
  },
  'Thái Dương': {
    self: v('nhiệt tình và thường đứng ra gánh vác khi cần', 'có thể tiếp thêm tự tin cho người thương bằng sự khích lệ', 'dễ góp ý dồn dập khiến người thương thấy bị áp đặt', 'có lúc muốn giúp đến mức quên lắng nghe'),
    partner: v('thích sự cởi mở và biết ghi nhận lẫn nhau', 'mong người thương bày tỏ tình cảm một cách rõ ràng', 'dễ tủi khi sự nhiệt tình chỉ nhận về im lặng', 'có thể hiểu sự bất đồng là thiếu ủng hộ'),
    money: v('rộng rãi và biết tận dụng các mối quan hệ để tìm cơ hội', 'sẵn lòng hỗ trợ người thương phát triển khả năng kiếm tiền', 'dễ rộng tay quá mức vì muốn giúp người khác', 'có thể quá lạc quan về khả năng đáp ứng những kỳ vọng tài chính'),
    home: v('sẵn lòng gánh vác trách nhiệm với người thân', 'muốn gia đình là nơi mọi người khích lệ nhau', 'đôi khi bận lo cho người khác đến mức ít chia sẻ cảm xúc riêng', 'dễ mong cả nhà theo cách sắp xếp của mình'),
    children: v('muốn trẻ mạnh dạn thử sức', 'đề cao việc khích lệ trẻ bộc lộ khả năng', 'dễ thúc trẻ tiến lên khi trẻ còn cần được trấn an', 'có thể nói nhiều về điều nên làm mà chưa hiểu nỗi sợ của trẻ'),
  },
  'Thái Âm': {
    self: v('tinh tế và dễ nhận ra điều khiến người thương ấm lòng', 'nhạy với những thay đổi trong giọng nói và thái độ', 'hay giữ nỗi buồn trong lòng rồi mong người thương tự hiểu', 'dễ nghĩ ngợi lâu về một lời góp ý thẳng'),
    partner: v('cần sự dịu dàng và quan tâm đều đặn', 'dễ mở lòng với người biết giữ kín tâm sự', 'có thể chạnh lòng khi sự quan tâm trở nên thưa thớt', 'dễ thu mình trước giọng điệu chất vấn'),
    money: v('thích tích lũy để thấy an tâm về tương lai', 'quan tâm đến giá trị lâu dài và cảm giác an toàn khi dùng tiền', 'có thể lo xa trước những rủi ro còn chưa rõ', 'dễ giữ kín nỗi bất an về tài chính'),
    home: v('coi trọng sự yên tĩnh và riêng tư trong tổ ấm', 'chú ý tới cảm giác được đón nhận khi ở bên người thân', 'dễ mệt khi thiếu khoảng riêng', 'có thể chạnh lòng nếu sự chăm sóc của mình bị coi là hiển nhiên'),
    children: v('muốn hiểu cảm xúc của trẻ trước khi uốn nắn', 'đề cao sự gắn bó qua lắng nghe và chăm sóc', 'dễ lo nhiều rồi khó để trẻ tự thử sức', 'có thể khó giữ nguyên tắc khi thấy trẻ buồn'),
  },
  'Thiên Cơ': {
    self: v('thường nghĩ ra cách tháo gỡ khi hai người bất đồng', 'thích cùng người thương nhìn vấn đề từ nhiều phía', 'dễ đổi ý vì nghĩ quá xa', 'có thể hỏi quá kỹ khiến người thương thấy bị dò xét'),
    partner: v('thích người chịu trò chuyện và linh hoạt', 'cần cảm giác những băn khoăn của mình được lắng nghe', 'dễ phân tích từng phản ứng của người thương vì sợ hiểu sai', 'có thể mong sự chắc chắn khi người thương còn đang cân nhắc'),
    money: v('biết điều chỉnh ưu tiên tài chính theo hoàn cảnh', 'thường so sánh kỹ các lựa chọn trước khi chi tiêu', 'dễ đổi hướng khi thấy một cơ hội hấp dẫn hơn', 'có thể do dự quá lâu vì muốn tính hết mọi khả năng'),
    home: v('thích tìm cách dung hòa nếp sống của hai người', 'sẵn lòng thay đổi thói quen cho phù hợp với hoàn cảnh', 'dễ đề nghị thay đổi liên tục khiến người thương khó theo kịp', 'có thể lo xa về những khác biệt giữa hai gia đình'),
    children: v('muốn khơi gợi sự tò mò của trẻ', 'coi trọng cách dạy phù hợp với tính cách từng trẻ', 'dễ phân vân giữa nhiều quan điểm nuôi dạy', 'có thể nôn nóng khi trẻ cần thêm thời gian để hiểu'),
  },
  'Thiên Đồng': {
    self: v('dễ tạo cảm giác gần gũi và làm dịu căng thẳng', 'thường đem lại sự thoải mái nhờ thái độ cởi mở', 'hay né chủ đề khó để giữ hòa khí', 'có thể đồng ý dù chưa thật sự thoải mái'),
    partner: v('dễ mở lòng khi không phải giữ ý từng lời', 'thích sự nhẹ nhàng và biết quan tâm đúng lúc', 'dễ ngợp khi bị thúc ép phải quyết định', 'có thể giấu nhu cầu riêng để tránh làm người thương buồn'),
    money: v('biết cân bằng giữa dành dụm và tận hưởng hiện tại', 'coi trọng chất lượng sống khi đặt mục tiêu thu nhập', 'dễ chi theo cảm xúc nhất thời', 'có thể ngại nói về giới hạn tài chính vì sợ mất vui'),
    home: v('muốn gia đình là nơi ai cũng có thể thư giãn', 'thích nếp sống thoải mái và ít áp lực', 'dễ trì hoãn việc bàn về trách nhiệm chung', 'có thể để sự khó chịu kéo dài vì ngại góp ý'),
    children: v('đề cao sự gần gũi và niềm vui của trẻ', 'muốn trẻ học hỏi trong bầu không khí ít áp lực', 'dễ chiều theo cảm xúc của trẻ', 'có thể thiếu nhất quán khi đặt giới hạn'),
  },
  'Thiên Lương': {
    self: v('chu đáo và thường muốn bảo vệ người thương', 'coi trọng sự tử tế và sẵn lòng nâng đỡ lâu dài', 'dễ khuyên quá nhiều khiến sự quan tâm nghe thành dạy bảo', 'có thể khó buông điều mình cho là đúng'),
    partner: v('mong người thương sống có trước có sau', 'trân trọng sự bao dung và tinh thần trách nhiệm', 'đôi khi đòi hỏi người thương cũng phải hy sinh như mình', 'dễ thấy thất vọng khi hai người khác quan niệm về bổn phận'),
    money: v('thận trọng và muốn giữ sự ổn định lâu dài', 'đề cao trách nhiệm khi chia sẻ nguồn lực với người thân', 'dễ gánh quá sức vì nghĩ mình có bổn phận giúp đỡ', 'có thể đặt nhu cầu của người khác lên trên khả năng tài chính của mình'),
    home: v('muốn giữ những giá trị tốt đẹp của gia đình', 'chú ý đến sự bình yên và sức khỏe của người thân', 'dễ coi nếp nhà quen thuộc là chuẩn chung', 'có thể để kỳ vọng của gia đình lấn át nguyện vọng riêng'),
    children: v('muốn trẻ biết quan tâm và có trách nhiệm', 'coi trọng việc kiên nhẫn giải thích điều đúng sai', 'dễ biến lời nhắc nhở thành sự phán xét', 'có thể bảo vệ quá kỹ khiến trẻ ít có cơ hội tự chọn'),
  },
  'Cự Môn': {
    self: v('thích phân tích rõ ràng và nói thẳng điều băn khoăn', 'muốn hiểu đầu đuôi một chuyện trước khi kết luận', 'dễ biến cuộc trò chuyện thành tranh luận đúng sai', 'có thể bắt bẻ câu chữ khiến người thương thấy bị xét nét'),
    partner: v('coi trọng sự thành thật ngay cả với điều khó nói', 'muốn có thể bày tỏ bất đồng mà vẫn được lắng nghe', 'dễ sinh nghi khi người thương im lặng', 'có thể hiểu sự ngập ngừng là thiếu chân thành'),
    money: v('muốn cả hai hiểu rõ trách nhiệm tài chính của nhau', 'biết nhìn ra điểm chưa rõ trong một quyết định về tiền', 'dễ hỏi dồn khiến người thương cảm thấy không được tin tưởng', 'có thể quá chú trọng lý lẽ mà bỏ qua cảm giác bất an của người thương'),
    home: v('muốn những khác biệt trong gia đình được nói ra', 'sẵn lòng tìm hiểu lý do đằng sau nếp sống khác mình', 'dễ tiếp tục tranh luận khi người thương đã mệt', 'có thể so sánh nếp nhà hai bên khiến người thương chạnh lòng'),
    children: v('khuyến khích trẻ nói lên suy nghĩ', 'đề cao khả năng lập luận và diễn đạt nhu cầu', 'dễ hỏi quá kỹ khiến trẻ cảm thấy bị chất vấn', 'có thể mong trẻ giải thích ngay khi còn xúc động'),
  },
  'Liêm Trinh': {
    self: v('coi trọng sự chân thành và nhất quán', 'dễ tạo niềm tin nhờ thái độ rõ ràng trong tình cảm', 'nhạy cảm khi ranh giới với người khác chưa rõ ràng', 'có thể nén cảm giác bị xem nhẹ rồi phản ứng mạnh'),
    partner: v('mong người thương nhất quán giữa lời hứa và cách cư xử', 'thấy an tâm khi hiểu rõ giới hạn của mối quan hệ', 'dễ kiểm soát vì sợ bị tổn thương', 'có thể xem khác biệt trong giao tiếp là thiếu tôn trọng'),
    money: v('muốn phân biệt rõ quyền tự chủ và trách nhiệm chung', 'đề cao sự minh bạch khi trao đổi về tiền', 'dễ căng thẳng khi hai người chưa thống nhất giới hạn chi tiêu', 'có thể dùng cách chi tiêu để đo mức độ coi trọng tình cảm'),
    home: v('coi trọng quyền riêng tư trong gia đình', 'muốn giữ sự tự chủ trước ảnh hưởng từ người thân', 'dễ khó chịu khi người ngoài can dự vào chuyện riêng', 'có thể cứng lời lúc bảo vệ ranh giới cá nhân'),
    children: v('muốn trẻ học cách tôn trọng giới hạn', 'đề cao sự nhất quán giữa lời nói và cách làm của người lớn', 'dễ phản ứng nghiêm khi thấy trẻ thiếu thành thật', 'có thể khó chấp nhận nhu cầu riêng tư của trẻ'),
  },
  'Tham Lang': {
    self: v('nồng nhiệt và thích khám phá điều mới cùng người thương', 'thường đem lại sự hào hứng nhờ cách trò chuyện cởi mở', 'dễ thay đổi theo hứng khiến người thương khó yên tâm', 'đôi khi mải tìm sự mới mẻ mà ít để ý nhu cầu ổn định'),
    partner: v('muốn vừa gần gũi vừa có tự do riêng', 'thích người cởi mở và tôn trọng sở thích cá nhân', 'dễ hụt hẫng nếu tình cảm dần mất sự tự nhiên', 'có thể phản ứng bốc đồng khi thấy mình bị ràng buộc'),
    money: v('dễ nhận ra cơ hội qua giao tiếp', 'biết dùng tiền để làm phong phú trải nghiệm của cả hai', 'dễ chi theo hứng hoặc quá tin vào cơ hội trước mắt', 'có thể xem nhẹ giới hạn chi tiêu khi đang hào hứng'),
    home: v('thích mang sự mới mẻ vào đời sống gia đình', 'muốn tổ ấm có sự giao lưu và kết nối', 'dễ thấy gò bó với nếp sống quá cố định', 'có thể quên rằng người thương cần nhiều khoảng lặng hơn'),
    children: v('muốn trẻ tự khám phá sở thích', 'coi trọng sự phong phú trong trải nghiệm của trẻ', 'dễ thúc trẻ thử quá nhiều điều cùng lúc', 'có thể chiều theo hứng thú nhất thời của trẻ'),
  },
  'Thất Sát': {
    self: v('quyết đoán và dám bày tỏ điều mình muốn', 'thường thể hiện sự quan tâm bằng cách bảo vệ người thương', 'dễ nói quá dứt khoát khi nóng giận', 'có thể tự quyết vì nghĩ làm nhanh sẽ tốt cho cả hai'),
    partner: v('trân trọng sự thẳng thắn và độc lập', 'cần cảm giác được tin tưởng và tự chủ', 'dễ mất kiên nhẫn khi người thương muốn cân nhắc thêm', 'có thể hiểu sự hỏi han là can thiệp vào tự do cá nhân'),
    money: v('sẵn lòng chịu trách nhiệm với mục tiêu tài chính đã chọn', 'dám nắm bắt cơ hội khi thấy triển vọng rõ ràng', 'dễ chấp nhận rủi ro lớn vì tin mình xoay xở được', 'có thể đặt nặng kết quả mà ít cân nhắc mức an toàn của người thương'),
    home: v('chủ động bảo vệ sự ổn định của gia đình', 'muốn trách nhiệm được nói rõ để tránh phải đoán ý', 'dễ quyết quá nhanh về chuyện nơi ở', 'có thể vô tình dùng giọng ra lệnh khi căng thẳng'),
    children: v('muốn trẻ tự lập và chịu trách nhiệm', 'đề cao bản lĩnh trước khó khăn', 'dễ thúc trẻ tự xử lý khi trẻ còn cần giúp đỡ', 'có thể nghiêm khắc trước khi hiểu trẻ vướng ở đâu'),
  },
  'Phá Quân': {
    self: v('dám thay đổi điều không còn phù hợp', 'có thể giúp người thương nhìn thấy lối đi mới khi bế tắc', 'dễ muốn buông xuôi khi thất vọng', 'có thể nói lời quá mạnh trong lúc nóng giận'),
    partner: v('mong người thương sẵn lòng cùng mình thay đổi', 'muốn được tin tưởng cả khi đang tìm hướng đi mới', 'dễ thấy bó buộc khi mọi chuyện phải theo nếp cố định', 'có thể đổi kỳ vọng nhanh hơn khả năng thích nghi của người thương'),
    money: v('sẵn lòng tìm cách kiếm tiền mới khi cách cũ kém hiệu quả', 'có thể nhìn thấy cơ hội giữa lúc hoàn cảnh thay đổi', 'dễ từ bỏ sự ổn định trước khi cân nhắc hết rủi ro', 'có thể thay đổi ưu tiên tài chính khi người thương chưa sẵn sàng'),
    home: v('thích điều chỉnh những thói quen khiến cả hai mệt mỏi', 'muốn xây dựng nếp sống phù hợp với hoàn cảnh riêng', 'dễ muốn thay đổi nếp nhà khi chưa hỏi ý người thương', 'có thể xem nhu cầu ổn định của người thương là sự cản trở'),
    children: v('muốn trẻ có quyền thử và học từ sai sót', 'sẵn lòng thay đổi cách dạy theo nhu cầu của trẻ', 'dễ đổi nguyên tắc khiến trẻ khó nhận biết giới hạn', 'có thể thiếu kiên nhẫn khi chưa thấy tiến bộ ngay'),
  },
};

// Tie each suggestion to the same principal star as the preceding friction.
export const MONEY_GUIDANCE: Record<string, string> = {
  'Tử Vi': 'tách trách nhiệm tài chính khỏi quyền quyết định thay nhau',
  'Thiên Phủ': 'thống nhất mức dự phòng đủ để thấy yên tâm',
  'Vũ Khúc': 'tôn trọng quyền tự chủ của nhau ngay cả khi cùng hướng tới một mục tiêu',
  'Thiên Tướng': 'nói rõ mức đóng góp vừa sức, tránh tự nhận phần quá lớn',
  'Thái Dương': 'cân nhắc khả năng thực tế trước khi nhận trách nhiệm tài chính',
  'Thái Âm': 'chia sẻ điều khiến mình bất an trước khi đồng ý chi tiêu',
  'Thiên Cơ': 'xác định điều kiện nào thực sự đáng để thay đổi quyết định',
  'Thiên Đồng': 'trao đổi trước về giới hạn chi tiêu khi cả hai đang thoải mái',
  'Thiên Lương': 'phân biệt điều mình muốn giúp với điều mình đủ sức gánh vác',
  'Cự Môn': 'giải thích điều mình đang lo trước khi hỏi thêm về tiền',
  'Liêm Trinh': 'thống nhất điều gì cần trao đổi và điều gì mỗi người được tự quyết',
  'Tham Lang': 'để cảm giác hào hứng lắng xuống trước khi cân nhắc chi phí',
  'Thất Sát': 'hiểu mức rủi ro người kia chấp nhận được trước khi quyết định',
  'Phá Quân': 'cân nhắc cả sự ổn định của người kia khi muốn đổi hướng',
};

export const WORK_BEHAVIORS = {
  lead: v('có thể giúp người thương xác định mục tiêu và kiên trì theo đuổi', 'thường khích lệ người thương tin vào khả năng dẫn dắt của mình', 'dễ đặt kỳ vọng cao khiến người thương cảm thấy bị thúc ép', 'có thể mang thói quen điều hành vào lúc người thương cần được lắng nghe'),
  care: v('biết nâng đỡ tinh thần khi người thương chịu áp lực công việc', 'dễ giúp người thương tìm lại sự tự tin nhờ ghi nhận nỗ lực', 'dễ lo thay cho người thương đến mức tự thấy quá tải', 'có thể ngại nói mình cần hỗ trợ vì sợ người thương thêm lo'),
  think: v('thường giúp người thương nhìn ra nhiều hướng giải quyết', 'biết cùng người thương cân nhắc lợi ích lâu dài của từng lựa chọn', 'dễ mải phân tích mà quên hỏi người thương đang cảm thấy thế nào', 'có thể hỏi quá kỹ khiến người thương tưởng mình không được tin'),
  move: v('sẵn lòng khích lệ người thương thử sức khi có cơ hội', 'có thể giúp người thương bớt ngại thay đổi trong công việc', 'dễ muốn người thương hành động ngay khi vẫn còn phân vân', 'có thể xem nhẹ nhu cầu ổn định của người thương trước thay đổi'),
} as const;

export const FAMILY_BEHAVIORS = [
  { names: ['Thất Sát', 'Phá Quân', 'Tham Lang'], good: ['mang đến sự nồng nhiệt và tinh thần tự do', 'dám bộc lộ tình cảm và đón nhận thay đổi'] },
  { names: ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'], good: ['biết quan tâm một cách nhẹ nhàng và kiên nhẫn', 'đem lại cảm giác yên tâm nhờ sự chu đáo'] },
  { names: ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'], good: ['coi trọng trách nhiệm và sự bền vững', 'có thể làm điểm tựa nhờ sự chín chắn và thực tế'] },
] as const;

export const MINOR_BEHAVIORS = [
  { names: ['Cô Thần', 'Quả Tú'], friction: ['dễ im lặng khiến người thương tưởng mình bị xa lánh', 'có thể muốn được hỏi han nhưng lại tỏ ra không cần ai'], advice: 'nói rõ khi cần thời gian bình tâm' },
  { names: ['Địa Không', 'Địa Kiếp'], friction: ['dễ nghi ngờ tình cảm của người thương khi kỳ vọng không thành', 'có thể vội kết luận về mối quan hệ khi thất vọng'], advice: 'đợi cảm xúc lắng xuống trước khi đánh giá tình cảm của người kia' },
  { names: ['Kình Dương', 'Đà La'], friction: ['dễ giữ ý mình đến mức cả hai khó nhượng bộ', 'có lúc đã hiểu ý người thương nhưng vẫn ngại xuống nước trước'], advice: 'thừa nhận phần có lý trong ý kiến của người kia' },
  { names: ['Hỏa Tinh', 'Linh Tinh'], friction: ['dễ cao giọng khi thấy bị thúc ép', 'có thể vô tình làm người thương tổn thương lúc nóng giận'], advice: 'tạm dừng khi giọng nói bắt đầu gay gắt' },
] as const;

// Each entry describes a tendency of the source towards the recipient.
// Lộc and Khoa describe support. Quyền and Kỵ describe possible friction.
interface Influence {
  topic: string;
  advice: string;
  Lộc: Voices;
  Quyền: Voices;
  Khoa: Voices;
  Kỵ: Voices;
}
export const TRANSFORMATION_BEHAVIORS = {
  self: {
    topic: 'cách nhìn nhận bản thân', advice: 'ghi nhận nỗ lực của người kia trước khi góp ý',
    Lộc: ['dễ giúp người thương tự tin hơn nhờ biết ghi nhận điểm mạnh', 'thường giúp người thương cảm thấy được trân trọng cả khi chưa hoàn hảo'],
    Quyền: ['thích định hướng cho người thương nhưng dễ khiến lời khuyên trở thành áp lực', 'có xu hướng thúc người thương quyết đoán hơn, đôi khi quên để người thương tự chọn'],
    Khoa: ['có thể giúp người thương bình tâm nhìn lại điều đang khiến mình tự nghi ngờ', 'biết lắng nghe để người thương tự nhận ra điều mình thực sự muốn'],
    Kỵ: ['dễ khiến người thương chạnh lòng nếu góp ý quá thẳng vào điều người thương chưa tự tin', 'có thể vô tình làm người thương thấy bị đánh giá khi chú ý đến thiếu sót hơn nỗ lực'],
  },
  love: {
    topic: 'mức độ gắn bó', advice: 'nói rõ điều giúp mỗi người cảm thấy được yêu mà không ép nhau phải đáp lại ngay',
    Lộc: ['hay bày tỏ sự quan tâm khiến người thương thấy an tâm hơn về tình cảm', 'có thể làm người thương thấy gần gũi nhờ sự dịu dàng và sẵn lòng chia sẻ'],
    Quyền: ['thường chủ động định hướng mối quan hệ, đôi khi khiến người thương thấy mình phải theo kịp', 'muốn biết tình cảm sẽ đi đến đâu và có thể vô tình thúc người thương cam kết quá sớm'],
    Khoa: ['biết lắng nghe để người thương nói ra những mong đợi khó bày tỏ', 'có thể giúp người thương phân biệt nỗi lo nhất thời với điều còn thiếu trong tình cảm'],
    Kỵ: ['dễ làm người thương bất an khi ít bộc lộ tình cảm hơn mức người thương mong đợi', 'có thể khiến người thương thấy bị nghi ngờ nếu liên tục tìm kiếm sự bảo đảm'],
  },
  money: {
    topic: 'quan điểm về tiền bạc', advice: 'nói rõ mức chi tiêu khiến mỗi người thấy an tâm và phần nào cần cùng quyết định',
    Lộc: ['thường rộng rãi và giúp người thương bớt áp lực khi nói về tiền', 'có thể giúp người thương nhận ra cơ hội cải thiện thu nhập nhờ sẵn lòng chia sẻ kinh nghiệm'],
    Quyền: ['thích dẫn dắt các quyết định về tiền, dễ khiến người thương thấy bị quản lý', 'muốn giữ quyền định đoạt ưu tiên tài chính nên đôi khi ít để ý đến lựa chọn của người thương'],
    Khoa: ['biết cùng người thương cân nhắc lợi ích và rủi ro tài chính một cách bình tĩnh', 'thường giúp người thương nhận rõ điều nên ưu tiên khi có nhiều băn khoăn về tiền'],
    Kỵ: ['có thể khiến người thương lo lắng nếu tỏ ra quá vô tư về chi tiêu', 'dễ làm người thương chạnh lòng khi lời góp ý về tiền nghe như lời trách về cách sống'],
  },
  work: {
    topic: 'định hướng công việc', advice: 'lắng nghe điều người kia muốn theo đuổi trước khi góp ý về hướng đi',
    Lộc: ['thường nhận ra thế mạnh của người thương và khích lệ đúng lúc', 'có thể giúp người thương vững tin vào con đường nghề nghiệp mình chọn'],
    Quyền: ['thường muốn định hướng cho người thương và dễ đặt kỳ vọng cao về thành quả', 'dễ làm người thương thấy bị thúc ép khi muốn sớm có quyết định về hướng đi nghề nghiệp'],
    Khoa: ['giúp người thương nhìn rõ cái được và mất của từng hướng phát triển', 'biết bình tĩnh cùng người thương xem lại ưu tiên khi công việc gặp trở ngại'],
    Kỵ: ['dễ khiến người thương thấy mình bị xem nhẹ nếu ít chia sẻ khi bận rộn', 'có thể vô tình làm người thương mất tự tin khi chỉ chú ý tới kết quả công việc'],
  },
  kin: {
    topic: 'kỳ vọng của gia đình', advice: 'phân biệt mong muốn của người thân với điều cả hai tự nguyện lựa chọn',
    Lộc: ['thường giúp người thương cảm thấy được đón nhận nhờ tôn trọng tình cảm gia đình', 'dễ tạo cho người thương cảm giác thân thuộc khi biết quý trọng những giá trị người thương gìn giữ'],
    Quyền: ['hay đứng ra dung hòa ý kiến người thân nhưng đôi khi quyết thay người thương', 'có thể khiến người thương thấy bị áp đặt khi lấy nếp nhà mình làm chuẩn'],
    Khoa: ['biết cùng người thương phân biệt trách nhiệm với gia đình và áp lực phải làm hài lòng mọi người', 'có thể giúp người thương nhìn sự khác biệt giữa hai gia đình một cách bình thản hơn'],
    Kỵ: ['dễ làm người thương khó xử nếu đặt mong muốn của gia đình lên trước cảm nhận của người thương', 'có thể khiến người thương chạnh lòng khi vô tình so sánh cách cư xử của hai bên'],
  },
  home: {
    topic: 'nếp sống và không gian riêng', advice: 'thống nhất điều cần tôn trọng trong sinh hoạt và dành chỗ cho thói quen riêng',
    Lộc: ['có thể giúp người thương thấy thư thái khi tôn trọng những thói quen riêng', 'biết quan tâm đến điều khiến người thương cảm thấy an toàn và thoải mái'],
    Quyền: ['thường muốn sắp xếp nếp sống chung theo cách mình thấy hợp lý, dễ làm người thương thấy gò bó', 'có thể lấn át ý kiến của người thương khi muốn tự định đoạt chuyện nơi ở'],
    Khoa: ['giúp người thương cân nhắc giữa nhu cầu ổn định và mong muốn thay đổi', 'biết lắng nghe để cùng người thương tìm cách dung hòa những thói quen khác nhau'],
    Kỵ: ['có thể khiến người thương tủi thân nếu coi sự chăm chút của người thương là điều đương nhiên', 'dễ làm người thương thấy thiếu khoảng riêng khi mong hai người có cùng nếp sinh hoạt'],
  },
  children: {
    topic: 'quan điểm nuôi dạy trẻ', advice: 'trao đổi về giá trị muốn truyền cho trẻ trước khi bàn tới nguyên tắc cụ thể',
    Lộc: ['có thể giúp người thương thoải mái bày tỏ mong muốn về chuyện con cái', 'thường khích lệ người thương tin vào khả năng chăm sóc và nâng đỡ trẻ'],
    Quyền: ['dễ muốn đặt ra nguyên tắc dạy trẻ mà chưa hiểu hết quan điểm của người thương', 'có thể gây áp lực cho người thương khi quá kiên quyết về cách giáo dục trẻ'],
    Khoa: ['có thể giúp người thương cân nhắc khi nào nên bảo vệ trẻ và khi nào nên để trẻ tự lập', 'có thể giúp người thương hiểu nhu cầu của trẻ từ nhiều góc nhìn'],
    Kỵ: ['dễ làm người thương lo lắng nếu xem nhẹ những băn khoăn về việc nuôi dạy trẻ', 'có thể khiến người thương cảm thấy bị phán xét khi hai người khác quan điểm về kỷ luật'],
  },
  social: {
    topic: 'các mối quan hệ bên ngoài', advice: 'nói rõ nhu cầu riêng tư và mức độ chia sẻ khiến cả hai thấy yên tâm',
    Lộc: ['dễ giúp người thương tự tin hơn khi mở rộng các mối quan hệ', 'có thể mang đến cho người thương những cơ hội thuận lợi qua sự kết nối với người khác'],
    Quyền: ['thích chủ động trong giao tiếp và đôi khi muốn người thương cũng theo cách của mình', 'có thể làm người thương thấy mất tự do khi muốn can thiệp vào các quan hệ riêng'],
    Khoa: ['giúp người thương bình tĩnh xem xét những ý kiến trái chiều từ bên ngoài', 'biết lắng nghe để người thương tự cân nhắc nên tin vào lời khuyên nào'],
    Kỵ: ['dễ khiến người thương bất an nếu ít chia sẻ về những mối quan hệ riêng', 'có thể làm người thương thấy bị bỏ quên khi quá chú tâm đến người khác'],
  },
  health: {
    topic: 'cách quan tâm khi căng thẳng', advice: 'cho nhau biết khi nào cần được lắng nghe và khi nào cần khoảng lặng',
    Lộc: ['thường tạo cho người thương cảm giác được chăm sóc mà không cần gắng gượng', 'có thể giúp người thương nhẹ lòng nhờ đón nhận cả những lúc người thương yếu đuối'],
    Quyền: ['dễ muốn lo thay cho người thương đến mức sự quan tâm trở thành sức ép', 'có thể khiến người thương thấy bị kiểm soát khi quá quyết liệt về cách chăm sóc bản thân'],
    Khoa: ['biết lắng nghe để người thương nhận ra điều đang khiến mình quá tải', 'có thể cùng người thương bình tĩnh tìm cách giảm bớt áp lực'],
    Kỵ: ['dễ làm người thương chạnh lòng nếu thu mình khi căng thẳng mà không giải thích', 'có thể khiến người thương thấy nỗi mệt mỏi của mình chưa được thấu hiểu'],
  },
} as const satisfies Record<string, Influence>;

const PALACE_GROUP: Record<string, keyof typeof TRANSFORMATION_BEHAVIORS> = {
  'Mệnh': 'self',
  'Phu Thê': 'love',
  'Tài Bạch': 'money',
  'Quan Lộc': 'work',
  'Phúc Đức': 'kin',
  'Phụ Mẫu': 'kin',
  'Huynh Đệ': 'kin',
  'Điền Trạch': 'home',
  'Tử Tức': 'children',
  'Thiên Di': 'social',
  'Nô Bộc': 'social',
  'Tật Ách': 'health',
};

export function influenceFor(palace: string) {
  return TRANSFORMATION_BEHAVIORS[PALACE_GROUP[palace === 'Tử Nữ' ? 'Tử Tức' : palace]];
}
