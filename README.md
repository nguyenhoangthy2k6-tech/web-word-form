# Luyện Word Form

Trang web giúp học sinh ôn luyện dạng bài **Word Form** (chia dạng đúng của từ) trong tiếng Anh.

- Học sinh tự gõ câu trả lời vào chỗ trống trong câu.
- Bấm **Kiểm tra** (hoặc Enter) để biết ngay đúng/sai, đáp án đúng, nghĩa tiếng Việt và lời giải thích.
- Có **Gợi ý** (loại từ cần điền + 2 chữ cái đầu), nhận diện lỗi chính tả gần đúng.
- Lọc theo mức độ (Cơ bản / Trung bình / Nâng cao), loại từ (danh từ, tính từ, trạng từ, động từ) và số câu.
- Màn hình tổng kết: điểm, danh sách câu sai kèm giải thích, nút **Làm lại câu sai**.

## Chạy

Không cần cài đặt: mở `index.html` bằng trình duyệt. Có thể bật GitHub Pages (Settings → Pages → branch) để chia sẻ cho học sinh.

## Thêm câu hỏi

Sửa `data.js`, mỗi câu là một object:

```js
{s:"She is a very ___ student.", w:"CREATE", a:["creative"], t:"adj", l:1, m:"sáng tạo",
 e:"Sau “very” và trước danh từ cần tính từ. create (v) → creative (adj)."}
```

`s` câu có `___`, `w` từ gốc, `a` các đáp án chấp nhận, `t` loại từ (`n`/`adj`/`adv`/`v`), `l` mức độ 1–3, `m` nghĩa, `e` giải thích.
