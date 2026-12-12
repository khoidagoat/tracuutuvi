import type {LoveTimingSignal} from './tuvi-love-timing';
export function describeLoveYear(positive:LoveTimingSignal|undefined,caution:LoveTimingSignal|undefined,score:number,adult:boolean){
 const id=positive?.id??'';
 const kind=id.startsWith('visit-')?'commitment':id.startsWith('joy-')||/Hồng Loan|Đào Hoa|Thiên Hỷ/.test(id)?'meeting':/Lộc/.test(id)?'support':/Khoa/.test(id)?'understanding':'pace';
 const opportunity={
  commitment:'Trọng tâm năm nghiêng về việc xác định mình muốn gắn bó đến đâu, thay vì chỉ duy trì cảm giác gần gũi.',
  meeting:'Khả năng mở rộng kết nối đáng chú ý hơn, nhưng sự hấp dẫn ban đầu vẫn cần được kiểm chứng qua thời gian tìm hiểu.',
  support:'Sự giúp đỡ và cảm giác được đón nhận có thể giúp tình cảm tiến triển, nhất là khi hai người chia sẻ rõ giới hạn cho và nhận.',
  understanding:'Đây là nhịp phù hợp để tháo gỡ băn khoăn, nói về khác biệt và xem hai người có thể tìm được tiếng nói chung hay không.',
  pace:'Sự tương đồng giúp dễ bắt đầu trao đổi, còn khả năng tiến xa vẫn phụ thuộc vào mức sẵn sàng thực tế.',
 }[kind];
 const warning=caution?.id.startsWith('ky-')?'Kỳ vọng khó nói có thể thành hiểu lầm, nên sự đồng thuận cần được làm rõ trước khi tăng mức cam kết.'
  :caution?.reason.includes('Cô Thần')||caution?.reason.includes('Quả Tú')?'Nhu cầu gần gũi và nhu cầu được yên một mình có thể lệch nhau, nên tránh lấy sự ít bộc lộ làm thước đo tình cảm.'
  :caution?.reason.includes('Địa Không')||caution?.reason.includes('Địa Kiếp')?'Cảm xúc dễ đổi mạnh khi thực tế khác mong đợi, cần tránh quyết định về quan hệ ngay lúc thất vọng.'
  :'Áp lực riêng có thể khiến khả năng lắng nghe giảm xuống, nên dành chỗ để người kia nói rõ điều đang bận lòng.';
 const explanation=score>=64?`${positive?.reason??'Chưa có một tín hiệu thuận riêng lẻ đủ nổi bật.'} ${caution&&caution.points>=10?warning:opportunity}`
  :`${caution?.reason??'Các tín hiệu trong năm chưa cùng tập trung vào một hướng tình cảm rõ.'} ${positive?opportunity:'Có thể tiếp tục tìm hiểu mà chưa đặt thời hạn phải có một quyết định lớn.'}`;
 if(!adult)return {explanation,guidance:'Ưu tiên nhận biết cảm xúc, tình bạn và sự an toàn trong giao tiếp, đồng thời giữ nhịp học tập phù hợp với lứa tuổi.'};
 if(score<48)return {explanation,guidance:caution?.id.startsWith('ky-')?'Nếu đang tìm hiểu, cần làm rõ điều mỗi người thực sự muốn trước khi tiến xa. Nếu đã có đôi, ưu tiên gỡ hiểu lầm thay vì dùng lời hứa để lấp sự bất an.'
   :caution?.reason.includes('Cô Thần')||caution?.reason.includes('Quả Tú')?'Nếu độc thân, không cần ép mình mở lòng khi còn dè dặt. Nếu đã có đôi, nói rõ khoảng riêng cần thiết giúp tránh cảm giác bị xa lánh.'
   :'Nên ổn định tâm thế trước khi quyết định về tình cảm; sự thất vọng nhất thời chưa đủ để xác định toàn bộ giá trị một mối quan hệ.'};
 const guides={
  commitment:'Nếu độc thân, nên nhận diện rõ kiểu quan hệ mình sẵn sàng xây dựng. Nếu đã có đôi, có thể bàn về công khai, cam kết hoặc cưới hỏi khi cả hai cùng sẵn sàng và đủ điều kiện.',
  meeting:'Nếu độc thân, thuận để mở rộng giao tiếp và tìm hiểu người mới. Nếu đã có đôi, nên vun lại sức hút và cảm giác muốn khám phá nhau, thay vì mặc nhiên hiểu nhãn sáng duyên là năm cưới.',
  support:'Nếu độc thân, có thể dễ mở lòng khi được động viên và đối xử rộng rãi. Nếu đã có đôi, thuận để bàn về cách hỗ trợ nhau, đồng thời giữ quyền tự chủ của mỗi người.',
  understanding:'Nếu độc thân, những trao đổi có chiều sâu giúp nhận rõ sự phù hợp. Nếu đã có đôi, nên tháo gỡ điều chưa thống nhất trước khi chuyển sang một cam kết lớn hơn.',
  pace:'Nếu còn độc thân, có thể tìm hiểu từ những điểm tương đồng. Nếu đang gắn bó, cần xem cả kỳ vọng lâu dài thay vì chỉ dựa vào cảm giác hợp ở hiện tại.',
 };
 return {explanation,guidance:score>=64?guides[kind]:`${guides[kind]} Nhịp năm chưa đủ tập trung để cần thúc đẩy tiến độ.`};
}
