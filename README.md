# Luyện Word Form

Trang web giúp học sinh ôn luyện dạng bài **Word Form** (chia dạng đúng của từ) trong tiếng Anh.

- Học sinh tự gõ câu trả lời vào chỗ trống trong câu.
- Bấm **Kiểm tra** (hoặc Enter) để biết ngay đúng/sai, đáp án đúng, nghĩa tiếng Việt và lời giải thích.
- Có **Gợi ý** (loại từ cần điền + 2 chữ cái đầu), nhận diện lỗi chính tả gần đúng.
- Lọc theo mức độ (Cơ bản / Trung bình / Nâng cao), loại từ (danh từ, tính từ, trạng từ, động từ) và số câu.
- **Âm thanh**: tiếng "ting ting" khi đúng, tiếng trầm khi sai, đoạn nhạc ngắn khi đạt từ 80% trở lên; nút **Âm thanh: bật/tắt** (trang ghi nhớ lựa chọn).
- Màn hình tổng kết: điểm, danh sách câu sai kèm giải thích, nút **Làm lại câu sai**.

## Giáo viên tự soạn đề

Mở thẻ **Giáo viên soạn đề**, dán danh sách câu hỏi (mỗi dòng một câu, không đánh số):

```
I am {{beautiful}} (beauty)
He drove {{carelessly}} and had an accident. (care)
I'm {{dissatisfied/unsatisfied}} with my results. (satisfy)
His {{absence}} surprised everyone. (absent) // sự vắng mặt của cậu ấy // absent là tính từ
```

- `{{ }}` chứa đáp án; nhiều đáp án đúng ngăn bằng `/`.
- `( )` ở cuối câu là từ gốc.
- Sau `//` thứ nhất: nghĩa tiếng Việt của cụm (không bắt buộc). Sau `//` thứ hai: ghi chú riêng (không bắt buộc).
- Trang **tự sinh lời giải thích** theo 3 mục, mục nào không liên quan thì bỏ:
  1. **Từ loại**: loại từ, cách biến đổi từ gốc, dấu hiệu vị trí (sau to be, sau mạo từ, trước "of"…).
  2. **Bổ nghĩa & nghĩa cụm**: từ cần điền bổ nghĩa cho từ nào / vai trò trong câu, kèm cụm từ và nghĩa tiếng Việt (lấy từ phần `//`).
  3. **Đuôi s/es/ed/ing**: vì sao thêm (hoặc không thêm) -s/-es/-ed/-ing, có lập luận dựa trên dấu hiệu trong câu:
     - danh từ làm chủ ngữ thêm -s vì là số nhiều → bằng chứng: động từ theo sau không thêm -s / là are, were, have;
     - danh từ không thêm -s vì động từ theo sau là is, was, has hoặc có thêm -s; hoặc vì có a/an/each/every đứng trước;
     - danh từ thêm -s vì có many/these/all/thousands of/one of the… đứng trước;
     - động từ thêm -s/-es vì chủ ngữ là ngôi thứ ba số ít (nêu rõ chủ ngữ) ở thì hiện tại đơn, kèm dấu hiệu thời gian nếu có;
     - động từ không thêm -s vì chủ ngữ là I/you/we/they/danh từ số nhiều, hoặc vì đứng sau can/should/to/don't;
     - -ed: quá khứ đơn (nêu dấu hiệu như “last week”), bị động, thì hoàn thành; -ing: sau giới từ, sau enjoy/avoid…, thì tiếp diễn; kèm quy tắc chính tả (y → ies, -es sau s/sh/ch/x/z/o).
- **Sửa giải thích trực tiếp**: sau khi bấm **Kiểm tra đề**, mỗi câu có nút **Sửa giải thích** để sửa từng mục (nghĩa cụm, từ loại, bổ nghĩa, đuôi, ghi chú); để trống một mục là ẩn mục đó; **Khôi phục bản tự động** để bỏ phần đã sửa. Khi đang làm thử đề cũng sửa được ngay dưới câu. Phần sửa được ghi vào cuối dòng của câu dạng `// Từ loại: …`, `// Đuôi: …`, nên vẫn còn khi sao chép đề hay gửi link.
- **Kiểm tra đề** báo dòng nào viết sai định dạng và cho xem trước từng câu kèm lời giải thích.
- **Giao đề và làm bài** chuyển sang chế độ luyện với đề vừa soạn (giữ nguyên thứ tự, hoặc xáo trộn nếu chọn). Đề được lưu trong trình duyệt.
- **Sao chép đề** để gửi cho học sinh dán vào; khi trang chạy trên web (ví dụ GitHub Pages) có thêm nút **Sao chép link cho học sinh**: học sinh mở link là vào làm ngay đề đó, ở **chế độ học sinh**: không thấy thẻ Giáo viên soạn đề, ô chọn nguồn/mức độ, nút Sửa giải thích. Link được nén (ngắn hơn khoảng 35%), và có nút **Rút gọn thêm (is.gd)** để tạo link ngắn dạng `https://is.gd/abc123` (link này gửi nội dung đề tới dịch vụ is.gd; is.gd nhận tối đa 5000 ký tự).

## Chạy

Không cần cài đặt: mở `index.html` bằng trình duyệt. Có thể bật GitHub Pages (Settings → Pages → branch) để chia sẻ cho học sinh.

## Thêm câu hỏi

Sửa `data.js`, mỗi câu là một object:

```js
{s:"She is a very ___ student.", w:"CREATE", a:["creative"], t:"adj", l:1, m:"sáng tạo",
 x:{tl:"Tính từ (adj): create (v) → creative (adj).",
    bn:"Bổ nghĩa cho danh từ “student”. Cụm: a very creative student = một học sinh rất sáng tạo.",
    du:""}}
```

`s` câu có `___`, `w` từ gốc, `a` các đáp án chấp nhận, `t` loại từ (`n`/`adj`/`adv`/`v`), `l` mức độ 1–3, `m` nghĩa, `x` giải thích theo mục: `tl` từ loại, `bn` bổ nghĩa + nghĩa cụm, `du` vì sao thêm -s/-es/-ed/-ing (để trống nếu không liên quan).
