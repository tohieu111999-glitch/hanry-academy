# Cách đang dùng: ElevenLabs (không cần Azure)

1. Cloudflare → **Workers & Pages** → `hanry-tts` → **Edit code**: xoá hết, dán toàn bộ `worker.js` mới → **Deploy**.
2. `hanry-tts` → **Settings** → **Variables and Secrets** → **+ Add**: Type **Secret**, tên `ELEVEN_KEY`, giá trị = API key ElevenLabs (elevenlabs.io → Developers → API Keys) → **Deploy**.
3. (Nên làm, để không đọc lại câu cũ tốn ký tự) Cloudflare → **R2** → **Create bucket** `hanry-tts-audio`; rồi `hanry-tts` → **Settings** → **Bindings** → **+ Add** → **R2 bucket**: tên biến `AUDIO`, chọn bucket đó → **Deploy**.

Giọng: nữ chính Anna Su, nữ phụ Lucy, nam Kevin Tu (đổi trong bảng `ELEVEN` đầu file `worker.js`). Gói Creator ~247.000 ký tự/tháng; mỗi câu chỉ tốn ký tự lần đầu. Hết hạn mức thì web tự dùng giọng máy.

---

# (Cách cũ) Azure
# Bật giọng đọc cố định (giọng Đài Loan của Microsoft) cho Hanry Academy

Sau khi làm xong, **mọi chỗ đọc trên web** (từ điển, từ vựng, câu ví dụ, bài đăng, bài giáo viên tải lên, nghe chép, nhập vai…) dùng cùng một giọng Đài Loan cố định:

- **HsiaoChen** (nữ) là giọng chính;
- **YunJhe** (nam) và **HsiaoYu** (nữ) dùng cho nhân vật trong hội thoại.

Web không dùng giọng Google hay giọng có sẵn trên máy người xem nữa.

Cần 2 tài khoản, **khoảng 15 phút**, làm 1 lần:

| Bước | Dịch vụ | Dùng để | Chi phí |
|---|---|---|---|
| A | Microsoft Azure | Tạo giọng đọc | Gói **Free F0**: 500.000 ký tự/tháng miễn phí. Hết hạn mức thì tạm ngừng tới tháng sau, **không tự trừ tiền** |
| B | Cloudflare | Máy chủ nhỏ giữ khoá bí mật và lưu lại câu đã đọc | Miễn phí (100.000 lượt/ngày) |

Câu nào đã đọc sẽ được lưu lại, lần sau phát lại không tốn ký tự Azure.

---

## A. Lấy khoá Azure

1. Vào **https://portal.azure.com** và đăng nhập bằng tài khoản Microsoft (Outlook/Hotmail cũng được).
   - Nếu chưa có gói Azure, bấm **Start free / Dùng thử miễn phí**.
   - Azure có thể yêu cầu số điện thoại và thẻ để xác minh danh tính. Dùng gói F0 thì không bị trừ tiền.
2. Ở ô tìm kiếm trên cùng, gõ **Speech**. Chọn **Speech services** (thuộc *Azure AI services*), rồi bấm **+ Create**.
3. Điền như sau:
   - **Subscription:** để mặc định.
   - **Resource group:** bấm *Create new*, gõ `hanry`.
   - **Region:** `East Asia` (hoặc `Southeast Asia`).
   - **Name:** ví dụ `hanry-tts` (tên phải là duy nhất, trùng thì thêm số).
   - **Pricing tier:** **Free F0** ← quan trọng.
4. Bấm **Review + create**, rồi bấm **Create**, chờ khoảng 1 phút và bấm **Go to resource**.
5. Ở menu trái, chọn **Keys and Endpoint** (đôi khi nằm trong *Resource Management*). Chép 2 thứ:
   - **KEY 1**: một chuỗi dài;
   - **Location/Region**: ví dụ `eastasia`.

> ⚠️ KEY 1 là khoá bí mật: **không gửi qua chat, không dán vào web**, chỉ dán vào Cloudflare ở bước B4.

## B. Tạo máy chủ đọc trên Cloudflare

1. Vào **https://dash.cloudflare.com/sign-up** và tạo tài khoản bằng email (không cần thẻ).
2. Ở menu trái, chọn **Workers & Pages** → **Create** → **Create Worker** (mẫu *Hello World*).
   - Đặt tên: `hanry-tts`.
   - Bấm **Deploy**.
3. Bấm **Edit code**. Xoá hết mã mẫu, rồi dán **toàn bộ** nội dung file [`worker.js`](worker.js) trong thư mục này. Bấm **Deploy**.
4. Quay lại trang của worker → **Settings** → **Variables and Secrets** → **+ Add**. Thêm 2 biến:
   - `AZURE_KEY`: **Type = Secret**, **Value** = KEY 1 ở bước A5.
   - `AZURE_REGION`: **Type = Text**, **Value** = vùng ở bước A5 (ví dụ `eastasia`).

   Bấm **Deploy** (hoặc *Save*).
5. Chép địa chỉ của worker, có dạng `https://hanry-tts.<tên-của-anh>.workers.dev`.
6. Thử: mở trình duyệt, dán địa chỉ rồi thêm `/?t=你好` vào cuối.
   - Nghe thấy "你好" là xong.
   - Nếu hiện chữ `azure 401`: KEY 1 sai. Nếu hiện `azure 404` hoặc lỗi kết nối: sai vùng.

## C. Bật trên web

1. Đăng nhập web bằng tài khoản admin → **Quản trị** → thẻ **🔊 Giọng đọc cố định**.
2. Dán địa chỉ worker ở bước B5 → bấm **▶ Nghe thử** → bấm **Lưu và bật**.

Từ lúc đó mọi người vào web đều nghe giọng cố định. Muốn quay lại giọng máy thì bấm **Tắt (dùng giọng máy)**.

---

### Thêm (không bắt buộc)

- **Lưu vĩnh viễn các câu đã đọc:** Cloudflare → **R2** → tạo bucket `hanry-tts-audio`. Vào worker → **Settings** → **Bindings** → **+ Add** → *R2 bucket*, đặt tên biến `AUDIO` và chọn bucket đó.
  - R2 miễn phí 10 GB, đủ cho hàng trăm nghìn câu.
  - Không làm bước này thì worker vẫn dùng bộ nhớ đệm của Cloudflare.
- **Tên miền riêng / trang khác:** mặc định worker chỉ nhận yêu cầu từ `tohieu111999-glitch.github.io`. Nếu web chạy ở địa chỉ khác, thêm biến `ALLOWED` (Text), các địa chỉ cách nhau bằng dấu phẩy.
- **Xem đã dùng bao nhiêu ký tự:** Azure → resource `hanry-tts` → **Metrics** → *Synthesized Characters*.
