import type { BehaviorContext } from './tuvi-couple-voices';
type Group = 'lead' | 'care' | 'think' | 'move';
type Motive = { good: string; friction: string };
export const RELATIONSHIP_MOTIVES: Record<BehaviorContext, Record<Group, Motive>> = {
  self: {
    lead: { good: 'sự nhất quán giúp mình tin rằng có thể dựa vào nhau', friction: 'cảm giác không được công nhận dễ chạm tới lòng tự trọng' },
    care: { good: 'sự an tâm đến từ việc được lắng nghe mà không phải giữ ý', friction: 'càng sợ mất hòa khí càng dễ giấu điều mình chưa hài lòng' },
    think: { good: 'hiểu được lý do của nhau giúp giảm nhu cầu phải đoán ý', friction: 'cố tìm lời giải thật rõ đôi khi khiến cảm xúc bị xem nhẹ' },
    move: { good: 'được tự nguyện lựa chọn khiến sự gắn bó có ý nghĩa hơn', friction: 'cảm giác bị bó buộc dễ dẫn tới phản ứng quyết liệt' },
  },
  partner: {
    lead: { good: 'tình yêu trở nên đáng tin khi hai người biết giữ lời và ghi nhận nhau', friction: 'mong được coi trọng có thể biến thành mong người kia phải nghe theo' },
    care: { good: 'sự dịu dàng cho phép bộc lộ cả những nhu cầu khó nói', friction: 'nhường nhịn mà không nói rõ giới hạn dễ tích tụ thành tủi thân' },
    think: { good: 'được trao đổi thẳng thắn giúp thấy mình thực sự được thấu hiểu', friction: 'sự ngập ngừng của người kia có thể bị hiểu thành thiếu chân thành' },
    move: { good: 'sự gần gũi bền hơn khi mỗi người vẫn giữ được nét riêng', friction: 'mong tình cảm luôn mới mẻ dễ khiến sự ổn định bị hiểu thành nhàm chán' },
  },
  money: {
    lead: { good: 'có định hướng rõ giúp yên tâm khi cùng chịu trách nhiệm tài chính', friction: 'người gánh vác nhiều dễ mặc nhiên muốn có tiếng nói lớn hơn về tiền' },
    care: { good: 'tiền thường gắn với cảm giác an toàn và khả năng chăm lo cho người thân', friction: 'ngại gây áp lực cho người kia có thể khiến giới hạn tài chính không được nói rõ' },
    think: { good: 'nắm rõ lợi ích và rủi ro giúp tự tin với cách sử dụng nguồn lực', friction: 'muốn tính hết mọi khả năng dễ dẫn tới chần chừ hoặc liên tục xem lại lựa chọn' },
    move: { good: 'quyền thử hướng mới tạo động lực tìm kiếm cơ hội phát triển', friction: 'sự hào hứng trước cơ hội có thể lấn át việc cân nhắc sức chịu rủi ro' },
  },
  home: {
    lead: { good: 'vai trò và trách nhiệm rõ ràng giúp cảm thấy tổ ấm có chỗ dựa', friction: 'nếp sống mình cho là hợp lý dễ bị biến thành yêu cầu dành cho cả nhà' },
    care: { good: 'cảm giác thuộc về đến từ sự quan tâm và tôn trọng khoảng riêng', friction: 'cố đáp ứng kỳ vọng của người thân dễ làm nhu cầu cá nhân bị gác lại' },
    think: { good: 'hiểu nguồn gốc mỗi thói quen giúp chấp nhận khác biệt giữa hai gia đình', friction: 'giải thích quá kỹ về cách sống có thể khiến người nghe thấy nếp nhà mình bị xét nét' },
    move: { good: 'sự linh hoạt giúp thích nghi với những giai đoạn sống khác nhau', friction: 'thay đổi quá nhanh dễ khiến người cần sự ổn định cảm thấy mất an toàn' },
  },
  children: {
    lead: { good: 'giới hạn nhất quán giúp trẻ hiểu trách nhiệm và có người lớn để tin cậy', friction: 'mong trẻ tiến bộ có thể khiến kỳ vọng vượt quá khả năng ở từng giai đoạn' },
    care: { good: 'cảm giác được đón nhận giúp trẻ dám bộc lộ nhu cầu và tìm kiếm hỗ trợ', friction: 'muốn tránh cho trẻ buồn có thể làm giới hạn trở nên thiếu nhất quán' },
    think: { good: 'được giải thích và đặt câu hỏi giúp trẻ học cách suy nghĩ độc lập', friction: 'mong trẻ hiểu lý lẽ ngay dễ bỏ qua việc trẻ cần thời gian ổn định cảm xúc' },
    move: { good: 'có chỗ để thử và sai giúp trẻ tự nhận ra sở thích cùng khả năng của mình', friction: 'sự cởi mở thiếu giới hạn rõ có thể làm trẻ khó biết điều gì cần tuân theo' },
  },
};
export const CROSS_MEANINGS = {
  Lộc: ['Khi cảm thấy được cho đi một cách tự nguyện, người nhận thường bớt phòng thủ và dễ đón nhận thiện ý hơn', 'Sự rộng rãi có giá trị lâu dài khi người được quan tâm vẫn có thể nói điều mình thực sự cần'],
  Quyền: ['Điểm dễ vướng là người muốn giúp chú ý đến kết quả, trong khi người nhận lại cần được giữ quyền lựa chọn', 'Sự kiên quyết có thể tạo động lực, nhưng cũng khiến người nghe thu mình nếu chưa thấy ý kiến của mình được cân nhắc'],
  Khoa: ['Sự bình tĩnh giúp tách điều đang lo khỏi điều đã xảy ra, nhờ đó cuộc trao đổi bớt bị dẫn dắt bởi cảm xúc nhất thời', 'Được nghe mà không bị thúc ép tìm câu trả lời ngay giúp người đang phân vân tự sắp xếp lại suy nghĩ'],
  Kỵ: ['Kỳ vọng càng khó nói rõ càng dễ khiến người nhận suy diễn ý nghĩa của lời góp ý hoặc sự im lặng', 'Cảm giác bị xem nhẹ thường xuất hiện khi nhu cầu được quan tâm khác với cách người kia thể hiện thiện ý'],
} as const;
