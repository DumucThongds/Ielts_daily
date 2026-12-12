/** Rubric rút gọn để tự chấm, diễn giải từ band descriptors công khai của IELTS. */
export const WRITING_RUBRIC: { key: string; name: string; levels: Record<number, string> }[] = [
  { key: "TR", name: "Task Achievement / Task Response", levels: { 5: "Trả lời một phần đề, ý chưa phát triển", 6: "Trả lời đủ đề, quan điểm có nhưng đôi chỗ chưa rõ", 7: "Trả lời đủ mọi phần, quan điểm rõ, ý được phát triển", 8: "Phát triển ý đầy đủ, lập luận chặt chẽ" } },
  { key: "CC", name: "Coherence and Cohesion", levels: { 5: "Có bố cục nhưng ý nhảy cóc, từ nối lặp", 6: "Mạch lạc, từ nối đôi chỗ máy móc", 7: "Sắp xếp logic, mỗi đoạn một ý chính rõ", 8: "Liên kết tự nhiên, chia đoạn hợp lý" } },
  { key: "LR", name: "Lexical Resource", levels: { 5: "Từ vựng hạn chế, lỗi gây khó hiểu", 6: "Đủ dùng, có thử từ ít phổ biến nhưng còn sai", 7: "Dùng được từ ít phổ biến, collocation, ít lỗi", 8: "Từ vựng phong phú, chính xác" } },
  { key: "GRA", name: "Grammatical Range and Accuracy", levels: { 5: "Câu phức hạn chế, lỗi thường xuyên", 6: "Có câu phức, lỗi vẫn hay gặp nhưng không cản trở hiểu", 7: "Nhiều câu phức, phần lớn câu không lỗi", 8: "Đa dạng, rất ít lỗi" } },
];
export const SPEAKING_RUBRIC: { key: string; name: string; levels: Record<number, string> }[] = [
  { key: "FC", name: "Fluency and Coherence", levels: { 5: "Hay ngập ngừng, ý rời rạc", 6: "Nói được dài, đôi lúc ngập ngừng", 7: "Nói dài dễ dàng, liên kết tốt", 8: "Trôi chảy, hiếm khi ngập ngừng" } },
  { key: "LR", name: "Lexical Resource", levels: { 5: "Đủ từ cho chủ đề quen", 6: "Biết diễn đạt lại khi bí từ", 7: "Dùng từ ít phổ biến, collocation", 8: "Từ vựng linh hoạt, chính xác" } },
  { key: "GRA", name: "Grammatical Range and Accuracy", levels: { 5: "Câu đơn là chính, lỗi thường xuyên", 6: "Có câu phức, lỗi vẫn hay gặp", 7: "Nhiều câu phức, phần lớn không lỗi", 8: "Đa dạng, rất ít lỗi" } },
  { key: "P", name: "Pronunciation", levels: { 5: "Đôi khi khó hiểu", 6: "Dễ hiểu, ngữ điệu hạn chế", 7: "Dễ hiểu, trọng âm và ngữ điệu tốt", 8: "Tự nhiên, rõ ràng suốt bài" } },
];
