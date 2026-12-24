// Before a trip: the meals of the inn, each with a price, and the rules of the harder levels (Bậc)
// of the old dungeon. dungeon.js and journey.js read them; nothing here draws.
(() => {
  'use strict';
  // ---- Before the run: one meal, always with a price --------------------------------------------
  const MEALS = {
    khong: {name: 'Bụng Đói', good: 'Không được gì', bad: 'Không mất gì'},
    xoi: {name: 'Xôi Gấc', good: '+35 máu tối đa', bad: 'Chạy chậm hơn 8%', need: 'bep'},
    ot: {name: 'Ớt Chỉ Thiên', good: 'Sát thương +20%', bad: 'Máu tối đa −20%', need: 'bep'},
    tra: {name: 'Trà Đặc', good: 'Q hồi nhanh hơn 30%', bad: 'Không có giáp', need: 'bep', cost: 25},
    banh: {name: 'Bánh Mì Kẹp Xu', good: 'Bắt đầu với 25 xu', bad: 'Hàng xén bán đắt hơn 25%', need: 'bep', cost: 25},
    chao: {name: 'Cháo Loãng', good: 'Phòng sạch hồi máu gấp đôi', bad: 'Tim trên đường hồi một nửa', need: 'bep', cost: 30},
    lau: {name: 'Lẩu Thập Cẩm', good: 'Chạy nhanh hơn 12%', bad: 'Quái khỏe hơn 12%', need: 'bep', cost: 45}
  };

  // ---- Levels (Bậc): each one adds a rule to all the ones before it -----------------------------
  const TIERS = [
    {name: 'Bậc 0', text: 'Hầm như mọi ngày'},
    {name: 'Quái Khỏe', text: 'Quái nhiều máu hơn 15% và đánh đau hơn 10%'},
    {name: 'Đầu Đàn', text: 'Phòng đánh nào cũng có một con Đầu Đàn'},
    {name: 'Trùm Thuộc Bài', text: 'Trùm dùng đòn của giai đoạn hai ngay từ đầu'},
    {name: 'Đói', text: 'Phòng sạch chỉ hồi một nửa máu'},
    {name: 'Cờ Rách', text: 'Vào hầm không có Cờ Hồi Sinh'},
    {name: 'Vững Như Đá', text: 'Trùm khó vỡ Thế hơn và đứng dậy sớm hơn'},
    {name: 'Đuốc Tàn', text: 'Hầm tối hẳn, mỗi đợt quái đông hơn 20%'},
    {name: 'Vua Trở Về', text: 'Trùm cuối gọi tinh anh ở giai đoạn ba'}
  ];

  globalThis.DungeonPrep = {MEALS, TIERS};
})();
