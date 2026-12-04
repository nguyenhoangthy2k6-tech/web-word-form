# Luyện Word Form

Trang web giúp học sinh ôn luyện dạng bài **Word Form** (chia dạng đúng của từ) trong tiếng Anh.

- Học sinh tự gõ câu trả lời vào chỗ trống trong câu.
- Bấm **Kiểm tra** (hoặc Enter) để biết ngay đúng/sai, đáp án đúng, nghĩa tiếng Việt và lời giải thích.
- Có **Gợi ý** (loại từ cần điền + 2 chữ cái đầu), nhận diện lỗi chính tả gần đúng.
- Lọc theo mức độ (Cơ bản / Trung bình / Nâng cao), loại từ (danh từ, tính từ, trạng từ, động từ) và số câu.
- Màn hình tổng kết: điểm, danh sách câu sai kèm giải thích, nút **Làm lại câu sai**.

## Giáo viên tự soạn đề

Mở thẻ **Giáo viên soạn đề**, dán danh sách câu hỏi (mỗi dòng một câu, không đánh số):

```
I am {{beautiful}} (beauty)
He drove {{carelessly}} and had an accident. (care)
I'm {{dissatisfied/unsatisfied}} with my results. (satisfy)
His {{absence}} surprised everyone. (absent) // Sau "His" cần danh từ. absent → absence.
```

- `{{ }}` chứa đáp án; nhiều đáp án đúng ngăn bằng `/`.
- `( )` ở cuối câu là từ gốc.
- Sau `//` là lời giải thích riêng (không bắt buộc). Nếu bỏ trống, trang **tự sinh lời giải thích** dựa vào vị trí chỗ trống (sau to be, sau mạo từ, trước "of", sau động từ khuyết thiếu…) và hậu tố/tiền tố của đáp án.
- **Kiểm tra đề** báo dòng nào viết sai định dạng và cho xem trước từng câu kèm lời giải thích.
- **Giao đề và làm bài** chuyển sang chế độ luyện với đề vừa soạn (giữ nguyên thứ tự, hoặc xáo trộn nếu chọn). Đề được lưu trong trình duyệt.
- **Sao chép đề** để gửi cho học sinh dán vào; khi trang chạy trên web (ví dụ GitHub Pages) có thêm nút **Sao chép link cho học sinh**: học sinh mở link là vào làm ngay đề đó.

## Chạy

Không cần cài đặt: mở `index.html` bằng trình duyệt. Có thể bật GitHub Pages (Settings → Pages → branch) để chia sẻ cho học sinh.

## Thêm câu hỏi

Sửa `data.js`, mỗi câu là một object:

```js
{s:"She is a very ___ student.", w:"CREATE", a:["creative"], t:"adj", l:1, m:"sáng tạo",
 e:"Sau “very” và trước danh từ cần tính từ. create (v) → creative (adj)."}
```

`s` câu có `___`, `w` từ gốc, `a` các đáp án chấp nhận, `t` loại từ (`n`/`adj`/`adv`/`v`), `l` mức độ 1–3, `m` nghĩa, `e` giải thích.
